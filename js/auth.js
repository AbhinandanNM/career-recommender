/**
 * Authentication Helper
 * Manages user sessions, tokens, and protected routes
 */

/**
 * Check if user is logged in
 */
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

/**
 * Get current user
 */
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

/**
 * Save authentication data
 */
function saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

/**
 * Clear authentication data
 */
function clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

/**
 * Logout user
 */
function logout() {
    clearAuth();
    window.location.href = 'login.html';
}

/**
 * Redirect to login if not authenticated
 */
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

/**
 * Redirect to dashboard if already authenticated
 */
function redirectIfAuthenticated() {
    if (isLoggedIn()) {
        window.location.href = 'dashboard.html';
    }
}

/**
 * Check if user has specific role
 */
function hasRole(role) {
    const user = getCurrentUser();
    return user && user.role === role;
}

/**
 * Require specific role
 */
function requireRole(role) {
    if (!requireAuth()) return false;

    if (!hasRole(role)) {
        alert('Access denied. You do not have permission to view this page.');
        window.location.href = 'dashboard.html';
        return false;
    }

    return true;
}

/**
 * Get dashboard URL based on role
 */
function getDashboardUrl() {
    const user = getCurrentUser();
    if (!user) return 'login.html';

    switch (user.role) {
        case 'student':
            return 'dashboard.html';
        case 'mentor':
            return 'mentor-profile.html';
        case 'placement_officer':
            return 'placement-search.html';
        default:
            return 'dashboard.html';
    }
}
