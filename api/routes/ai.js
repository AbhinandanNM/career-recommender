const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const aiEngine = require('../services/aiEngine');

// POST /ai/recommend - Generate AI recommendations
router.post('/recommend', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { studentId } = req.body;
        const targetUserId = studentId || userId;

        // Get student profile
        const [profiles] = await db.query(
            'SELECT * FROM student_profiles WHERE user_id = ?',
            [targetUserId]
        );

        if (profiles.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found. Please complete your profile first.'
            });
        }

        const studentProfile = profiles[0];

        // Validate profile has minimum required data
        if (!studentProfile.skills || !studentProfile.degree || !studentProfile.cgpa) {
            return res.status(400).json({
                success: false,
                message: 'Please complete your profile with skills, degree, and CGPA to get recommendations.'
            });
        }

        // Generate AI recommendations using the comprehensive engine
        const recommendations = await aiEngine.generateRecommendations(studentProfile);

        if (recommendations.length === 0) {
            return res.json({
                success: true,
                message: 'No suitable roles found. Please update your profile with more skills.',
                recommendations: []
            });
        }

        // Save recommendations to database
        await aiEngine.saveRecommendations(targetUserId, recommendations);

        res.json({
            success: true,
            message: 'AI recommendations generated successfully',
            count: recommendations.length,
            studentProfile: {
                name: `${studentProfile.first_name} ${studentProfile.last_name}`,
                degree: studentProfile.degree,
                cgpa: studentProfile.cgpa
            },
            recommendations
        });
    } catch (error) {
        console.error('AI recommendation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating recommendations',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
