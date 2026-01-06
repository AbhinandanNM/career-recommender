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
    updateMentorStats: (statsData) => apiRequest('/api/mentor/update', { method: 'POST', body: JSON.stringify(statsData) }),
    createSession: (sessionData) => apiRequest('/api/mentor/session/create', { method: 'POST', body: JSON.stringify(sessionData) }),
    mentorReply: (messageData) => apiRequest('/api/mentor/message/reply', { method: 'POST', body: JSON.stringify(messageData) }),

    searchCandidates: (filters) => {
        const params = new URLSearchParams(filters);
        return apiRequest(`/api/placement/search?${params}`);
    },

    sendPlacementMessage: (messageData) => apiRequest('/api/placement/message/send', { method: 'POST', body: JSON.stringify(messageData) }),
    getMessages: (userId) => apiRequest(`/api/messages/${userId}`),
    sendMessage: (messageData) => apiRequest('/api/messages/send', { method: 'POST', body: JSON.stringify(messageData) })
};
