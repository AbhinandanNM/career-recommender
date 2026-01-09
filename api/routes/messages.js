const express = require('express');
const router = express.Router();
const OfficialMessage = require('../models/OfficialMessage');
const { authMiddleware } = require('../middleware/auth');

// GET /messages/:id - Get user messages
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const userId = req.params.id;

        // Verify user can access these messages
        if (req.user.id !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const messages = await OfficialMessage.find({
            $or: [{ sender: userId }, { receiver: userId }]
        })
            .populate('sender', 'name role avatar')
            .populate('receiver', 'name role avatar')
            .sort({ timestamp: -1 })
            .limit(100);

        res.json({
            success: true,
            count: messages.length,
            messages: messages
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

        const message = await OfficialMessage.create({
            sender: senderId,
            receiver: receiverId,
            subject: subject || '',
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
