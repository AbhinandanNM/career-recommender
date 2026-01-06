const mongoose = require('mongoose');

const StudentProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    first_name: { type: String, required: true },
    last_name: { type: String },
    phone: String,
    college: String,
    degree: String,
    branch: String,
    graduation_year: Number,
    current_semester: Number,
    cgpa: Number,
    skills: [String], // Array of strings
    interests: String,
    internships: String,
    projects: String,
    resume_url: String,
    linkedin_url: String,
    github_url: String
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('StudentProfile', StudentProfileSchema);
