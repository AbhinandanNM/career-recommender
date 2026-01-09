const express = require('express');
const aiEngine = require('../services/aiEngine');
const router = express.Router();
const StudentProfile = require('../models/StudentProfile');
const { authMiddleware } = require('../middleware/auth');
const Recommendation = require('../models/Recommendation');

// POST /ai/recommend - Generate or Fetch AI recommendations
router.post('/recommend', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { studentId, force } = req.body;
        const targetUserId = studentId || userId;

        // Get student profile
        const studentProfile = await StudentProfile.findOne({ user: targetUserId });

        if (!studentProfile) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found. Please complete your profile first.'
            });
        }

        // Update student name formatting
        const studentName = studentProfile.firstName && studentProfile.lastName
            ? `${studentProfile.firstName} ${studentProfile.lastName}`
            : studentProfile.firstName || studentProfile.lastName || 'Student';

        // 1. Check for existing recommendations (if not forced)
        if (!force) {
            const existingRecs = await Recommendation.find({ user: targetUserId })
                .populate('recommended_role')
                .lean();

            if (existingRecs.length > 0) {
                const formattedRecs = existingRecs.map(rec => {
                    const role = rec.recommended_role;
                    if (!role) return null;
                    return {
                        roleId: role._id,
                        roleName: role.role_name,
                        description: role.description,
                        matchScore: rec.match_score,
                        fitnessTag: aiEngine.getFitnessTag(rec.match_score),
                        salaryRange: { min: role.salary_min, max: role.salary_max },
                        growthRate: role.growth_rate,
                        totalOpenings: role.total_openings,
                        industry: role.industry,
                        matchedSkills: rec.skills_matched,
                        requiredSkills: aiEngine.parseSkills(role.required_skills),
                        roadmap: rec.roadmap
                    };
                }).filter(r => r !== null);

                formattedRecs.sort((a, b) => b.matchScore - a.matchScore);

                return res.json({
                    success: true,
                    message: 'Retrieved verified recommendations from institutional cache.',
                    source: 'cache',
                    count: formattedRecs.length,
                    studentProfile: {
                        name: studentName,
                        degree: studentProfile.degree,
                        cgpa: studentProfile.cgpa
                    },
                    recommendations: formattedRecs
                });
            }
        }

        // Normalize skills and interests for the engine
        const normalizedProfile = {
            ...studentProfile.toObject(),
            skills: studentProfile.skills?.map(s => s.toLowerCase().trim()) || [],
            interests: studentProfile.interests?.toLowerCase().trim() || '',
            projects: studentProfile.projects?.toLowerCase().trim() || ''
        };

        // 2. Generate New Deterministic Recommendations (Engagement & Achievement Driven)
        const recommendations = await aiEngine.generateRecommendations(targetUserId, normalizedProfile);

        if (recommendations.length === 0) {
            return res.json({
                success: true,
                message: 'Analysis complete: No high-confidence roles identified. please update your skill matrix.',
                recommendations: []
            });
        }

        // 3. Persist Recommendations
        await aiEngine.saveRecommendations(targetUserId, recommendations);

        res.json({
            success: true,
            message: 'Analytical recommendations generated successfully using local data-driven engine.',
            source: 'fresh',
            count: recommendations.length,
            studentProfile: {
                name: studentName,
                degree: studentProfile.degree,
                cgpa: studentProfile.cgpa
            },
            recommendations
        });
    } catch (error) {
        console.error('AI Analyis Error:', error);
        res.status(500).json({
            success: false,
            message: 'Critical error during institutional talent analysis.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
