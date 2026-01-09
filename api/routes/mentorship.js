const express = require('express');
const router = express.Router();
const Organization = require('../models/Organization');
const MentorshipLink = require('../models/MentorshipLink');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// --- Organizations ---

// POST /mentorship/organizations - Create Org (Mentors only)
router.post('/organizations', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'mentor') {
            return res.status(403).json({ success: false, message: 'Only mentors can create organizations' });
        }

        const org = new Organization({
            ...req.body,
            owner: req.user.id
        });

        await org.save();
        res.status(201).json({ success: true, org });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET /mentorship/organizations - List organizations
router.get('/organizations', async (req, res) => {
    try {
        const orgs = await Organization.find()
            .populate('owner', 'name')
            .sort({ visibilityScore: -1 });
        res.json({ success: true, orgs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST /mentorship/organizations/:id/join - Join as student (request)
router.post('/organizations/:id/join', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'student') {
            return res.status(403).json({ success: false, message: 'Only students can join organizations' });
        }

        const org = await Organization.findById(req.params.id);
        if (!org) return res.status(404).json({ success: false, message: 'Org not found' });

        // Create a pending mentorship link with the owner
        const link = await MentorshipLink.findOneAndUpdate(
            { mentor: org.owner, student: req.user.id },
            { organization: org._id, status: 'Pending' },
            { upsert: true, new: true }
        );

        res.json({ success: true, message: 'Membership request sent to mentor', link });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// --- Mentorship Management ---

// POST /mentorship/verify - Verify student (Mentors only)
router.post('/verify', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'mentor') {
            return res.status(403).json({ success: false, message: 'Only mentors can verify students' });
        }

        const { studentId, status } = req.body; // Verified, Declined
        const link = await MentorshipLink.findOne({ mentor: req.user.id, student: studentId });

        if (!link) return res.status(404).json({ success: false, message: 'Request not found' });

        link.status = status;
        if (status === 'Verified') {
            link.verifiedAt = new Date();
            // Add to org members if exists
            if (link.organization) {
                await Organization.findByIdAndUpdate(link.organization, { $addToSet: { members: studentId } });
            }
        }

        await link.save();
        res.json({ success: true, link });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET /mentorship/students - List my students (Mentors only)
router.get('/students', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'mentor') {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const links = await MentorshipLink.find({ mentor: req.user.id, status: 'Verified' })
            .populate('student', 'name email');

        res.json({ success: true, students: links.map(l => l.student) });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
