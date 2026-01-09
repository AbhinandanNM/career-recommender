const mongoose = require('mongoose');

const MentorshipLinkSchema = new mongoose.Schema({
    mentor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Verified', 'Declined'],
        default: 'Pending'
    },
    organization: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization'
    },
    verifiedAt: Date,
    achievementsInfluenced: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AchievementPost'
    }]
}, {
    timestamps: true
});

// Ensure unique link between mentor and student
MentorshipLinkSchema.index({ mentor: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('MentorshipLink', MentorshipLinkSchema);
