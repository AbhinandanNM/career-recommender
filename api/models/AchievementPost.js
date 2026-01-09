const mongoose = require('mongoose');

const AchievementPostSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        default: null
    },
    videoUrl: {
        type: String,
        default: null
    },
    type: {
        type: String,
        enum: ['Certification', 'Project', 'Internship', 'Hackathon', 'Research', 'Academic Milestone'],
        required: true
    },
    domainTags: [{
        type: String,
        trim: true
    }],
    proofLinks: [{
        type: String,
        trim: true
    }],
    mentorCredit: {
        mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        confirmed: { type: Boolean, default: false },
        organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' }
    },
    reactionCount: {
        type: Number,
        default: 0
    },
    rankingScore: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for ranking and search
AchievementPostSchema.index({ rankingScore: -1, createdAt: -1 });
AchievementPostSchema.index({ domainTags: 1 });

module.exports = mongoose.model('AchievementPost', AchievementPostSchema);
