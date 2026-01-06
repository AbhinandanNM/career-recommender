const mongoose = require('mongoose');

const JobRoleSchema = new mongoose.Schema({
    role_name: { type: String, required: true },
    description: String,
    required_skills: [String],
    required_degrees: [String],
    preferred_cgpa: Number,
    salary_min: Number,
    salary_max: Number,
    growth_rate: String,
    total_openings: { type: Number, default: 0 },
    industry: String,
    experience_required: String
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('JobRole', JobRoleSchema);
