/**
 * API Utility - Handles all backend communication
 * Base URL: http://localhost:5000
 */

const API_BASE_URL = 'http://localhost:5000';

/**
 * Make authenticated API request
 */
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

/**
 * API Methods
 */
const API = {
    // Authentication
    register: (userData) => apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    }),

    login: (credentials) => apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    }),

    // Student
    saveStudentProfile: (profileData) => apiRequest('/api/student/profile', {
        method: 'POST',
        body: JSON.stringify(profileData)
    }),

    getStudentProfile: (userId) => apiRequest(`/api/student/profile/${userId}`),

    requestRecommendation: () => apiRequest('/api/student/request-recommendation', {
        method: 'POST'
    }),

    // AI Recommendations
    getAIRecommendations: (studentId = null) => apiRequest('/api/ai/recommend', {
        method: 'POST',
        body: JSON.stringify(studentId ? { studentId } : {})
    }),

    // Mentor
    saveMentorProfile: (profileData) => apiRequest('/api/mentor/profile', {
        method: 'POST',
        body: JSON.stringify(profileData)
    }),

    updateMentorStats: (statsData) => apiRequest('/api/mentor/update', {
        method: 'POST',
        body: JSON.stringify(statsData)
    }),

    createSession: (sessionData) => apiRequest('/api/mentor/session/create', {
        method: 'POST',
        body: JSON.stringify(sessionData)
    }),

    mentorReply: (messageData) => apiRequest('/api/mentor/message/reply', {
        method: 'POST',
        body: JSON.stringify(messageData)
    }),

    // Placement Officer
    searchCandidates: (filters) => {
        const params = new URLSearchParams(filters);
        return apiRequest(`/api/placement/search?${params}`);
    },

    sendPlacementMessage: (messageData) => apiRequest('/api/placement/message/send', {
        method: 'POST',
        body: JSON.stringify(messageData)
    }),

    // Messages
    getMessages: (userId) => apiRequest(`/api/messages/${userId}`),

    sendMessage: (messageData) => apiRequest('/api/messages/send', {
        method: 'POST',
        body: JSON.stringify(messageData)
    })
};

/**
 * Show loading indicator
 */
function showLoading(message = 'Loading...') {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.display = 'flex';
        const loaderText = loader.querySelector('.loader-text');
        if (loaderText) loaderText.textContent = message;
    }
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
}

/**
 * Show success message
 */
function showSuccess(message) {
    alert(message); // Simple alert, can be replaced with better UI
}

/**
 * Show error message
 */
function showError(message) {
    alert('Error: ' + message);
}
