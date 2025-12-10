const express = require('express');
const router = express.Router();
const db = require('../config/database');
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

        const [result] = await db.query(
            `UPDATE mentor_profiles SET 
                title = ?, bio = ?, experience_years = ?, qualifications = ?, 
                certifications = ?, expertise_areas = ?, company = ?, position = ?,
                pricing_single_session = ?, pricing_monthly = ?, pricing_package = ?,
                availability = ?
            WHERE user_id = ?`,
            [title, bio, experienceYears, qualifications, certifications,
                JSON.stringify(expertiseAreas), company, position,
                pricingSingleSession, pricingMonthly, pricingPackage,
                JSON.stringify(availability), userId]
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

        await db.query(
            `UPDATE mentor_profiles SET 
                followers = ?, reputation_score = ?, students_mentored = ?, 
                sessions_completed = ?, success_rate = ?
            WHERE user_id = ?`,
            [followers, reputationScore, studentsMentored, sessionsCompleted, successRate, userId]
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
router.post('/session/create', authMiddleware, roleMiddleware('mentor', 'student'), async (req, res) => {
    try {
        const { mentorId, studentId, sessionType, sessionDate, durationMinutes, price } = req.body;

        const [result] = await db.query(
            `INSERT INTO mentor_sessions 
            (mentor_id, student_id, session_type, session_date, duration_minutes, price, status) 
            VALUES (?, ?, ?, ?, ?, ?, 'scheduled')`,
            [mentorId, studentId, sessionType, sessionDate, durationMinutes, price]
        );

        res.status(201).json({
            success: true,
            message: 'Session created successfully',
            sessionId: result.insertId
        });
    } catch (error) {
        console.error('Session creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating session'
        });
    }
});

// POST /mentor/message/reply - Reply to messages
router.post('/message/reply', authMiddleware, roleMiddleware('mentor'), async (req, res) => {
    try {
        const senderId = req.user.id;
        const { receiverId, content, parentMessageId } = req.body;

        const [result] = await db.query(
            `INSERT INTO official_messages 
            (sender_id, receiver_id, content, message_type, parent_message_id) 
            VALUES (?, ?, ?, 'text', ?)`,
            [senderId, receiverId, content, parentMessageId || null]
        );

        res.status(201).json({
            success: true,
            message: 'Reply sent successfully',
            messageId: result.insertId
        });
    } catch (error) {
        console.error('Message reply error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending reply'
        });
    }
});

module.exports = router;
