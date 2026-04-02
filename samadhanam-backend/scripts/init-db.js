const mongoose = require('mongoose');
const { env } = require('./src/config/env');
const User = require('./src/models/User');
const SlaConfig = require('./src/models/SlaConfig');
const Category = require('./src/models/Category');

const initDatabase = async () => {
  try {
    await mongoose.connect(env.mongodbUri);
    console.log('Connected to MongoDB');

    await User.createIndexes();
    console.log('User indexes created');

    const complaintSchema = mongoose.connection.collection('complaints');
    await complaintSchema.createIndex({ location: '2dsphere' });
    await complaintSchema.createIndex({ assignedTo: 1 });
    await complaintSchema.createIndex({ status: 1 });
    await complaintSchema.createIndex({ createdAt: -1 });
    console.log('Complaint indexes created');

    await SlaConfig.createIndexes();
    console.log('SLA Config indexes created');

    const defaultSlaConfigs = [
      { issueType: 'Pothole', priority: 'low', slaHours: 720, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Pothole', priority: 'medium', slaHours: 168, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Pothole', priority: 'high', slaHours: 72, escalationLevels: ['Field Official', 'District Authority', 'State Authority'] },
      { issueType: 'Streetlight', priority: 'low', slaHours: 336, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Streetlight', priority: 'medium', slaHours: 120, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Streetlight', priority: 'high', slaHours: 48, escalationLevels: ['Field Official', 'District Authority', 'State Authority'] },
      { issueType: 'Drainage', priority: 'low', slaHours: 480, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Drainage', priority: 'medium', slaHours: 240, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Drainage', priority: 'high', slaHours: 72, escalationLevels: ['Field Official', 'District Authority', 'State Authority'] },
      { issueType: 'Water Supply', priority: 'low', slaHours: 168, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Water Supply', priority: 'medium', slaHours: 72, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Water Supply', priority: 'high', slaHours: 24, escalationLevels: ['Field Official', 'District Authority', 'State Authority'] },
      { issueType: 'Garbage', priority: 'low', slaHours: 120, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Garbage', priority: 'medium', slaHours: 72, escalationLevels: ['Field Official', 'District Authority'] },
      { issueType: 'Garbage', priority: 'high', slaHours: 24, escalationLevels: ['Field Official', 'District Authority', 'State Authority'] },
    ];

    for (const config of defaultSlaConfigs) {
      await SlaConfig.findOneAndUpdate(
        { issueType: config.issueType, priority: config.priority },
        config,
        { upsert: true, new: true }
      );
    }
    console.log('Default SLA configs created');

    const defaultCategories = [
      { name: 'Road & Transport', subcategories: ['Pothole', 'Road Damage', 'Traffic Signal', 'Signage'], keywords: ['road', 'pothole', 'crack', 'traffic', 'signal'] },
      { name: 'Electricity', subcategories: ['Streetlight', 'Power Outage', 'Wire Damage', 'Transformer'], keywords: ['light', 'electric', 'power', 'wire', 'transformer'] },
      { name: 'Water & Sanitation', subcategories: ['Water Supply', 'Drainage', 'Sewage', 'Water Pollution'], keywords: ['water', 'drain', 'sewage', 'leak'] },
      { name: 'Waste Management', subcategories: ['Garbage', 'Illegal Dumping', 'Waste Collection'], keywords: ['garbage', 'waste', 'trash', 'dump'] },
      { name: 'Public Safety', subcategories: ['Broken Window', 'Fallen Tree', 'Public Nuisance', 'Animal Control'], keywords: ['safety', 'danger', 'accident', 'tree'] },
      { name: 'Other', subcategories: ['General Complaint', 'Suggestion', 'Inquiry'], keywords: ['other', 'general', 'suggestion'] },
    ];

    const categoryModel = mongoose.connection.models.Category || mongoose.model('Category', new mongoose.Schema({
      name: { type: String, required: true },
      subcategories: [{ type: String }],
      keywords: [{ type: String }],
      isActive: { type: Boolean, default: true },
    }));

    for (const category of defaultCategories) {
      await categoryModel.findOneAndUpdate(
        { name: category.name },
        category,
        { upsert: true, new: true }
      );
    }
    console.log('Default categories created');

    const adminExists = await User.findOne({ role: 'superadmin' });
    if (!adminExists) {
      await User.create({
        name: 'Super Admin',
        phone: process.env.ADMIN_PHONE || '+919999999999',
        email: process.env.ADMIN_EMAIL || 'admin@samadhanam.gov',
        role: 'superadmin',
        isActive: true,
      });
      console.log('Default admin user created');
    }

    console.log('Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
};

initDatabase();
