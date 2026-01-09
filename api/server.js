const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/database');
require('dotenv').config();

// Connect to Database
connectDB();


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Import routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const aiRoutes = require('./routes/ai');
const mentorRoutes = require('./routes/mentor');
const placementRoutes = require('./routes/placement');
const messageRoutes = require('./routes/messages');
const achievementRoutes = require('./routes/achievements');
const mentorshipRoutes = require('./routes/mentorship');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/mentor', mentorRoutes);
app.use('/api/placement', placementRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/mentorship', mentorshipRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Career Recommender API Server',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            student: '/api/student',
            ai: '/api/ai',
            mentor: '/api/mentor',
            placement: '/api/placement',
            messages: '/api/messages'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Career Recommender API Server running on port ${PORT}`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`\n📚 Available endpoints:`);
    console.log(`   POST   /api/auth/register`);
    console.log(`   POST   /api/auth/login`);
    console.log(`   POST   /api/student/profile`);
    console.log(`   GET    /api/student/profile/:id`);
    console.log(`   POST   /api/student/request-recommendation`);
    console.log(`   POST   /api/ai/recommend`);
    console.log(`   POST   /api/mentor/profile`);
    console.log(`   POST   /api/mentor/update`);
    console.log(`   POST   /api/mentor/session/create`);
    console.log(`   POST   /api/mentor/message/reply`);
    console.log(`   GET    /api/placement/search`);
    console.log(`   POST   /api/placement/message/send`);
    console.log(`   GET    /api/messages/:id`);
    console.log(`   POST   /api/messages/send\n`);
});

module.exports = app;
