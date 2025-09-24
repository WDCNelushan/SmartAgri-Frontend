import axios from 'axios';

/**
 * Azure Backend API utility functions for Ticket Management
 * This handles all ticket-related operations including CRUD operations,
 * screenshot uploads, and communication with support team
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ====================== HELPER FUNCTIONS ======================

/**
 * Get authentication token from localStorage
 * @returns {string|null} - Authentication token
 */
const getAuthToken = () => {
    return localStorage.getItem('token');
};

/**
 * Create axios config with auth header
 * @returns {Object} - Axios config object
 */
const getAuthConfig = () => {
    const token = getAuthToken();
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };
};

/**
 * Create axios config for multipart form data with auth header
 * @returns {Object} - Axios config object for file uploads
 */
const getFileUploadConfig = () => {
    const token = getAuthToken();
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
        }
    };
};

// ====================== SCREENSHOT/ATTACHMENT UPLOAD OPERATIONS ======================

/**
 * Upload a single screenshot for tickets
 * @param {File} screenshotFile - Screenshot image file
 * @returns {Promise<Object>} - API response with uploaded screenshot data
 */
export async function uploadTicketScreenshot(screenshotFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!screenshotFile) {
            throw new Error("Screenshot file is required");
        }

        // Validate file type (images only)
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
        if (!allowedTypes.includes(screenshotFile.type)) {
            throw new Error("Invalid file type. Only image files are allowed for screenshots.");
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (screenshotFile.size > maxSize) {
            throw new Error("Screenshot file size exceeds 10MB limit.");
        }

        const formData = new FormData();
        formData.append('screenshot', screenshotFile);

        const response = await axios.post(
            `${API_BASE_URL}/api/aboutus/upload/screenshot`,
            formData,
            getFileUploadConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error uploading ticket screenshot:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to upload screenshot');
    }
}

/**
 * Upload multiple screenshots for tickets
 * @param {File[]} screenshotFiles - Array of screenshot files
 * @returns {Promise<Object>} - API response with uploaded screenshots data
 */
export async function uploadMultipleTicketScreenshots(screenshotFiles) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!screenshotFiles || screenshotFiles.length === 0) {
            throw new Error("At least one screenshot file is required");
        }

        // Validate each file
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
        const maxSize = 10 * 1024 * 1024; // 10MB per file
        const maxFiles = 10; // Maximum 10 files

        if (screenshotFiles.length > maxFiles) {
            throw new Error(`Maximum ${maxFiles} screenshots allowed at once.`);
        }

        for (let i = 0; i < screenshotFiles.length; i++) {
            const file = screenshotFiles[i];
            if (!allowedTypes.includes(file.type)) {
                throw new Error(`File ${file.name}: Invalid file type. Only image files are allowed.`);
            }
            if (file.size > maxSize) {
                throw new Error(`File ${file.name}: File size exceeds 10MB limit.`);
            }
        }

        const formData = new FormData();
        screenshotFiles.forEach(file => {
            formData.append('files', file);
        });

        const response = await axios.post(
            `${API_BASE_URL}/api/aboutus/upload/multiple`,
            formData,
            getFileUploadConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error uploading multiple ticket screenshots:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to upload screenshots');
    }
}

/**
 * Upload base64 screenshot (useful for canvas screenshots or pasted images)
 * @param {string} base64Data - Base64 image data
 * @param {string} fileName - Optional filename (defaults to screenshot.png)
 * @returns {Promise<Object>} - API response with uploaded screenshot data
 */
export async function uploadBase64TicketScreenshot(base64Data, fileName = 'screenshot.png') {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!base64Data) {
            throw new Error("Base64 screenshot data is required");
        }

        const response = await axios.post(
            `${API_BASE_URL}/api/aboutus/upload/base64-screenshot`,
            {
                base64Data,
                fileName
            },
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error uploading base64 ticket screenshot:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to upload base64 screenshot');
    }
}

/**
 * Upload ticket attachment (documents, files, etc.)
 * @param {File} attachmentFile - Attachment file
 * @returns {Promise<Object>} - API response with uploaded attachment data
 */
export async function uploadTicketAttachment(attachmentFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!attachmentFile) {
            throw new Error("Attachment file is required");
        }

        // Validate file type
        const allowedTypes = [
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
            'text/csv'
        ];

        if (!allowedTypes.includes(attachmentFile.type)) {
            throw new Error("Invalid file type. Allowed: Images, PDF, DOC, DOCX, XLS, XLSX, TXT, CSV");
        }

        // Validate file size (max 25MB)
        const maxSize = 25 * 1024 * 1024; // 25MB
        if (attachmentFile.size > maxSize) {
            throw new Error("Attachment file size exceeds 25MB limit.");
        }

        const formData = new FormData();
        formData.append('attachment', attachmentFile);

        const response = await axios.post(
            `${API_BASE_URL}/api/aboutus/upload/attachment`,
            formData,
            getFileUploadConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error uploading ticket attachment:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to upload attachment');
    }
}

// ====================== TICKET OPERATIONS ======================

/**
 * Create a new support ticket
 * @param {Object} ticketData - Ticket data object
 * @param {string[]} screenshots - Array of screenshot URLs (optional)
 * @returns {Promise<Object>} - API response with created ticket
 */
export async function createTicket(ticketData, screenshots = []) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const requestData = {
            ...ticketData,
            screenshots
        };

        const response = await axios.post(
            `${API_BASE_URL}/api/tickets`,
            requestData,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error creating ticket:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to create ticket');
    }
}

/**
 * Get all tickets for the current user
 * @returns {Promise<Object>} - API response with user's tickets
 */
export async function getUserTickets() {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/tickets/my`,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching user tickets:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch tickets');
    }
}

/**
 * Get all tickets (Admin only)
 * @returns {Promise<Object>} - API response with all tickets
 */
export async function getAllTickets() {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/tickets`,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching all tickets:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch tickets');
    }
}

/**
 * Get ticket by ID
 * @param {string} ticketId - Ticket ID
 * @returns {Promise<Object>} - API response with ticket details
 */
export async function getTicketById(ticketId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!ticketId) {
            throw new Error("Ticket ID is required");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/tickets/${ticketId}`,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching ticket:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch ticket');
    }
}

/**
 * Reply to a ticket
 * @param {string} ticketId - Ticket ID
 * @param {string} content - Reply content
 * @param {string[]} attachments - Array of attachment URLs (optional)
 * @returns {Promise<Object>} - API response with updated ticket
 */
export async function replyToTicket(ticketId, content, attachments = []) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!ticketId) {
            throw new Error("Ticket ID is required");
        }

        if (!content || content.trim().length === 0) {
            throw new Error("Reply content is required");
        }

        const requestData = {
            content: content.trim(),
            attachments
        };

        const response = await axios.post(
            `${API_BASE_URL}/api/tickets/${ticketId}/reply`,
            requestData,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error replying to ticket:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to reply to ticket');
    }
}

/**
 * Update ticket (Admin only)
 * @param {string} ticketId - Ticket ID
 * @param {Object} updateData - Update data object
 * @returns {Promise<Object>} - API response with updated ticket
 */
export async function updateTicket(ticketId, updateData) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!ticketId) {
            throw new Error("Ticket ID is required");
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/tickets/${ticketId}`,
            updateData,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error updating ticket:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to update ticket');
    }
}

/**
 * Delete ticket (Admin only)
 * @param {string} ticketId - Ticket ID
 * @returns {Promise<Object>} - API response
 */
export async function deleteTicket(ticketId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!ticketId) {
            throw new Error("Ticket ID is required");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/tickets/${ticketId}`,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error deleting ticket:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to delete ticket');
    }
}

// ====================== FILE MANAGEMENT OPERATIONS ======================

/**
 * Delete uploaded file from Azure storage
 * @param {string} fileName - File name to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteUploadedFile(fileName) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!fileName) {
            throw new Error("File name is required");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/aboutus/delete/${encodeURIComponent(fileName)}`,
            getAuthConfig()
        );

        return response.data;
    } catch (error) {
        console.error('Error deleting uploaded file:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to delete file');
    }
}

/**
 * List all uploaded files (with optional prefix filter)
 * @param {string} prefix - Optional prefix to filter files
 * @returns {Promise<Object>} - API response with file list
 */
export async function listUploadedFiles(prefix = '') {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const params = prefix ? { prefix } : {};

        const response = await axios.get(
            `${API_BASE_URL}/api/aboutus/list`,
            {
                ...getAuthConfig(),
                params
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error listing uploaded files:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to list files');
    }
}

// ====================== UTILITY FUNCTIONS ======================

/**
 * Convert file to base64 string
 * @param {File} file - File object
 * @returns {Promise<string>} - Base64 string
 */
export function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject(new Error('File is required'));
            return;
        }

        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}

/**
 * Extract filename from Azure blob URL
 * @param {string} url - Azure blob URL
 * @returns {string} - Extracted filename
 */
export function extractFilenameFromUrl(url) {
    try {
        if (!url) return '';
        
        const urlObj = new URL(url);
        const pathParts = urlObj.pathname.split('/');
        return pathParts[pathParts.length - 1];
    } catch (error) {
        console.error('Error extracting filename from URL:', error);
        return '';
    }
}

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Validate image file before upload
 * @param {File} file - File to validate
 * @param {number} maxSize - Maximum file size in bytes (optional)
 * @returns {Object} - Validation result
 */
export function validateImageFile(file, maxSize = 10 * 1024 * 1024) {
    const result = {
        isValid: true,
        errors: []
    };

    if (!file) {
        result.isValid = false;
        result.errors.push('File is required');
        return result;
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
    if (!allowedTypes.includes(file.type)) {
        result.isValid = false;
        result.errors.push('Invalid file type. Only image files are allowed.');
    }

    // Check file size
    if (file.size > maxSize) {
        result.isValid = false;
        result.errors.push(`File size exceeds ${formatFileSize(maxSize)} limit.`);
    }

    return result;
}

/**
 * Test connection to aboutus API endpoints
 * @returns {Promise<Object>} - API response
 */
export async function testApiConnection() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/aboutus/test`);
        return response.data;
    } catch (error) {
        console.error('Error testing API connection:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to test API connection');
    }
}

// ====================== EXPORTS ======================

export default {
    // Screenshot/Attachment uploads
    uploadTicketScreenshot,
    uploadMultipleTicketScreenshots,
    uploadBase64TicketScreenshot,
    uploadTicketAttachment,

    // Ticket operations
    createTicket,
    getUserTickets,
    getAllTickets,
    getTicketById,
    replyToTicket,
    updateTicket,
    deleteTicket,

    // File management
    deleteUploadedFile,
    listUploadedFiles,

    // Utilities
    fileToBase64,
    extractFilenameFromUrl,
    formatFileSize,
    validateImageFile,
    testApiConnection
};