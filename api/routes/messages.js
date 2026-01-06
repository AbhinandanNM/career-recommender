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
            .populate('sender', 'name')
            .populate('receiver', 'name')
            .sort({ timestamp: -1 })
            .limit(100);

        // Format to match old SQL response
        const formattedMessages = messages.map(msg => {
            const obj = msg.toObject();
            obj.sender_id = msg.sender._id;
            obj.sender_name = msg.sender.name;
            obj.receiver_id = msg.receiver._id;
            obj.receiver_name = msg.receiver.name;
            // Removed nested objects to keep it flat as SQL result usually is
            delete obj.sender;
            delete obj.receiver;
            return obj;
        });

        res.json({
            success: true,
            count: formattedMessages.length,
            messages: formattedMessages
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
