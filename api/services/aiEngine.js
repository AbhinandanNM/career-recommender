/**
 * AI Career Recommendation Engine
 * Analyzes student profiles and generates personalized career recommendations
 * with detailed roadmaps and mentor suggestions
 */

const db = require('../config/database');

/**
 * Parse skills from various formats (JSON string, comma-separated, array)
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
 * Calculate similarity between two skill sets
 */
function calculateSkillMatch(studentSkills, requiredSkills) {
    if (!requiredSkills || requiredSkills.length === 0) return 0;

    const studentSkillsLower = studentSkills.map(s => s.toLowerCase());
    const requiredSkillsLower = requiredSkills.map(s => s.toLowerCase());

    let matchCount = 0;
    const matchedSkills = [];

    for (const required of requiredSkillsLower) {
        for (const student of studentSkillsLower) {
            // Check for exact match or partial match
            if (student === required ||
                student.includes(required) ||
                required.includes(student)) {
                matchCount++;
                matchedSkills.push(requiredSkills[requiredSkillsLower.indexOf(required)]);
                break;
            }
        }
    }

    return {
        matchCount,
        matchPercentage: (matchCount / requiredSkills.length) * 100,
        matchedSkills
    };
}

/**
 * Calculate CGPA score component
 */
function calculateCGPAScore(studentCGPA, requiredCGPA) {
    if (!requiredCGPA || studentCGPA >= requiredCGPA) return 100;

    const diff = requiredCGPA - studentCGPA;
    if (diff > 2) return 0;
    if (diff > 1) return 40;
    return 70;
}

/**
 * Check degree compatibility
 */
function checkDegreeMatch(studentDegree, requiredDegrees) {
    if (!requiredDegrees || requiredDegrees.length === 0) return true;

    const studentDegreeLower = (studentDegree || '').toLowerCase();
    const requiredDegreesLower = requiredDegrees.map(d => d.toLowerCase());

    return requiredDegreesLower.some(req =>
        studentDegreeLower.includes(req) || req.includes(studentDegreeLower)
    );
}

/**
 * Generate fitness tag based on match score
 */
function getFitnessTag(matchScore) {
    if (matchScore >= 85) return { label: 'High Fit', color: '#28a745' };
    if (matchScore >= 70) return { label: 'Good Fit', color: '#17a2b8' };
    if (matchScore >= 55) return { label: 'Moderate Fit', color: '#ffc107' };
    if (matchScore >= 40) return { label: 'Low Fit', color: '#fd7e14' };
    return { label: 'Poor Fit', color: '#dc3545' };
}

/**
 * Generate personalized roadmap
 */
async function generateRoadmap(studentProfile, jobRole, matchedSkills) {
    const requiredSkills = parseSkills(jobRole.required_skills);
    const requiredDegrees = parseSkills(jobRole.required_degrees);
    const studentSkills = parseSkills(studentProfile.skills);

    // Skills to learn
    const skillsToLearn = requiredSkills.filter(skill =>
        !matchedSkills.some(matched =>
            matched.toLowerCase() === skill.toLowerCase() ||
            matched.toLowerCase().includes(skill.toLowerCase())
        )
    );

    // Check degree requirements
    const degreeMatch = checkDegreeMatch(studentProfile.degree, requiredDegrees);
    const missingDegrees = degreeMatch ? [] : requiredDegrees;

    // Suggested certifications (based on role)
    const certifications = getCertificationSuggestions(jobRole.role_name, requiredSkills);

    // Required exams (based on role and location)
    const exams = getExamSuggestions(jobRole.role_name);

    // Suggested mentors (based on expertise)
    const mentors = await findRelevantMentors(requiredSkills, jobRole.role_name);

    return {
        skillsToLearn,
        missingDegrees,
        certifications,
        exams,
        suggestedMentors: mentors,
        estimatedTimeMonths: calculateEstimatedTime(skillsToLearn.length, missingDegrees.length),
        priorityActions: getPriorityActions(skillsToLearn, missingDegrees, studentProfile.cgpa, jobRole.preferred_cgpa)
    };
}

/**
 * Get certification suggestions based on role
 */
function getCertificationSuggestions(roleName, requiredSkills) {
    const certifications = [];
    const roleNameLower = roleName.toLowerCase();
    const skillsLower = requiredSkills.map(s => s.toLowerCase());

    // Cloud certifications
    if (skillsLower.some(s => s.includes('aws') || s.includes('cloud'))) {
        certifications.push({ name: 'AWS Certified Solutions Architect', priority: 'High' });
    }
    if (skillsLower.some(s => s.includes('azure'))) {
        certifications.push({ name: 'Microsoft Azure Fundamentals', priority: 'High' });
    }

    // Development certifications
    if (roleNameLower.includes('developer') || roleNameLower.includes('engineer')) {
        certifications.push({ name: 'Oracle Certified Professional Java Programmer', priority: 'Medium' });
    }

    // Data certifications
    if (roleNameLower.includes('data') || roleNameLower.includes('analyst')) {
        certifications.push({ name: 'Google Data Analytics Certificate', priority: 'High' });
        certifications.push({ name: 'Tableau Desktop Specialist', priority: 'Medium' });
    }

    // AI/ML certifications
    if (skillsLower.some(s => s.includes('machine learning') || s.includes('ai'))) {
        certifications.push({ name: 'TensorFlow Developer Certificate', priority: 'High' });
        certifications.push({ name: 'AWS Machine Learning Specialty', priority: 'Medium' });
    }

    // Default professional certifications
    if (certifications.length === 0) {
        certifications.push({ name: 'Professional Scrum Master (PSM)', priority: 'Low' });
    }

    return certifications;
}

/**
 * Get exam suggestions based on role
 */
function getExamSuggestions(roleName) {
    const exams = [];
    const roleNameLower = roleName.toLowerCase();

    if (roleNameLower.includes('gate') || roleNameLower.includes('government')) {
        exams.push({ name: 'GATE (Graduate Aptitude Test in Engineering)', purpose: 'PSU Jobs & Higher Studies' });
    }

    // Common tech exams
    exams.push({ name: 'Aptitude & Reasoning Tests', purpose: 'Campus Placements' });
    exams.push({ name: 'Technical Coding Tests', purpose: 'Online Assessments' });

    return exams;
}

/**
 * Find relevant mentors based on expertise
 */
async function findRelevantMentors(requiredSkills, roleName) {
    try {
        const skillsQuery = requiredSkills.map(() => 'expertise_areas LIKE ?').join(' OR ');
        const skillsParams = requiredSkills.map(skill => `%${skill}%`);

        const [mentors] = await db.query(
            `SELECT m.*, u.name, u.email
            FROM mentor_profiles m
            JOIN users u ON m.user_id = u.id
            WHERE (${skillsQuery} OR m.title LIKE ?)
            ORDER BY m.reputation_score DESC, m.students_mentored DESC
            LIMIT 5`,
            [...skillsParams, `%${roleName}%`]
        );

        return mentors.map(mentor => ({
            id: mentor.user_id,
            name: mentor.name || 'Mentor',
            title: mentor.title || 'Professional Mentor',
            reputationScore: mentor.reputation_score || 0,
            studentsMentored: mentor.students_mentored || 0,
            pricingSingleSession: mentor.pricing_single_session || 499
        }));
    } catch (error) {
        console.error('Error finding mentors:', error);
        return [];
    }
}

/**
 * Calculate estimated time to achieve readiness
 */
function calculateEstimatedTime(skillsCount, degreesCount) {
    let months = 0;

    // Each skill takes 1-2 months to learn
    months += skillsCount * 1.5;

    // Degree takes 24-48 months
    months += degreesCount * 36;

    // Certifications (assumed 2-3 needed, 1 month each)
    months += 2;

    return Math.ceil(months);
}

/**
 * Get priority actions for student
 */
function getPriorityActions(skillsToLearn, missingDegrees, studentCGPA, requiredCGPA) {
    const actions = [];

    // Degree priority
    if (missingDegrees.length > 0) {
        actions.push({
            priority: 1,
            action: `Complete degree: ${missingDegrees.join(', ')}`,
            type: 'education'
        });
    }

    // CGPA improvement
    if (requiredCGPA && studentCGPA < requiredCGPA) {
        actions.push({
            priority: 2,
            action: `Improve CGPA from ${studentCGPA} to ${requiredCGPA}`,
            type: 'academic'
        });
    }

    // Top 3 skills to learn
    const topSkills = skillsToLearn.slice(0, 3);
    if (topSkills.length > 0) {
        actions.push({
            priority: 3,
            action: `Learn essential skills: ${topSkills.join(', ')}`,
            type: 'skill'
        });
    }

    // Gain practical experience
    actions.push({
        priority: 4,
        action: 'Complete 1-2 internships or projects',
        type: 'experience'
    });

    return actions;
}

/**
 * Main AI recommendation function
 */
async function generateRecommendations(studentProfile) {
    try {
        // Get all job roles
        const [jobRoles] = await db.query('SELECT * FROM job_roles ORDER BY total_openings DESC');

        if (jobRoles.length === 0) {
            throw new Error('No job roles found in database');
        }

        const studentSkills = parseSkills(studentProfile.skills);
        const recommendations = [];

        // Analyze each job role
        for (const role of jobRoles) {
            const requiredSkills = parseSkills(role.required_skills);
            const requiredDegrees = parseSkills(role.required_degrees);

            // Calculate skill match
            const skillMatch = calculateSkillMatch(studentSkills, requiredSkills);

            // Calculate CGPA score
            const cgpaScore = calculateCGPAScore(
                studentProfile.cgpa,
                role.preferred_cgpa
            );

            // Check degree match
            const degreeMatch = checkDegreeMatch(studentProfile.degree, requiredDegrees);

            // Calculate final match score
            const skillWeight = 0.60;  // 60% weight to skills
            const cgpaWeight = 0.25;   // 25% weight to CGPA
            const degreeWeight = 0.15; // 15% weight to degree

            const matchScore = Math.round(
                (skillMatch.matchPercentage * skillWeight) +
                (cgpaScore * cgpaWeight) +
                (degreeMatch ? 100 * degreeWeight : 0)
            );

            // Get fitness tag
            const fitnessTag = getFitnessTag(matchScore);

            // Generate roadmap
            const roadmap = await generateRoadmap(studentProfile, role, skillMatch.matchedSkills);

            recommendations.push({
                roleId: role.id,
                roleName: role.role_name,
                description: role.description,
                matchScore,
                fitnessTag,
                salaryRange: {
                    min: role.salary_min,
                    max: role.salary_max
                },
                growthRate: role.growth_rate,
                totalOpenings: role.total_openings,
                industry: role.industry,
                requiredSkills,
                matchedSkills: skillMatch.matchedSkills,
                skillMatchPercentage: Math.round(skillMatch.matchPercentage),
                cgpaScore: Math.round(cgpaScore),
                degreeMatch,
                roadmap
            });
        }

        // Sort by match score (highest first)
        recommendations.sort((a, b) => b.matchScore - a.matchScore);

        // Return top 5 recommendations
        return recommendations.slice(0, 5);

    } catch (error) {
        console.error('AI Engine Error:', error);
        throw error;
    }
}

/**
 * Save recommendations to database
 */
async function saveRecommendations(userId, recommendations) {
    try {
        // Clear old recommendations for this user
        await db.query('DELETE FROM recommendations WHERE user_id = ?', [userId]);

        // Insert new recommendations
        for (const rec of recommendations) {
            await db.query(
                `INSERT INTO recommendations 
                (user_id, recommended_role_id, match_score, skills_matched, skills_required, 
                career_outlook, roadmap, is_active) 
                VALUES (?, ?, ?, ?, ?, ?, ?, true)`,
                [
                    userId,
                    rec.roleId,
                    rec.matchScore,
                    JSON.stringify(rec.matchedSkills),
                    JSON.stringify(rec.roadmap.skillsToLearn),
                    `${rec.fitnessTag.label} - ${rec.growthRate} growth with ${rec.totalOpenings}+ openings`,
                    JSON.stringify(rec.roadmap)
                ]
            );
        }

        return true;
    } catch (error) {
        console.error('Error saving recommendations:', error);
        throw error;
    }
}

module.exports = {
    generateRecommendations,
    saveRecommendations,
    getFitnessTag,
    parseSkills
};
