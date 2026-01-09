const express = require('express');
const router = express.Router();
const StudentProfile = require('../models/StudentProfile');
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

        const profileData = {
            firstName,
            lastName,
            phone,
            college,
            degree,
            branch,
            graduationYear,
            currentSemester,
            cgpa,
            skills,
            interests,
            internships,
            projects,
            resumeUrl,
            linkedinUrl,
            githubUrl
        };

        // Handle stringified skills if they come as string
        if (typeof skills === 'string') {
            try {
                profileData.skills = JSON.parse(skills);
            } catch (e) {
                profileData.skills = skills.split(',').map(s => s.trim());
            }
        }

        const profile = await StudentProfile.findOneAndUpdate(
            { user: userId },
            { $set: profileData },
            { new: true, upsert: true, setDefaultsOnInsert: true }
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

        const profile = await StudentProfile.findOne({ user: studentId }).populate('user', 'name email');

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found'
            });
        }

        // Return flattened structure to match previous SQL join behavior partially
        // SQL query returned: sp.*, u.name, u.email
        // We return: { ...profile, name: user.name, email: user.email }

        const profileObj = profile.toObject();
        if (profile.user) {
            profileObj.name = profile.user.name;
            profileObj.email = profile.user.email;
            profileObj.avatar = profile.user.avatar; // Ensure avatar is passed
            profileObj.display_avatar = profile.user.display_avatar;
        } else {
            console.warn(`Orphaned profile found for studentId: ${studentId}`);
            profileObj.name = 'Unknown Student';
            profileObj.email = '';
        }
        delete profileObj.user;
        // So yes, flatten.

        res.json({
            success: true,
            profile: profileObj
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
        const profile = await StudentProfile.findOne({ user: userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Please complete your profile first'
            });
        }

        res.json({
            success: true,
            message: 'Recommendation request submitted. Processing...',
            profile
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
