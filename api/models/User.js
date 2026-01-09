const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['student', 'mentor', 'placement_officer'],
        required: true
    },
    is_active: {
        type: Boolean,
        default: true
    },
    avatar: {
        type: String,
        default: null
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

UserSchema.virtual('display_avatar').get(function () {
    if (this.avatar) return this.avatar;
    const roleSeeds = {
        student: 'Student',
        mentor: 'Mentor',
        placement_officer: 'Placement'
    };
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${roleSeeds[this.role] || 'User'}`;
});

module.exports = mongoose.model('User', UserSchema);
