const express = require('express');
const router = express.Router();
const StudentProfile = require('../models/StudentProfile');
const OfficialMessage = require('../models/OfficialMessage');
const User = require('../models/User'); // Required for Join simulation if needed
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// GET /placement/search - Search candidates
router.get('/search', authMiddleware, roleMiddleware('placement_officer'), async (req, res) => {
    try {
        const { skills, degree, graduationYear, minCgpa } = req.query;

        const query = {};

        if (skills) {
            // Case insensitive regex search
            query.skills = { $regex: skills, $options: 'i' };
        }

        if (degree) {
            query.degree = degree;
        }

        if (graduationYear) {
            query.graduation_year = parseInt(graduationYear);
        }

        if (minCgpa) {
            query.cgpa = { $gte: parseFloat(minCgpa) };
        }

        // Find profiles and populate user data
        const candidates = await StudentProfile.find(query)
            .sort({ cgpa: -1 })
            .limit(50)
            .populate('user', 'name email');

        // Transform to match previous format (flatten user details)
        const formattedCandidates = candidates.map(c => {
            const obj = c.toObject();
            obj.name = c.user.name;
            obj.email = c.user.email;
            obj.user_id = c.user._id; // Ensure consistent ID access
            delete obj.user;
            return obj;
        });

        res.json({
            success: true,
            count: formattedCandidates.length,
            candidates: formattedCandidates
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching candidates'
        });
    }
});

// POST /placement/message/send - Send message to student
router.post('/message/send', authMiddleware, roleMiddleware('placement_officer'), async (req, res) => {
    try {
        const senderId = req.user.id;
        const { receiverId, subject, content, messageType } = req.body;

        const message = await OfficialMessage.create({
            sender: senderId,
            receiver: receiverId,
            subject,
            content,
            message_type: messageType || 'text'
        });

        res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            messageId: message._id
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending message'
        });
    }
});

module.exports = router;
