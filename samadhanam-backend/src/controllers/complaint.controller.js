const Complaint = require('../models/Complaint');
const User = require('../models/User');
const aiClassifierService = require('../services/aiClassifier.service');
const escalationService = require('../services/escalation.service');
const notificationService = require('../services/notification.service');
const { uploadToS3, sanitizeExif } = require('../middleware/upload.middleware');
const { hashMedia } = require('../utils/hashMedia');
const { reverseGeocode } = require('../utils/geocoder');

exports.submitComplaint = async (req, res) => {
  try {
    const { description, category, latitude, longitude, isCorruption, corruptionDetails } = req.body;
    const files = req.files || [];

    let locationData = {
      type: 'Point',
      coordinates: [parseFloat(longitude), parseFloat(latitude)],
      district: 'Unknown',
      state: 'Unknown',
    };

    const geoResult = await reverseGeocode(longitude, latitude);
    if (geoResult) {
      locationData.address = geoResult.address;
      locationData.district = geoResult.district;
      locationData.state = geoResult.state;
    }

    const aiResult = await aiClassifierService.classifyIssue(description, files.map((f) => f.buffer));
    const translatedDescription = await aiClassifierService.translateText(description);

    const mediaUrls = [];
    const mediaHashes = [];

    for (const file of files) {
      const sanitizedBuffer = sanitizeExif(file.buffer);
      const hash = hashMedia(sanitizedBuffer);
      
      mediaHashes.push(hash);
      const url = await uploadToS3({ ...file, buffer: sanitizedBuffer });
      mediaUrls.push(url);
    }

    const slaDeadline = await escalationService.getSlaDeadline(
      aiResult.category,
      aiResult.priority
    );

    const complaintId = await Complaint.generateComplaintId();
    const anonymousId = Complaint.generateAnonymousId();

    const complaint = await Complaint.create({
      complaintId,
      reporterId: req.user._id,
      anonymousId,
      category: category || aiResult.category,
      subCategory: aiResult.subCategory,
      description,
      descriptionEn: translatedDescription,
      mediaUrls,
      mediaHashes,
      location: locationData,
      slaDeadline,
      aiConfidence: aiResult.confidence,
      priority: aiResult.priority,
      isCorruption: isCorruption || false,
      corruptionDetails,
    });

    await notificationService.createNotification(req.user._id, {
      complaintId: complaint._id,
      type: 'status_update',
      title: `Complaint ${complaintId} Submitted`,
      body: 'Your complaint has been submitted successfully. We will keep you updated on its progress.',
      channel: 'in_app',
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: {
        complaintId: complaint.complaintId,
        anonymousId: complaint.anonymousId,
        status: complaint.status,
        category: complaint.category,
        priority: complaint.priority,
        slaDeadline: complaint.slaDeadline,
      },
    });
  } catch (error) {
    console.error('Complaint submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit complaint',
    });
  }
};

exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    let complaint;
    
    if (id.startsWith('SAM-')) {
      complaint = await Complaint.findOne({ complaintId: id })
        .populate('assignedTo', 'name role');
    } else {
      complaint = await Complaint.findById(id)
        .populate('assignedTo', 'name role');
    }

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const canViewFull =
      req.user &&
      (complaint.reporterId.toString() === req.user._id.toString() ||
        ['district', 'state', 'admin'].includes(req.user.role));

    if (canViewFull) {
      return res.status(200).json({
        success: true,
        data: complaint,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        complaintId: complaint.complaintId,
        category: complaint.category,
        subCategory: complaint.subCategory,
        description: complaint.descriptionEn || complaint.description,
        location: {
          district: complaint.location.district,
          state: complaint.location.state,
        },
        status: complaint.status,
        priority: complaint.priority,
        createdAt: complaint.createdAt,
        updatedAt: complaint.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get complaint',
    });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category } = req.query;

    const query = { reporterId: req.user._id };

    if (status) query.status = status;
    if (category) query.category = category;

    const complaints = await Complaint.find(query)
      .select('-reporterId -mediaUrls -mediaHashes')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(query);

    res.status(200).json({
      success: true,
      data: complaints,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get my complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get complaints',
    });
  }
};

exports.updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionProofUrl, resolutionDescription } = req.body;

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (
      req.user.role === 'field_official' &&
      complaint.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this complaint',
      });
    }

    const allowedTransitions = {
      submitted: ['under_review'],
      under_review: ['assigned', 'rejected'],
      assigned: ['in_progress', 'rejected'],
      in_progress: ['resolved'],
      resolved: [],
      escalated: ['in_progress', 'resolved'],
      rejected: [],
    };

    if (!allowedTransitions[complaint.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from ${complaint.status} to ${status}`,
      });
    }

    const updateData = { status };

    if (status === 'resolved') {
      updateData.resolvedAt = new Date();
      if (resolutionProofUrl) updateData.resolutionProofUrl = resolutionProofUrl;
      if (resolutionDescription) updateData.resolvedDescription = resolutionDescription;
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(id, updateData, {
      new: true,
    }).populate('assignedTo', 'name role');

    await notificationService.sendStatusUpdate(complaint.reporterId, updatedComplaint, status);

    res.status(200).json({
      success: true,
      message: 'Complaint status updated',
      data: updatedComplaint,
    });
  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update complaint status',
    });
  }
};

exports.getDashboardComplaints = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category, district, state } = req.query;

    const query = {};

    if (req.user.role === 'field_official') {
      query.assignedTo = req.user._id;
    } else if (req.user.role === 'district') {
      query['location.district'] = req.user.district;
    } else if (req.user.role === 'state') {
      query['location.state'] = req.user.state;
    }

    if (status) query.status = status;
    if (category) query.category = category;
    if (district) query['location.district'] = district;
    if (state) query['location.state'] = state;

    const complaints = await Complaint.find(query)
      .populate('assignedTo', 'name role')
      .sort({ priority: -1, slaDeadline: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(query);

    const stats = await Complaint.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: complaints,
      stats: stats.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get dashboard complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get complaints',
    });
  }
};

exports.assignComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    const official = await User.findById(assignedTo);

    if (!official || !['field_official', 'district', 'state'].includes(official.role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid official',
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      id,
      {
        assignedTo,
        status: 'assigned',
      },
      { new: true }
    );

    await notificationService.sendAssignmentNotification(assignedTo, complaint);

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      data: complaint,
    });
  } catch (error) {
    console.error('Assign complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign complaint',
    });
  }
};
