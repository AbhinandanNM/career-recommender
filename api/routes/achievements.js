const express = require('express');
const router = express.Router();
const AchievementPost = require('../models/AchievementPost');
const Reaction = require('../models/Reaction');
const Comment = require('../models/Comment');
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/uploadMiddleware');

// --- Helper: Update Post Ranking Score ---
const updateRankingScore = async (postId) => {
    const post = await AchievementPost.findById(postId);
    if (!post) return;

    const reactions = await Reaction.find({ post: postId });
    const comments = await Comment.countDocuments({ post: postId });

    // Scoring: Likes = 10pts, Comments = 15pts
    const reactionScore = reactions.length * 10;
    const commentScore = comments * 15;

    let mentorshipScore = 0;
    if (post.mentorCredit && post.mentorCredit.confirmed) {
        mentorshipScore = 50;
    }

    // Time decay
    const hoursOld = (Date.now() - post.createdAt) / (1000 * 60 * 60);
    const recencyScore = Math.max(0, 100 - hoursOld);

    const finalScore = reactionScore + commentScore + mentorshipScore + recencyScore;

    post.rankingScore = finalScore;
    post.reactionCount = reactions.length;
    await post.save();
};

// POST /achievements - Create a new achievement post
router.post('/', authMiddleware, upload.single('media'), async (req, res) => {
    try {
        const { title, description, type, domainTags, proofLinks, mentorId, organizationId } = req.body;

        if (!title || !description || !type) {
            return res.status(400).json({ success: false, message: 'Missing required fields: title, description, and type are required' });
        }

        const postData = {
            student: req.user.id,
            title,
            description,
            type,
            domainTags: typeof domainTags === 'string' ? domainTags.split(',').filter(t => t.trim()).map(tag => tag.trim()) : (domainTags || []),
            proofLinks: typeof proofLinks === 'string' ? proofLinks.split(',').filter(l => l.trim()).map(link => link.trim()) : (proofLinks || [])
        };

        // Handle file upload
        if (req.file) {
            const fileUrl = `/uploads/${req.file.destination.split('/').pop()}/${req.file.filename}`;
            if (req.file.mimetype.startsWith('video/')) {
                postData.videoUrl = fileUrl;
            } else {
                postData.imageUrl = fileUrl;
            }
        }

        if (mentorId) {
            postData.mentorCredit = {
                mentor: mentorId,
                organization: organizationId || null,
                confirmed: false
            };
        }

        const post = new AchievementPost(postData);
        await post.save();

        await updateRankingScore(post._id);

        res.status(201).json({ success: true, post });
    } catch (error) {
        console.error('Create achievement error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET /achievements/feed - Get system-wide professional feed
router.get('/feed', async (req, res) => {
    try {
        const { domain, type, sortBy = 'trending' } = req.query;
        let query = {};

        if (domain) query.domainTags = domain;
        if (type) query.type = type;

        let sort = { rankingScore: -1 };
        if (sortBy === 'latest') sort = { createdAt: -1 };

        const posts = await AchievementPost.find(query)
            .sort(sort)
            .limit(50)
            .populate('student', 'name email avatar') // Added avatar
            .populate('mentorCredit.mentor', 'name')
            .populate('mentorCredit.organization', 'name');

        res.json({ success: true, posts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ... (GET /student/:userId)

// POST /achievements/:postId/react - Like system
router.post('/:postId/react', authMiddleware, async (req, res) => {
    try {
        const { type } = req.body; // 'Like'
        // For backward compatibility we accept Appreciate/Endorse but map to Like or keep separate?
        // User requested "Like system instead of appreciate".
        // Let's force type to be 'Like' effectively, or just validate 'Like'

        let validTypes = ['Like'];
        // Keep old ones for DB compatibility if needed, but UI will send Like

        const reaction = await Reaction.findOneAndUpdate(
            { user: req.user.id, post: req.params.postId },
            { type: 'Like' }, // Force Like
            { upsert: true, new: true }
        );

        await updateRankingScore(req.params.postId);
        res.json({ success: true, reaction });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST /achievements/:postId/comment - Add comment
router.post('/:postId/comment', authMiddleware, async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });

        const comment = await Comment.create({
            post: req.params.postId,
            user: req.user.id,
            text
        });

        await updateRankingScore(req.params.postId);

        // Populate user details for immediate display
        await comment.populate('user', 'name avatar');

        res.status(201).json({ success: true, comment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET /achievements/:postId/comments - Get comments
router.get('/:postId/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .sort({ createdAt: 1 }) // Oldest first
            .populate('user', 'name avatar');

        res.json({ success: true, comments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE /achievements/:postId - Student delete own post
router.delete('/:postId', authMiddleware, async (req, res) => {
    try {
        const post = await AchievementPost.findById(req.params.postId);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

        if (post.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await AchievementPost.findByIdAndDelete(req.params.postId);
        await Reaction.deleteMany({ post: req.params.postId });
        await Comment.deleteMany({ post: req.params.postId });

        res.json({ success: true, message: 'Post deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST /achievements/:postId/confirm-mentor (Keep existing)
router.post('/:postId/confirm-mentor', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'mentor') {
            return res.status(403).json({ success: false, message: 'Only mentors can confirm credit' });
        }

        const post = await AchievementPost.findById(req.params.postId);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

        if (post.mentorCredit.mentor.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized for this post' });
        }

        post.mentorCredit.confirmed = true;
        await post.save();
        await updateRankingScore(post._id);

        res.json({ success: true, message: 'Mentorship credit confirmed' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
