const mongoose = require('mongoose');

const PlacementOfficerSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    department: String,
    college: String,
    phone: String,
    office_location: String,
    designation: String
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('PlacementOfficer', PlacementOfficerSchema);
