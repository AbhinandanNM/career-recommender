const API_BASE_URL = 'http://localhost:5000';

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        ...options
    };

    if (options.body instanceof FormData) {
        delete config.headers['Content-Type'];
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

export const API = {
    register: (userData) => apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    login: (credentials) => apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    deleteAccount: () => apiRequest('/api/auth/account', { method: 'DELETE' }),
    updateAvatar: (data) => apiRequest('/api/auth/avatar', { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
    saveStudentProfile: (profileData) => apiRequest('/api/student/profile', { method: 'POST', body: JSON.stringify(profileData) }),
    getStudentProfile: (userId) => apiRequest(`/api/student/profile/${userId}`),
    requestRecommendation: () => apiRequest('/api/student/request-recommendation', { method: 'POST' }),

    // Updated to support force refresh and studentId
    getAIRecommendations: (force = false, studentId = null) => {
        const body = {};
        if (force) body.force = true;
        if (studentId) body.studentId = studentId;

        return apiRequest('/api/ai/recommend', {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    saveMentorProfile: (profileData) => apiRequest('/api/mentor/profile', { method: 'POST', body: JSON.stringify(profileData) }),
    getMentorProfile: (userId) => apiRequest(`/api/mentor/${userId}`),
    updateMentorStats: (statsData) => apiRequest('/api/mentor/update', { method: 'POST', body: JSON.stringify(statsData) }),
    createSession: (sessionData) => apiRequest('/api/mentor/session/create', { method: 'POST', body: JSON.stringify(sessionData) }),
    mentorReply: (messageData) => apiRequest('/api/mentor/message/reply', { method: 'POST', body: JSON.stringify(messageData) }),

    searchCandidates: (filters) => {
        const params = new URLSearchParams(filters);
        return apiRequest(`/api/placement/search?${params}`);
    },

    sendPlacementMessage: (messageData) => apiRequest('/api/placement/message/send', { method: 'POST', body: JSON.stringify(messageData) }),
    getMessages: (userId) => apiRequest(`/api/messages/${userId}`),
    sendMessage: (messageData) => apiRequest('/api/messages/send', { method: 'POST', body: JSON.stringify(messageData) }),

    // Achievements
    createAchievement: (data) => {
        const isFormData = data instanceof FormData;
        return apiRequest('/api/achievements', {
            method: 'POST',
            body: isFormData ? data : JSON.stringify(data)
        });
    },
    getAchievementFeed: (params) => {
        const query = new URLSearchParams(params).toString();
        return apiRequest(`/api/achievements/feed?${query}`);
    },
    getStudentAchievements: (userId) => apiRequest(`/api/achievements/student/${userId}`),
    deleteAchievement: (postId) => apiRequest(`/api/achievements/${postId}`, { method: 'DELETE' }),
    reactToAchievement: (postId, type) => apiRequest(`/api/achievements/${postId}/react`, { method: 'POST', body: JSON.stringify({ type }) }),
    addComment: (postId, text) => apiRequest(`/api/achievements/${postId}/comment`, { method: 'POST', body: JSON.stringify({ text }) }),
    getComments: (postId) => apiRequest(`/api/achievements/${postId}/comments`),
    confirmMentorCredit: (postId) => apiRequest(`/api/achievements/${postId}/confirm-mentor`, { method: 'POST' }),

    // Mentor Discovery
    getMentors: () => apiRequest('/api/mentor/discover'),
    getMentorDetails: (mentorId) => apiRequest(`/api/mentor/${mentorId}`),

    // Sessions
    getSessions: () => apiRequest('/api/mentor/sessions'),

    // Mentorship & Organizations
    createOrganization: (data) => apiRequest('/api/mentorship/organizations', { method: 'POST', body: JSON.stringify(data) }),
    getOrganizations: () => apiRequest('/api/mentorship/organizations'),
    joinOrganization: (orgId) => apiRequest(`/api/mentorship/organizations/${orgId}/join`, { method: 'POST' }),
    verifyStudent: (studentId, status) => apiRequest('/api/mentorship/verify', { method: 'POST', body: JSON.stringify({ studentId, status }) }),
    getMentoredStudents: () => apiRequest('/api/mentorship/students')
};
