/**
 * Farmer Management API utility functions
 * Handles farmer-specific operations for Agri Officers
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

// ====================== FARMER MANAGEMENT (Agri Officer) ======================

/**
 * Get pending farmers (Agri Officer only)
 * @returns {Promise<Array>} - List of pending farmers
 */
export async function getPendingFarmers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/pending-farmers`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch pending farmers');
        }

        return data;
    } catch (error) {
        console.error('Get pending farmers error:', error);
        throw error;
    }
}

/**
 * Update farmer status (Agri Officer only)
 * @param {string} farmerId - Farmer ID
 * @param {string} status - New status ('approved', 'rejected')
 * @param {string} rejectionReason - Reason for rejection (optional)
 * @returns {Promise<Object>} - API response
 */
export async function updateFarmerStatus(farmerId, status, rejectionReason = '') {
    try {
        const requestBody = { status };
        if (status === 'rejected' && rejectionReason) {
            requestBody.rejectionReason = rejectionReason;
        }

        const response = await fetch(`${API_BASE_URL}/api/users/${farmerId}/status`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to update farmer status');
        }

        return data;
    } catch (error) {
        console.error('Update farmer status error:', error);
        throw error;
    }
}