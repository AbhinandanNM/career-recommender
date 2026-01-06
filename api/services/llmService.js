/**
 * LLM Service - Layer 2 Reasoning Engine
 * 
 * Uses OpenAI to provide human-like career counseling, rich roadmaps,
 * and conflict resolution based on the constraints from Layer 1.
 */

const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'mock-key', // Fallback for dev without key, will fail gracefully if used
});

/**
 * Clean and format profile for Prompt
 */
function formatProfileForPrompt(profile) {
    return `
    Student Profile:
    - Degree: ${profile.degree} (Branch: ${profile.branch || 'N/A'})
    - CGPA: ${profile.cgpa}
    - Skills: ${Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills}
    - Interests: ${profile.interests || 'None stated'}
    - Projects: ${profile.projects || 'None stated'}
    - Internships: ${profile.internships || 'None stated'}
    `;
}

/**
 * Enrich recommendations with LLM reasoning
 * @param {Object} studentProfile - The full student profile
 * @param {Array} candidates - Array of recommendation objects from aiEngine (Layer 1)
 * @returns {Promise<Array>} - The enriched recommendations
 */
async function enrichRecommendations(studentProfile, candidates) {
    // If no API key is present or it's a mock value, return original candidates to avoid crashes
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.startsWith('mock')) {
        console.warn('⚠️ OpenAI API Key missing or invalid. Skipping LLM enrichment.');
        return candidates;
    }

    try {
        const profileContext = formatProfileForPrompt(studentProfile);

        // Prepare candidates summary for the prompt
        const candidatesContext = candidates.map((c, i) =>
            `Role ${i + 1}: ${c.roleName}
             - Description: ${c.description}
             - Missing Skills: ${c.roadmap.skillsToLearn.join(', ')}
             - Match Score: ${c.matchScore}`
        ).join('\n\n');

        const systemPrompt = `
        You are an expert AI Career Counselor at a top university.
        Your goal is to provide realistic, human-like, and personalized career advice.
        
        You have two inputs:
        1. A Student Interaction Profile (Education, Skills, Interests).
        2. A list of algorithmic Top Candidate Roles (pre-filtered by a constraint engine).

        YOUR TASK:
        For EACH provided Role, generating a JSON response with:
        - "reasoning": A 2-3 sentence explanation directly addressing the student. Explain WHY this fits them specifically (referencing their specific projects, interests, or degree). Be encouraging but realistic.
        - "timeline": An array of phases for a learning roadmap. Each phase has "phase" (name), "duration", and "actions" (array of strings).

        GUIDELINES:
        - Do NOT hallucinate skills the student has.
        - If the CGPA is low (< 7.0), gently suggest academic improvement in the roadmap.
        - Make the "reasoning" feel personal ("I see you built X, so Y is a great fit...").
        - Output MUST be valid JSON.
        `;

        const userPrompt = `
        ${profileContext}

        Thinking about these roles:
        ${candidatesContext}

        Provide the JSON enrichment for these ${candidates.length} roles.
        Structure:
        {
            "enrichments": [
                { "roleIndex": 0, "reasoning": "...", "timeline": [...] },
                ...
            ]
        }
        `;

        const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            model: "gpt-4-turbo-preview", // or gpt-4o, gpt-3.5-turbo if cost constrained
            response_format: { type: "json_object" },
            temperature: 0.7,
        });

        const result = JSON.parse(completion.choices[0].message.content);
        const enrichments = result.enrichments;

        // Merge LLM outputs back into candidates
        const enrichedCandidates = candidates.map((cand, index) => {
            const enrichment = enrichments.find(e => e.roleIndex === index);

            if (enrichment) {
                // Update reasoning
                if (enrichment.reasoning) {
                    cand.roadmap.reasoning = enrichment.reasoning + " (AI Insights ✨)";
                }

                // Update timeline if provided
                if (enrichment.timeline && Array.isArray(enrichment.timeline)) {
                    cand.roadmap.timeline = enrichment.timeline;
                }
            }
            return cand;
        });

        return enrichedCandidates;

    } catch (error) {
        console.error("❌ LLM Service Error:", error.message);
        // Fallback: Return original candidates if LLM fails
        return candidates;
    }
}

module.exports = {
    enrichRecommendations
};
