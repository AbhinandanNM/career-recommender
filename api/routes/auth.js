const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const MentorProfile = require('../models/MentorProfile');
const PlacementOfficer = require('../models/PlacementOfficer');

// POST /register - Register new user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Validate input
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        // Create role-specific profile
        if (role === 'student') {
            await StudentProfile.create({
                user: user._id,
                firstName: name.split(' ')[0],
                lastName: name.split(' ')[1] || ''
            });
        } else if (role === 'mentor') {
            await MentorProfile.create({
                user: user._id
            });
        } else if (role === 'placement_officer') {
            await PlacementOfficer.create({
                user: user._id
            });
        }

        // Generate JWT token for auto-login
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                display_avatar: user.display_avatar
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
});

const AchievementPost = require('../models/AchievementPost');
const Reaction = require('../models/Reaction');
const Recommendation = require('../models/Recommendation');
const MentorshipLink = require('../models/MentorshipLink');
const OfficialMessage = require('../models/OfficialMessage');
const Organization = require('../models/Organization');
const { authMiddleware } = require('../middleware/auth');

// POST /login - Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password, verificationCode } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find user
        const user = await User.findOne({ email, is_active: true });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // ROLE-SPECIFIC ACCESS CONTROL: Placement Officer Verification
        if (user.role === 'placement_officer') {
            const DEV_CODE = 'PLACEMENT_DEV_123';
            if (verificationCode !== DEV_CODE) {
                return res.status(403).json({
                    success: false,
                    message: 'Placement Officer verification failed. Invalid institutional code.'
                });
            }
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                display_avatar: user.display_avatar
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// DELETE /account - Delete own account
router.delete('/account', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // 1. Remove Role-Specific Profiles
        await StudentProfile.deleteOne({ user: userId });
        await MentorProfile.deleteOne({ user: userId });
        await PlacementOfficer.deleteOne({ user: userId });

        // 2. Remove Content
        await AchievementPost.deleteMany({ student: userId }); // Assuming student field for owner
        await Reaction.deleteMany({ user: userId });
        await Recommendation.deleteMany({ user: userId });
        await MentorshipLink.deleteMany({ $or: [{ student: userId }, { mentor: userId }] });
        await OfficialMessage.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] });
        await Organization.deleteMany({ managed_by: userId });

        // 3. Remove User
        await User.findByIdAndDelete(userId);

        res.json({
            success: true,
            message: 'Account and associated data permanently removed. Email is now reusable.'
        });
    } catch (error) {
        console.error('Deletion error:', error);
        res.status(500).json({ success: false, message: 'Error during account teardown' });
    }
});

// POST /avatar - Update user avatar
const upload = require('../middleware/uploadMiddleware');

router.post('/avatar', authMiddleware, upload.single('avatar'), async (req, res) => {
    try {
        let avatarUrl = null;

        if (req.file) {
            // File uploaded
            // Construct full URL or relative path. Storing relative path is flexible.
            // req.file.path is something like 'uploads\avatars\avatar-123.jpg'
            // We want '/uploads/avatars/avatar-123.jpg'
            avatarUrl = '/' + req.file.path.replace(/\\/g, '/');
        } else if (req.body.avatar) {
            // Default avatar string
            avatarUrl = req.body.avatar;
        }

        if (!avatarUrl) {
            return res.status(400).json({ success: false, message: 'No avatar provided' });
        }

        await User.findByIdAndUpdate(req.user.id, { avatar: avatarUrl });

        res.json({
            success: true,
            message: 'Avatar updated successfully',
            avatar: avatarUrl
        });
    } catch (error) {
        console.error('Avatar upload error:', error);
        res.status(500).json({ success: false, message: 'Error updating avatar' });
    }
});

module.exports = router;
