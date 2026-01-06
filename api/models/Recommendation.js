const mongoose = require('mongoose');

const RecommendationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // We store role ID but also role name for easier access if needed, 
    // but in migration we should stick to referencing if possible or just id.
    // The previous SQL table had `recommended_role_id`.
    recommended_role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'JobRole',
        required: true
    },
    match_score: Number,
    roadmap: mongoose.Schema.Types.Mixed,
    skills_matched: [String],
    skills_required: [String],
    career_outlook: String,
    generated_at: { type: Date, default: Date.now },
    is_active: { type: Boolean, default: true }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('Recommendation', RecommendationSchema);
