/**
 * Admin API utility functions
 * Handles admin-only operations for user administration
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

/**
 * Get authentication token
 * @returns {string|null} - Auth token or null if not found
 */
function getAuthToken() {
    return localStorage.getItem('token');
}

/**
 * Get common headers with authentication
 * @returns {Object} - Headers object
 */
function getAuthHeaders() {
    const token = getAuthToken();
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

// ====================== USER ADMINISTRATION (Admin) ======================

/**
 * Block user (Admin only)
 * @param {string} userId - User ID to block
 * @param {string} reason - Reason for blocking (optional)
 * @returns {Promise<Object>} - API response
 */
export async function blockUser(userId, reason = '') {
    try {
        const requestBody = reason ? { reason } : {};
        
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}/block`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to block user');
        }

        return data;
    } catch (error) {
        console.error('Block user error:', error);
        throw error;
    }
}

/**
 * Unblock user (Admin only)
 * @param {string} userId - User ID to unblock
 * @returns {Promise<Object>} - API response
 */
export async function unblockUser(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}/unblock`, {
            method: 'PATCH',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to unblock user');
        }

        return data;
    } catch (error) {
        console.error('Unblock user error:', error);
        throw error;
    }
}

/**
 * Get inactive users (users who haven't logged in for 2+ years)
 * @returns {Promise<Array>} - List of inactive users
 */
export async function getInactiveUsers() {
    try {
        // Calculate date 2 years ago
        const twoYearsAgo = new Date();
        twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

        const response = await fetch(`${API_BASE_URL}/api/users`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch users');
        }

        // Filter users who haven't logged in for 2+ years
        const inactiveUsers = data.users?.filter(user => {
            if (!user.lastLogin) return true; // Never logged in
            const lastLoginDate = new Date(user.lastLogin);
            return lastLoginDate < twoYearsAgo;
        }) || [];

        return { users: inactiveUsers };
    } catch (error) {
        console.error('Get inactive users error:', error);
        throw error;
    }
}

/**
 * Deactivate inactive user accounts (Admin only)
 * @param {Array} userIds - Array of user IDs to deactivate
 * @returns {Promise<Object>} - API response
 */
export async function deactivateInactiveUsers(userIds) {
    try {
        const promises = userIds.map(userId => blockUser(userId, 'Account inactive for more than 2 years'));
        const results = await Promise.allSettled(promises);
        
        const successful = results.filter(result => result.status === 'fulfilled').length;
        const failed = results.filter(result => result.status === 'rejected').length;
        
        return {
            success: true,
            message: `Successfully deactivated ${successful} accounts. ${failed} failed.`,
            successful,
            failed
        };
    } catch (error) {
        console.error('Deactivate inactive users error:', error);
        throw error;
    }
}