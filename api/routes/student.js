const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// POST /student/profile - Create/Update student profile
router.post('/profile', authMiddleware, roleMiddleware('student'), async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            firstName, lastName, phone, college, degree, branch,
            graduationYear, currentSemester, cgpa, skills, interests,
            internships, projects, resumeUrl, linkedinUrl, githubUrl
        } = req.body;

        const [result] = await db.query(
            `UPDATE student_profiles SET 
                first_name = ?, last_name = ?, phone = ?, college = ?, 
                degree = ?, branch = ?, graduation_year = ?, current_semester = ?, 
                cgpa = ?, skills = ?, interests = ?, internships = ?, projects = ?,
                resume_url = ?, linkedin_url = ?, github_url = ?
            WHERE user_id = ?`,
            [firstName, lastName, phone, college, degree, branch, graduationYear,
                currentSemester, cgpa, JSON.stringify(skills), interests, internships,
                projects, resumeUrl, linkedinUrl, githubUrl, userId]
        );

        res.json({
            success: true,
            message: 'Profile updated successfully'
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
});

// GET /student/profile/:id - Get student profile
router.get('/profile/:id', authMiddleware, async (req, res) => {
    try {
        const studentId = req.params.id;

        const [profiles] = await db.query(
            `SELECT sp.*, u.name, u.email 
            FROM student_profiles sp
            JOIN users u ON sp.user_id = u.id
            WHERE sp.user_id = ?`,
            [studentId]
        );

        if (profiles.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found'
            });
        }

        const profile = profiles[0];
        if (profile.skills) {
            try {
                profile.skills = JSON.parse(profile.skills);
            } catch (e) {
                profile.skills = profile.skills.split(',');
            }
        }

        res.json({
            success: true,
            profile
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile'
        });
    }
});

// POST /student/request-recommendation - Request AI recommendations
router.post('/request-recommendation', authMiddleware, roleMiddleware('student'), async (req, res) => {
    try {
        const userId = req.user.id;

        // Get student profile
        const [profiles] = await db.query(
            'SELECT * FROM student_profiles WHERE user_id = ?',
            [userId]
        );

        if (profiles.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Please complete your profile first'
            });
        }

        res.json({
            success: true,
            message: 'Recommendation request submitted. Processing...',
            profile: profiles[0]
        });
    } catch (error) {
        console.error('Recommendation request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error requesting recommendations'
        });
    }
});

module.exports = router;
