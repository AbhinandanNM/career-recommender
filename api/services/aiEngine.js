/**
 * Enhnaced AI Career Recommendation Engine
 * Uses weighted scoring, intent detection, and heuristic reasoning
 * to generate human-like career advice.
 */

const JobRole = require('../models/JobRole');
const Recommendation = require('../models/Recommendation');
const MentorProfile = require('../models/MentorProfile');

// --- Helper Functions ---

/**
 * Normalizes text for comparison (lowercase, trim)
 */
function normalize(text) {
    if (!text) return '';
    return text.toString().toLowerCase().trim();
}

/**
 * Parse skills from various formats
 */
function parseSkills(skillsData) {
    if (!skillsData) return [];
    if (Array.isArray(skillsData)) return skillsData;
    try {
        const parsed = JSON.parse(skillsData);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return skillsData.split(',').map(s => s.trim()).filter(s => s);
    }
}

/**
 * Extract keywords from text (interests, projects)
 */
function extractKeywords(text) {
    if (!text) return [];
    // Remove common stop words
    const stopWords = ['the', 'and', 'in', 'to', 'for', 'with', 'a', 'an', 'of', 'i', 'my', 'am', 'is'];
    return normalize(text)
        .split(/[\s,.-]+/)
        .filter(w => w.length > 2 && !stopWords.includes(w));
}

// --- scoring Logic ---

/**
 * 1. Skill Match Score (Max 40)
 */
function calculateSkillScore(studentSkills, requiredSkills) {
    if (!requiredSkills.length) return 40;

    const studentSet = new Set(studentSkills.map(normalize));
    const requiredSet = new Set(requiredSkills.map(normalize));

    let matchCount = 0;
    const matched = [];
    const missing = [];

    requiredSet.forEach(req => {
        let isMatch = false;
        // Exact or fuzzy match
        for (const stu of studentSet) {
            if (stu === req || stu.includes(req) || req.includes(stu)) {
                isMatch = true;
                break;
            }
        }
        if (isMatch) {
            matchCount++;
            matched.push(req);
        } else {
            missing.push(req);
        }
    });

    const percentage = matchCount / requiredSkills.length;
    return {
        score: Math.round(percentage * 40),
        matched,
        missing,
        percentage
    };
}

/**
 * 2. Intent Match Score (Max 30)
 * Analyzes interests and projects against role name and description
 */
function calculateIntentScore(studentProfile, jobRole) {
    const interestKeywords = [
        ...extractKeywords(studentProfile.interests),
        ...extractKeywords(studentProfile.projects)
    ];

    const roleKeywords = [
        ...extractKeywords(jobRole.role_name),
        ...extractKeywords(jobRole.industry)
    ];

    let matches = 0;
    interestKeywords.forEach(intKw => {
        if (roleKeywords.some(roleKw => roleKw.includes(intKw) || intKw.includes(roleKw))) {
            matches++;
        }
    });

    // Cap at 30 points. Each keyword match gives 10 points.
    // If user has "Data" and "Science" in interests, and role is "Data Scientist", that's a strong match.
    const score = Math.min(matches * 10, 30);
    return { score, matches };
}

/**
 * 3. Academic Match Score (Max 30)
 * Degree (20) + CGPA (10)
 */
function calculateAcademicScore(studentProfile, jobRole) {
    // Degree (20)
    let degreeScore = 0;
    const requiredDegrees = parseSkills(jobRole.required_degrees).map(normalize);
    const studentDegree = normalize(studentProfile.degree);

    if (requiredDegrees.length === 0) {
        degreeScore = 20; // No requirement implies everyone fits
    } else {
        if (requiredDegrees.some(d => studentDegree.includes(d) || d.includes(studentDegree))) {
            degreeScore = 20;
        } else {
            // Partial credit for related field? For simplicity: 0 if mismatch
            // Maybe check Branch?
            const branch = normalize(studentProfile.branch);
            if (branch && (branch.includes('computer') || branch.includes('it'))) {
                degreeScore = 15; // IT/CS Students usually fit most tech roles
            }
        }
    }

    // CGPA (10)
    let cgpaScore = 0;
    const studentCGPA = parseFloat(studentProfile.cgpa) || 0;
    const prefCGPA = parseFloat(jobRole.preferred_cgpa) || 6.0;

    if (studentCGPA >= prefCGPA) {
        cgpaScore = 10;
    } else {
        const diff = prefCGPA - studentCGPA;
        cgpaScore = Math.max(0, 10 - (diff * 5)); // Penalize 5 points per 1.0 diff
    }

    return { score: degreeScore + cgpaScore, details: { degreeScore, cgpaScore } };
}

// --- Report Generation ---

/**
 * Generate human-like reasoning text
 */
function generateReasoning(scores, jobRole, intentMatches) {
    const { skill, intent, academic } = scores;
    const total = skill.score + intent.score + academic.score;

    let reason = "";

    // Opening
    if (total >= 80) reason += `You are an **excellent match** for the ${jobRole.role_name} position. `;
    else if (total >= 60) reason += `You have **strong potential** as a ${jobRole.role_name}. `;
    else reason += `With some dedicated preparation, you could aim for a ${jobRole.role_name} role. `;

    // Intent Logic
    if (intent.score >= 20) {
        reason += `Your stated interests and projects align perfectly with this career path. `;
    } else if (intent.score > 0) {
        reason += `This role connects well with some of your interests. `;
    }

    // Skill Logic
    if (skill.percentage >= 0.8) {
        reason += `You already possess most of the required technical skills. `;
    } else if (skill.percentage < 0.5) {
        reason += `While you have the foundational aptitude, you'll need to focus on acquiring specific technical skills like ${skill.missing.slice(0, 2).join(', ')}. `;
    }

    return reason;
}

/**
 * Generate Time-based Roadmap
 */
function generateDetailedRoadmap(missingSkills, missingDegrees) {
    const timeline = [];
    let monthOffset = 1;

    // Phase 1: Foundations
    if (missingDegrees.length > 0) {
        timeline.push({
            phase: 'Phase 1: Academic Foundation',
            duration: '6-12 Months',
            actions: [
                `Complete your degree with a focus on: ${missingDegrees.join(', ')}`,
                'Maintain or improve your CGPA above 7.0'
            ]
        });
        monthOffset += 6;
    }

    // Phase 2: Core Skills
    if (missingSkills.length > 0) {
        const batch1 = missingSkills.slice(0, 3);
        const batch2 = missingSkills.slice(3);

        timeline.push({
            phase: 'Phase 2: Technical Mastery',
            duration: '2-4 Months',
            actions: [
                `Start with core skills: ${batch1.join(', ')}`,
                'Build small practice projects for each skill.'
            ]
        });

        if (batch2.length > 0) {
            timeline.push({
                phase: 'Phase 2.5: Advanced Competencies',
                duration: '2-3 Months',
                actions: [
                    `Expand to advanced topics: ${batch2.join(', ')}`,
                    'Contribute to Open Source or join Hackathons.'
                ]
            });
        }
    }

    // Phase 3: Experience
    timeline.push({
        phase: 'Phase 3: Professional Experience',
        duration: '3-6 Months',
        actions: [
            'Apply for Internships matching this role.',
            'Build a Capstone Project integrating all learned skills.',
            'Create a portfolio website.'
        ]
    });

    return timeline;
}

// --- Main Export ---

async function generateRecommendations(studentProfile) {
    try {
        const jobRoles = await JobRole.find().sort({ total_openings: -1 });
        if (!jobRoles.length) throw new Error('No job roles found');

        const studentSkills = parseSkills(studentProfile.skills);
        const recommendations = [];

        for (const role of jobRoles) {
            const requiredSkills = parseSkills(role.required_skills);

            // 1. Calculate Scores
            const skillRes = calculateSkillScore(studentSkills, requiredSkills);
            const intentRes = calculateIntentScore(studentProfile, role);
            const academicRes = calculateAcademicScore(studentProfile, role);

            const totalScore = skillRes.score + intentRes.score + academicRes.score;

            // 2. Generate Metadata
            const reasoning = generateReasoning(
                { skill: skillRes, intent: intentRes, academic: academicRes },
                role,
                intentRes.matches
            );

            const roadmapTimeline = generateDetailedRoadmap(skillRes.missing, []); // Assuming degree is handled broadly

            // 3. Determine Fit
            let fitLabel = 'Low Fit';
            let fitColor = '#dc3545';
            if (totalScore >= 80) { fitLabel = 'High Fit'; fitColor = '#28a745'; }
            else if (totalScore >= 60) { fitLabel = 'Good Fit'; fitColor = '#17a2b8'; }
            else if (totalScore >= 40) { fitLabel = 'Moderate Fit'; fitColor = '#ffc107'; }

            recommendations.push({
                roleId: role._id,
                roleName: role.role_name,
                description: role.description,
                matchScore: totalScore,
                fitnessTag: { label: fitLabel, color: fitColor },
                salaryRange: { min: role.salary_min, max: role.salary_max },
                growthRate: role.growth_rate,
                totalOpenings: role.total_openings,
                industry: role.industry,
                // Enhanced fields
                roadmap: {
                    timeline: roadmapTimeline,
                    skillsToLearn: skillRes.missing,
                    estimatedTime: `${skillRes.missing.length * 1.5 + 2} Months`,
                    reasoning: reasoning // Move reasoning inside roadmap for persistence
                },
                matchedSkills: skillRes.matched,
                requiredSkills: requiredSkills
            });
        }

        // Sort by Score
        recommendations.sort((a, b) => b.matchScore - a.matchScore);

        return recommendations.slice(0, 5); // Return Top 5

    } catch (error) {
        console.error('AI Engine Error:', error);
        throw error;
    }
}

async function saveRecommendations(userId, recommendations) {
    try {
        await Recommendation.deleteMany({ user: userId });
        const recsToInsert = recommendations.map(rec => ({
            user: userId,
            recommended_role: rec.roleId,
            match_score: rec.matchScore,
            skills_matched: rec.matchedSkills,
            skills_required: rec.roadmap.skillsToLearn,
            career_outlook: `${rec.fitnessTag.label} - ${rec.growthRate} growth`,
            roadmap: rec.roadmap, // Stores the full object now
            generated_at: new Date()
        }));
        await Recommendation.insertMany(recsToInsert);
        return true;
    } catch (error) {
        console.error('Error saving recommendations:', error);
        throw error;
    }
}

function getFitnessTag(score) {
    if (score >= 80) return { label: 'High Fit', color: '#28a745' };
    if (score >= 60) return { label: 'Good Fit', color: '#17a2b8' };
    if (score >= 40) return { label: 'Moderate Fit', color: '#ffc107' };
    return { label: 'Low Fit', color: '#dc3545' };
}

module.exports = {
    generateRecommendations,
    saveRecommendations,
    getFitnessTag,
    parseSkills
};
