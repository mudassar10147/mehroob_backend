const mongoose = require('mongoose');
const User = require('../src/models/User');
const config = require('../src/config');
const logger = require('../src/config/logger');

const seedAdmin = async () => {
  try {
    // Connect to database
    await mongoose.connect(config.database.mongodb.uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info('Connected to database for admin seeding');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      logger.info('Admin user already exists');
      console.log('Admin user already exists with email:', existingAdmin.email);
      process.exit(0);
    }

    // Create admin user
    const adminData = {
      name: 'System Administrator',
      email: 'admin@example.com',
      password: 'Admin123!@#',
      role: 'admin',
      isEmailVerified: true,
      isActive: true,
    };

    const admin = new User(adminData);
    await admin.save();

    logger.info('Admin user created successfully');
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: Admin123!@#');
    console.log('⚠️  Please change the password after first login!');

  } catch (error) {
    logger.error('Error seeding admin:', error);
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

// Run the seeding
seedAdmin();
