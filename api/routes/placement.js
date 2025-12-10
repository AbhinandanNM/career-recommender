const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// GET /placement/search - Search candidates
router.get('/search', authMiddleware, roleMiddleware('placement_officer'), async (req, res) => {
    try {
        const { skills, degree, graduationYear, minCgpa } = req.query;

        let query = `
            SELECT sp.*, u.name, u.email 
            FROM student_profiles sp
            JOIN users u ON sp.user_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (skills) {
            query += ' AND sp.skills LIKE ?';
            params.push(`%${skills}%`);
        }

        if (degree) {
            query += ' AND sp.degree = ?';
            params.push(degree);
        }

        if (graduationYear) {
            query += ' AND sp.graduation_year = ?';
            params.push(graduationYear);
        }

        if (minCgpa) {
            query += ' AND sp.cgpa >= ?';
            params.push(minCgpa);
        }

        query += ' ORDER BY sp.cgpa DESC LIMIT 50';

        const [candidates] = await db.query(query, params);

        // Parse skills JSON
        candidates.forEach(candidate => {
            if (candidate.skills) {
                try {
                    candidate.skills = JSON.parse(candidate.skills);
                } catch (e) {
                    candidate.skills = candidate.skills.split(',');
                }
            }
        });

        res.json({
            success: true,
            count: candidates.length,
            candidates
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

        const [result] = await db.query(
            `INSERT INTO official_messages 
            (sender_id, receiver_id, subject, content, message_type) 
            VALUES (?, ?, ?, ?, ?)`,
            [senderId, receiverId, subject, content, messageType || 'text']
        );

        res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            messageId: result.insertId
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
