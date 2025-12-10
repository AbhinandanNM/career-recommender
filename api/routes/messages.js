const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// GET /messages/:id - Get user messages
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const userId = req.params.id;

        // Verify user can access these messages
        if (req.user.id !== parseInt(userId)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const [messages] = await db.query(
            `SELECT om.*, 
                sender.name as sender_name, 
                receiver.name as receiver_name
            FROM official_messages om
            JOIN users sender ON om.sender_id = sender.id
            JOIN users receiver ON om.receiver_id = receiver.id
            WHERE om.sender_id = ? OR om.receiver_id = ?
            ORDER BY om.timestamp DESC
            LIMIT 100`,
            [userId, userId]
        );

        res.json({
            success: true,
            count: messages.length,
            messages
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching messages'
        });
    }
});

// POST /messages/send - Send message
router.post('/send', authMiddleware, async (req, res) => {
    try {
        const senderId = req.user.id;
        const { receiverId, subject, content, messageType } = req.body;

        if (!receiverId || !content) {
            return res.status(400).json({
                success: false,
                message: 'Receiver and content are required'
            });
        }

        const [result] = await db.query(
            `INSERT INTO official_messages 
            (sender_id, receiver_id, subject, content, message_type) 
            VALUES (?, ?, ?, ?, ?)`,
            [senderId, receiverId, subject || '', content, messageType || 'text']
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
