const express = require('express');
const router = express.Router();
const MentorProfile = require('../models/MentorProfile');
const MentorSession = require('../models/MentorSession');
const OfficialMessage = require('../models/OfficialMessage');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// POST /mentor/profile - Create/Update mentor profile
router.post('/profile', authMiddleware, roleMiddleware('mentor'), async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            title, bio, experienceYears, qualifications, certifications,
            expertiseAreas, company, position, pricingSingleSession,
            pricingMonthly, pricingPackage, availability
        } = req.body;

        const updateData = {
            title, bio, experience_years: experienceYears, qualifications,
            certifications, expertise_areas: expertiseAreas, company, position,
            pricing_single_session: pricingSingleSession,
            pricing_monthly: pricingMonthly,
            pricing_package: pricingPackage,
            availability: availability // Mongoose Mixed type handles JSON/Object automatically
        };

        await MentorProfile.findOneAndUpdate(
            { user: userId },
            { $set: updateData },
            { new: true, upsert: true }
        );

        res.json({
            success: true,
            message: 'Mentor profile updated successfully'
        });
    } catch (error) {
        console.error('Mentor profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating mentor profile'
        });
    }
});

// POST /mentor/update - Update mentor statistics
router.post('/update', authMiddleware, roleMiddleware('mentor'), async (req, res) => {
    try {
        const userId = req.user.id;
        const { followers, reputationScore, studentsMentored, sessionsCompleted, successRate } = req.body;

        await MentorProfile.findOneAndUpdate(
            { user: userId },
            {
                $set: {
                    followers, reputation_score: reputationScore,
                    students_mentored: studentsMentored,
                    sessions_completed: sessionsCompleted,
                    success_rate: successRate
                }
            }
        );

        res.json({
            success: true,
            message: 'Mentor stats updated successfully'
        });
    } catch (error) {
        console.error('Mentor update error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating mentor stats'
        });
    }
});

// POST /mentor/session/create - Create mentor session
router.post('/session/create', authMiddleware, async (req, res) => {
    try {
        const { mentorId, studentId, sessionType, sessionDate, durationMinutes, price } = req.body;

        // Use req.user.id as studentId if the user is a student
        const actualStudentId = req.user.role === 'student' ? req.user.id : studentId;

        if (!actualStudentId) {
            return res.status(400).json({ success: false, message: 'Student ID is required' });
        }

        const session = await MentorSession.create({
            mentor: mentorId,
            student: actualStudentId,
            session_type: sessionType,
            session_date: sessionDate,
            duration_minutes: durationMinutes,
            price,
            status: 'scheduled'
        });

        res.status(201).json({
            success: true,
            message: 'Session created successfully',
            sessionId: session._id
        });
    } catch (error) {
        console.error('Session creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating session'
        });
    }
});

// GET /mentor/sessions - Get scheduled sessions for the logged-in user
router.get('/sessions', authMiddleware, async (req, res) => {
    try {
        const query = req.user.role === 'mentor'
            ? { mentor: req.user.id }
            : { student: req.user.id };

        const sessions = await MentorSession.find(query)
            .populate('mentor', 'name email')
            .populate('student', 'name email')
            .sort({ session_date: 1 });

        res.json({
            success: true,
            sessions
        });
    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({ success: false, message: 'Error fetching sessions' });
    }
});

// POST /mentor/message/reply - Reply to messages
router.post('/message/reply', authMiddleware, roleMiddleware('mentor'), async (req, res) => {
    try {
        const senderId = req.user.id;
        const { receiverId, content, parentMessageId } = req.body;

        const message = await OfficialMessage.create({
            sender: senderId,
            receiver: receiverId,
            content,
            message_type: 'text',
            parent_message: parentMessageId || null
        });

        res.status(201).json({
            success: true,
            message: 'Reply sent successfully',
            messageId: message._id
        });
    } catch (error) {
        console.error('Message reply error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending reply'
        });
    }
});

// GET /mentor/discover - Get all mentors (for students)
router.get('/discover', authMiddleware, async (req, res) => {
    try {
        const mentors = await MentorProfile.find()
            .populate('user', 'name email')
            .lean();

        res.json({
            success: true,
            mentors
        });
    } catch (error) {
        console.error('Discover mentors error:', error);
        res.status(500).json({ success: false, message: 'Error fetching mentors' });
    }
});

// GET /mentor/:id - Get specific mentor details
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const mentor = await MentorProfile.findOne({ user: req.params.id })
            .populate('user', 'name email')
            .lean();

        if (!mentor) {
            return res.status(404).json({ success: false, message: 'Mentor not found' });
        }

        res.json({
            success: true,
            mentor
        });
    } catch (error) {
        console.error('Get mentor error:', error);
        res.status(500).json({ success: false, message: 'Error fetching mentor details' });
    }
});

module.exports = router;
