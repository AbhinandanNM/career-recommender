const mongoose = require('mongoose');
const JobRole = require('./models/JobRole');
const connectDB = require('./config/database');

const seedData = async () => {
    await connectDB();

    console.log('🌱 Seeding Job Roles...');
    await JobRole.deleteMany({});

    await JobRole.create([
        {
            role_name: 'Full Stack Developer',
            description: 'Develop and maintain web applications',
            required_skills: ['Python', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'SQL'],
            required_degrees: ['B.Tech', 'BCA', 'MCA'],
            preferred_cgpa: 7.0,
            salary_min: 600000,
            salary_max: 1200000,
            growth_rate: 'High',
            total_openings: 1200,
            industry: 'IT Services'
        },
        {
            role_name: 'Data Analyst',
            description: 'Analyze data and provide insights',
            required_skills: ['Python', 'SQL', 'Excel', 'Tableau', 'Statistics'],
            required_degrees: ['B.Tech', 'B.Sc', 'M.Sc'],
            preferred_cgpa: 7.5,
            salary_min: 500000,
            salary_max: 1000000,
            growth_rate: 'Very High',
            total_openings: 800,
            industry: 'Analytics'
        },
        {
            role_name: 'Backend Developer',
            description: 'Build server-side applications',
            required_skills: ['Java', 'Python', 'Spring Boot', 'APIs', 'Databases'],
            required_degrees: ['B.Tech', 'MCA'],
            preferred_cgpa: 7.0,
            salary_min: 700000,
            salary_max: 1400000,
            growth_rate: 'High',
            total_openings: 950,
            industry: 'Software'
        }
    ]);

    console.log('✅ Job Roles Seeding Complete');
    process.exit();
};

seedData();
