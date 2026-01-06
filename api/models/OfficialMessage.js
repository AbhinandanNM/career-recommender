const mongoose = require('mongoose');

const OfficialMessageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message_type: {
        type: String,
        enum: ['text', 'notification', 'system', 'booking', 'announcement'],
        default: 'text'
    },
    subject: String,
    content: { type: String, required: true },
    is_read: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
    parent_message: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OfficialMessage'
    },
    attachment_url: String
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('OfficialMessage', OfficialMessageSchema);
