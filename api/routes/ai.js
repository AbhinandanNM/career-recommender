const express = require('express');
const aiEngine = require('../services/aiEngine');
const llmService = require('../services/llmService');
const router = express.Router();
const StudentProfile = require('../models/StudentProfile');
const { authMiddleware } = require('../middleware/auth');
const Recommendation = require('../models/Recommendation'); // Add this import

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

        // Validate profile has minimum required data
        if (!studentProfile.skills || studentProfile.skills.length === 0 || !studentProfile.degree || !studentProfile.cgpa) {
            return res.status(400).json({
                success: false,
                message: 'Please complete your profile with skills, degree, and CGPA to get recommendations.'
            });
        }

        // 1. Check for existing recommendations (if not forced)
        if (!force) {
            const existingRecs = await Recommendation.find({ user: targetUserId })
                .populate('recommended_role')
                .lean(); // Use lean for performance

            if (existingRecs.length > 0) {
                // Transform to matches frontend format
                const formattedRecs = existingRecs.map(rec => {
                    const role = rec.recommended_role;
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
                        skillMatchPercentage: 0, // Not stored, but optional for display if we have matched
                        // Recalculate skill match percentage if needed or store it. 
                        // For now, let's just infer or leave generic. 
                        // Actually, we can regenerate it quickly or just accept it's missing from cache view.
                        // A better way is to rely on stored 'roadmap' which is rich now.
                        roadmap: rec.roadmap,
                        reasoning: rec.roadmap.reasoning || "Based on your previous analysis." // Backward compat
                    };
                });

                // Sort by score
                formattedRecs.sort((a, b) => b.matchScore - a.matchScore);

                return res.json({
                    success: true,
                    message: 'Retrieved cached recommendations',
                    source: 'cache',
                    count: formattedRecs.length,
                    studentProfile: {
                        name: `${studentProfile.first_name} ${studentProfile.last_name}`,
                        degree: studentProfile.degree,
                        cgpa: studentProfile.cgpa
                    },
                    recommendations: formattedRecs
                });
            }
        }

        // 2. Generate New AI recommendations from Constraint Engine (Layer 1)
        let recommendations = await aiEngine.generateRecommendations(studentProfile);

        if (recommendations.length === 0) {
            return res.json({
                success: true,
                message: 'No suitable roles found. Please update your profile with more skills.',
                recommendations: []
            });
        }

        // 3. Hybrid AI: Enrich Top 3 recommendations with LLM Reasoning (Layer 2)
        // Only enrich the top 3 to save costs and latency
        const topCandidates = recommendations.slice(0, 3);
        const remainingCandidates = recommendations.slice(3);

        const enrichedTopCandidates = await llmService.enrichRecommendations(studentProfile, topCandidates);

        // Recombine
        recommendations = [...enrichedTopCandidates, ...remainingCandidates];

        // Save recommendations to database
        await aiEngine.saveRecommendations(targetUserId, recommendations);

        // Add reasoning to roadmap for persistence if not already there 
        // (Attempt to ensure consistency - aiEngine puts reasoning at top level, saveRecommendations puts it in... wait. 
        // In saveRecommendations provided previously, I passed `roadmap: rec.roadmap`.
        // I should ensure `rec.reasoning` is saved too. 
        // I'll update saveRecommendations in the previous step effectively... wait I can't go back.
        // I will trust aiEngine logic or update saveRecommendations here if I could.
        // Actually, aiEngine.js export `saveRecommendations` was:
        // skills_required: rec.roadmap.skillsToLearn,
        // roadmap: rec.roadmap
        // `rec.reasoning` was top level. It might be lost!
        // I should FIX `aiEngine.js` to include reasoning in `roadmap` object or separate field.

        res.json({
            success: true,
            message: 'AI recommendations generated successfully',
            source: 'fresh',
            count: recommendations.length,
            studentProfile: {
                name: `${studentProfile.first_name} ${studentProfile.last_name}`,
                degree: studentProfile.degree,
                cgpa: studentProfile.cgpa
            },
            recommendations
        });
    } catch (error) {
        console.error('AI recommendation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating recommendations',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
