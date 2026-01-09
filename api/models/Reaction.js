const mongoose = require('mongoose');

const ReactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AchievementPost',
        required: true
    },
    type: {
        type: String,
        enum: ['Appreciate', 'Endorse'],
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure a user can only react once per post with a specific type
ReactionSchema.index({ user: 1, post: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Reaction', ReactionSchema);
