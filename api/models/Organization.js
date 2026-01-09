const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true // Must be a Mentor
    },
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    industry: {
        type: String,
        required: true
    },
    website: String,
    logo: String,
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Students
    }],
    totalAchievements: {
        type: Number,
        default: 0
    },
    visibilityScore: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Organization', OrganizationSchema);
