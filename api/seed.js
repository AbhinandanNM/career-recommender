const mongoose = require('mongoose');
const JobRole = require('./models/JobRole');
const connectDB = require('./config/database');

const seedData = async () => {
    await connectDB();

    console.log('🌱 Seeding Job Roles...');
    await JobRole.deleteMany({});

    await JobRole.create(require('./data/job_roles.json'));

    console.log('✅ Job Roles Seeding Complete');
    process.exit();
};

seedData();
