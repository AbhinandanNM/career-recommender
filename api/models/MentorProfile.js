const mongoose = require('mongoose');

const MentorProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    title: String,
    bio: String,
    experience_years: Number,
    qualifications: String,
    certifications: String,
    expertise_areas: [String],
    company: String,
    position: String,
    pricing_single_session: { type: Number, default: 499.00 },
    pricing_monthly: { type: Number, default: 1999.00 },
    pricing_package: { type: Number, default: 4999.00 },
    followers: { type: Number, default: 0 },
    reputation_score: { type: Number, default: 0.00 },
    total_reviews: { type: Number, default: 0 },
    students_mentored: { type: Number, default: 0 },
    sessions_completed: { type: Number, default: 0 },
    success_rate: { type: Number, default: 0 },
    availability: mongoose.Schema.Types.Mixed // JSON equivalent
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('MentorProfile', MentorProfileSchema);
