const JobRole = require('../models/JobRole');
const Recommendation = require('../models/Recommendation');
const MentorProfile = require('../models/MentorProfile');
const AchievementPost = require('../models/AchievementPost');
const MentorshipLink = require('../models/MentorshipLink');

// --- Helper Functions ---

function normalize(text) {
    if (!text) return '';
    return text.toString().toLowerCase().trim();
}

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

function extractKeywords(text) {
    if (!text) return [];
    const stopWords = ['the', 'and', 'in', 'to', 'for', 'with', 'a', 'an', 'of', 'i', 'my', 'am', 'is'];
    return normalize(text)
        .split(/[\s,.-]+/)
        .filter(w => w.length > 2 && !stopWords.includes(w));
}

// --- Scoring Logic ---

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
 * 2. Intent & Engagement Match Score (Max 40)
 * Context: Interests, Projects, and Achievement Posts
 */
function calculateContextScore(studentProfile, jobRole, posts) {
    const interestKeywords = [
        ...extractKeywords(studentProfile.interests),
        ...extractKeywords(studentProfile.projects)
    ];

    // Engagement from achievements
    const postKeywords = [];
    posts.forEach(p => {
        postKeywords.push(...extractKeywords(p.title));
        postKeywords.push(...extractKeywords(p.description));
    });

    const roleKeywords = [
        ...extractKeywords(jobRole.role_name),
        ...extractKeywords(jobRole.industry)
    ];

    let intentMatches = 0;
    interestKeywords.forEach(kw => {
        if (roleKeywords.some(rkw => rkw.includes(kw) || kw.includes(rkw))) intentMatches++;
    });

    let engagementMatches = 0;
    postKeywords.forEach(kw => {
        if (roleKeywords.some(rkw => rkw.includes(kw) || kw.includes(rkw))) engagementMatches++;
    });

    // Strategy: 20 points for interests, 20 points for proven engagement (achievements)
    const intentScore = Math.min(intentMatches * 5, 20);
    const engagementScore = Math.min(engagementMatches * 4, 20);

    return {
        score: intentScore + engagementScore,
        details: { intentScore, engagementScore }
    };
}

/**
 * 3. Academic & Mentorship Score (Max 20)
 * Degree (10) + CGPA (5) + Mentorship (5)
 */
function calculateAcademicMentorshipScore(studentProfile, jobRole, links) {
    // Degree (10)
    let degreeScore = 0;
    const requiredDegrees = parseSkills(jobRole.required_degrees).map(normalize);
    const studentDegree = normalize(studentProfile.degree);

    if (requiredDegrees.length === 0 || requiredDegrees.some(d => studentDegree.includes(d) || d.includes(studentDegree))) {
        degreeScore = 10;
    }

    // CGPA (5)
    let cgpaScore = 0;
    const studentCGPA = parseFloat(studentProfile.cgpa) || 0;
    const prefCGPA = parseFloat(jobRole.preferred_cgpa) || 6.0;
    if (studentCGPA >= prefCGPA) cgpaScore = 5;

    // Mentorship (5)
    const mentorshipScore = Math.min(links.length * 2.5, 5);

    return {
        score: degreeScore + cgpaScore + mentorshipScore,
        details: { degreeScore, cgpaScore, mentorshipScore }
    };
}

// --- Report Generation ---

function generateReasoning(scores, jobRole) {
    const { skill, context, academic } = scores;
    const total = skill.score + context.score + academic.score;

    let reason = "";

    if (total >= 85) reason += `Institutional Match: Optimal alignment with ${jobRole.role_name} standards. `;
    else if (total >= 65) reason += `Technical Potential: Strong alignment with ${jobRole.role_name} parameters. `;
    else reason += `Development Path: Structured growth required for ${jobRole.role_name} entry. `;

    if (context.details.engagementScore > 10) {
        reason += `Proven Aptitude: Your recorded achievements in the institution showcase practical command over relevant domains. `;
    }

    if (skill.percentage < 0.6) {
        const topMissing = skill.missing.slice(0, 2).join(', ');
        reason += `Skill Acceleration: Focus on acquiring ${topMissing} to bridge technical gaps. `;
    }

    if (academic.details.mentorshipScore > 0) {
        reason += `Consultative Edge: Verified mentorship associations provide you with tactical industry insights. `;
    }

    return reason;
}

function generateDetailedRoadmap(missingSkills, industry) {
    const timeline = [];

    timeline.push({
        phase: 'Phase 1: Foundation & Validation',
        duration: '4-8 Weeks',
        actions: [
            `Audit academic standards for ${industry} compliance.`,
            'Ensure foundational CGPA stability above 7.0.'
        ]
    });

    if (missingSkills.length > 0) {
        timeline.push({
            phase: 'Phase 2: Capability Engineering',
            duration: '8-12 Weeks',
            actions: [
                `Accelerated learning for: ${missingSkills.slice(0, 3).join(', ')}.`,
                'Build and document institutional-grade projects.'
            ]
        });
    }

    timeline.push({
        phase: 'Phase 3: Strategic Deployment',
        duration: 'Ongoing',
        actions: [
            'Engage in industry-mentored capstone initiatives.',
            'Finalize placement portfolio for institutional review.'
        ]
    });

    return timeline;
}

// --- Main Export ---

async function generateRecommendations(userId, studentProfile) {
    try {
        let jobRoles = await JobRole.find().sort({ total_openings: -1 }).lean();

        // Fallback seeding if collection is empty (common in in-memory mode)
        if (jobRoles.length === 0) {
            console.log('🌱 JobRole collection empty. Seeding defaults for analysis...');
            const defaults = [
                {
                    role_name: 'Full Stack Developer',
                    description: 'Develop and maintain web applications using modern stacks.',
                    required_skills: ['Python', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'SQL'],
                    required_degrees: ['B.Tech', 'BCA', 'MCA'],
                    preferred_cgpa: 7.0,
                    salary_min: 600000,
                    salary_max: 1200000,
                    growth_rate: 'High',
                    total_openings: 1200,
                    industry: 'IT Services'
                },
                {
                    role_name: 'Data Analyst',
                    description: 'Analyze complex datasets and provide strategic business insights.',
                    required_skills: ['Python', 'SQL', 'Excel', 'Tableau', 'Statistics'],
                    required_degrees: ['B.Tech', 'B.Sc', 'M.Sc'],
                    preferred_cgpa: 7.5,
                    salary_min: 500000,
                    salary_max: 1000000,
                    growth_rate: 'Very High',
                    total_openings: 800,
                    industry: 'Analytics'
                },
                {
                    role_name: 'Product Manager',
                    description: 'Drive the product lifecycle from conceptualization to deployment.',
                    required_skills: ['Leadership', 'Planning', 'Agile', 'Strategy', 'Communication'],
                    required_degrees: ['Any'],
                    preferred_cgpa: 6.0,
                    salary_min: 800000,
                    salary_max: 1800000,
                    growth_rate: 'Steady',
                    total_openings: 450,
                    industry: 'Product Ops'
                }
            ];
            await JobRole.insertMany(defaults);
            jobRoles = await JobRole.find().sort({ total_openings: -1 }).lean();
        }

        const posts = await AchievementPost.find({ student: userId }).lean();
        const links = await MentorshipLink.find({ student: userId, status: 'accepted' }).lean();

        const studentSkills = parseSkills(studentProfile.skills);
        const recommendations = [];

        for (const role of jobRoles) {
            const requiredSkills = parseSkills(role.required_skills);

            const skillRes = calculateSkillScore(studentSkills, requiredSkills);
            const contextRes = calculateContextScore(studentProfile, role, posts);
            const academicRes = calculateAcademicMentorshipScore(studentProfile, role, links);

            const totalScore = skillRes.score + contextRes.score + academicRes.score;

            const reasoning = generateReasoning(
                { skill: skillRes, context: contextRes, academic: academicRes },
                role
            );

            const roadmapTimeline = generateDetailedRoadmap(skillRes.missing, role.industry);

            const fitness = getFitnessTag(totalScore);

            recommendations.push({
                roleId: role._id,
                roleName: role.role_name,
                description: role.description,
                matchScore: totalScore || 5, // Minimum match score for visibility
                fitnessTag: fitness,
                salaryRange: { min: role.salary_min, max: role.salary_max },
                growthRate: role.growth_rate,
                totalOpenings: role.total_openings,
                industry: role.industry,
                roadmap: {
                    timeline: roadmapTimeline,
                    skillsToLearn: skillRes.missing,
                    estimatedTime: `${skillRes.missing.length * 1 + 3} Weeks`,
                    reasoning: reasoning
                },
                matchedSkills: skillRes.matched,
                requiredSkills: requiredSkills
            });
        }

        recommendations.sort((a, b) => b.matchScore - a.matchScore);

        // Ensure we always return at least one "Closest matching path" if scores are very low
        if (recommendations.length > 0 && recommendations[0].matchScore < 20) {
            recommendations[0].fitnessTag = { label: 'Closest matching path', color: '#94A3B8' };
            recommendations[0].roadmap.reasoning = "General Recommendation: Based on institutional market trends while you build your specific skill matrix.";
        }

        return recommendations.slice(0, 5);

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
            roadmap: rec.roadmap,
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
    if (score >= 80) return { label: 'Analytical High Fit', color: '#64B5F6' };
    if (score >= 60) return { label: 'Qualified Fit', color: '#CE93D8' };
    if (score >= 40) return { label: 'Target Match', color: '#81C784' };
    return { label: 'Development Focus', color: '#94A3B8' };
}

module.exports = {
    generateRecommendations,
    saveRecommendations,
    getFitnessTag,
    parseSkills
};
