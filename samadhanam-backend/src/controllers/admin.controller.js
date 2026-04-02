const User = require('../models/User');
const Complaint = require('../models/Complaint');
const SlaConfig = require('../models/SlaConfig');

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isBanned } = req.query;

    const query = {};

    if (role) query.role = role;
    if (isBanned !== undefined) query.isBanned = isBanned === 'true';

    const users = await User.find(query)
      .select('-refreshToken')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users.map((u) => ({
        id: u._id,
        name: u.getDecryptedName(),
        phone: u.getDecryptedPhone(),
        email: u.email,
        role: u.role,
        district: u.district,
        state: u.state,
        isBanned: u.isBanned,
        penaltyCount: u.penaltyCount,
        createdAt: u.createdAt,
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, district, state, isBanned } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (role) user.role = role;
    if (district !== undefined) user.district = district;
    if (state !== undefined) user.state = state;
    if (isBanned !== undefined) user.isBanned = isBanned;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        id: user._id,
        name: user.getDecryptedName(),
        role: user.role,
        district: user.district,
        state: user.state,
        isBanned: user.isBanned,
      },
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
    });
  }
};

exports.banUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(
      id,
      { isBanned: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User banned successfully',
    });
  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to ban user',
    });
  }
};

exports.updateSlaConfig = async (req, res) => {
  try {
    const { category, slaHours, priorityWeights, escalationThreshold } = req.body;

    const slaConfig = await SlaConfig.findOneAndUpdate(
      { category },
      {
        slaHours,
        priorityWeights,
        escalationThreshold,
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'SLA config updated',
      data: slaConfig,
    });
  } catch (error) {
    console.error('Update SLA config error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update SLA config',
    });
  }
};

exports.getSlaConfigs = async (req, res) => {
  try {
    const configs = await SlaConfig.find();

    res.status(200).json({
      success: true,
      data: configs,
    });
  } catch (error) {
    console.error('Get SLA configs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get SLA configs',
    });
  }
};

exports.getPlatformStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
    ] = await Promise.all([
      User.countDocuments(),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $nin: ['resolved', 'rejected'] } }),
      Complaint.countDocuments({ status: 'resolved' }),
    ]);

    const categoryBreakdown = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const userRoleBreakdown = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalComplaints,
        pendingComplaints,
        resolvedComplaints,
        resolutionRate: totalComplaints > 0 
          ? Math.round((resolvedComplaints / totalComplaints) * 100) 
          : 0,
        categoryBreakdown,
        userRoleBreakdown,
      },
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get platform stats',
    });
  }
};
