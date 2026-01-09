const mongoose = require('mongoose');

const StudentProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    firstName: { type: String, required: true },
    lastName: { type: String },
    phone: String,
    college: String,
    degree: String,
    branch: String,
    graduationYear: Number,
    currentSemester: Number,
    cgpa: Number,
    skills: [String], // Array of strings
    interests: String,
    internships: String,
    projects: String,
    resumeUrl: String,
    linkedinUrl: String,
    githubUrl: String
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('StudentProfile', StudentProfileSchema);
