import axios from 'axios';

/**
 * Azure Backend API utility functions for Video Content Management
 * This handles all video-related operations including CRUD operations,
 * category filtering, search functionality, and view tracking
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

// ====================== VIDEO OPERATIONS ======================

/**
 * Create a new video (Agri Officer only)
 * @param {Object} videoData - Video data object
 * @param {File} videoFile - Video file (required)
 * @param {File} thumbnailFile - Thumbnail image file (required)
 * @returns {Promise<Object>} - API response with created video
 */
export async function createVideo(videoData, videoFile, thumbnailFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!videoFile) {
            throw new Error("Video file is required");
        }

        if (!thumbnailFile) {
            throw new Error("Thumbnail image is required");
        }

        const formData = new FormData();
        
        // Append video data
        Object.keys(videoData).forEach(key => {
            if (videoData[key] !== null && videoData[key] !== undefined) {
                if (Array.isArray(videoData[key])) {
                    // Handle tags array
                    videoData[key].forEach(item => {
                        formData.append(`${key}[]`, item);
                    });
                } else {
                    formData.append(key, videoData[key]);
                }
            }
        });

        // Append video and thumbnail files
        formData.append('video', videoFile);
        formData.append('thumbnail', thumbnailFile);

        const response = await axios.post(
            `${API_BASE_URL}/api/videos`,
            formData,
            getFileUploadConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Video created successfully'
        };
    } catch (error) {
        console.error('Error creating video:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to create video'
        };
    }
}

/**
 * Get all videos
 * @returns {Promise<Object>} - API response with videos list
 */
export async function getAllVideos() {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/videos`,
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data.list || [],
            message: 'Videos fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching videos:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch videos'
        };
    }
}

/**
 * Get video by ID
 * @param {string} videoId - Video ID
 * @returns {Promise<Object>} - API response with video data
 */
export async function getVideoById(videoId) {
    try {
        if (!videoId) {
            throw new Error("Video ID is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/videos/${videoId}`);

        return {
            success: true,
            data: response.data,
            message: 'Video fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching video:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch video'
        };
    }
}

/**
 * Get videos by category
 * @param {string} category - Video category
 * @returns {Promise<Object>} - API response with filtered videos
 */
export async function getVideosByCategory(category) {
    try {
        if (!category || category.trim() === '') {
            throw new Error("Category is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/videos/category/${encodeURIComponent(category)}`);

        return {
            success: true,
            data: response.data.list || [],
            category: category,
            message: 'Videos fetched successfully by category'
        };
    } catch (error) {
        console.error('Error fetching videos by category:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch videos by category'
        };
    }
}

/**
 * Get video categories
 * @returns {Promise<Object>} - API response with available categories
 */
export async function getVideoCategories() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/videos/category`);

        return {
            success: true,
            data: response.data || [],
            message: 'Video categories fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching video categories:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch video categories'
        };
    }
}

/**
 * Search videos by name/term
 * @param {string} searchTerm - Search term
 * @returns {Promise<Object>} - API response with search results
 */
export async function searchVideos(searchTerm) {
    try {
        if (!searchTerm || searchTerm.trim() === '') {
            throw new Error("Search term is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/videos/search/${encodeURIComponent(searchTerm)}`);

        return {
            success: true,
            data: response.data.list || [],
            searchTerm: searchTerm,
            message: 'Video search completed successfully'
        };
    } catch (error) {
        console.error('Error searching videos:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to search videos'
        };
    }
}

/**
 * Update an existing video (Agri Officer only)
 * @param {string} videoId - Video ID
 * @param {Object} videoData - Updated video data
 * @param {File} videoFile - New video file (optional)
 * @param {File} thumbnailFile - New thumbnail file (optional)
 * @returns {Promise<Object>} - API response with updated video
 */
export async function updateVideo(videoId, videoData, videoFile, thumbnailFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!videoId) {
            throw new Error("Video ID is required");
        }

        const formData = new FormData();
        
        // Append video data
        Object.keys(videoData).forEach(key => {
            if (videoData[key] !== null && videoData[key] !== undefined) {
                if (Array.isArray(videoData[key])) {
                    // Handle tags array
                    videoData[key].forEach(item => {
                        formData.append(`${key}[]`, item);
                    });
                } else {
                    formData.append(key, videoData[key]);
                }
            }
        });

        // Append new files if provided
        if (videoFile) {
            formData.append('video', videoFile);
        }
        
        if (thumbnailFile) {
            formData.append('thumbnail', thumbnailFile);
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/videos/${videoId}`,
            formData,
            getFileUploadConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Video updated successfully'
        };
    } catch (error) {
        console.error('Error updating video:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to update video'
        };
    }
}

/**
 * Delete a video (Admin or Agri Officer only)
 * @param {string} videoId - Video ID
 * @returns {Promise<Object>} - API response
 */
export async function deleteVideo(videoId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!videoId) {
            throw new Error("Video ID is required");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/videos/${videoId}`,
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Video deleted successfully'
        };
    } catch (error) {
        console.error('Error deleting video:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to delete video'
        };
    }
}

/**
 * Increment video view count
 * @param {string} videoId - Video ID
 * @returns {Promise<Object>} - API response with updated video
 */
export async function incrementVideoViews(videoId) {
    try {
        if (!videoId) {
            throw new Error("Video ID is required");
        }

        const response = await axios.patch(`${API_BASE_URL}/api/videos/${videoId}/views`);

        return {
            success: true,
            data: response.data,
            message: 'Video view count updated'
        };
    } catch (error) {
        console.error('Error incrementing video views:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to update view count'
        };
    }
}

// ====================== VIDEO CATEGORIES ======================

/**
 * Get predefined video categories
 * @returns {Array} - Array of video categories
 */
export function getPredefinedVideoCategories() {
    return [
        { value: 'crop cultivation', label: 'Crop Cultivation' },
        { value: 'soil & water management', label: 'Soil & Water Management' },
        { value: 'pest & disease control', label: 'Pest & Disease Control' },
        { value: 'modern farming technologies', label: 'Modern Farming Technologies' },
        { value: 'sustainable agriculture', label: 'Sustainable Agriculture' }
    ];
}

/**
 * Get category label by value
 * @param {string} categoryValue - Category value
 * @returns {string} - Category label
 */
export function getVideoCategoryLabel(categoryValue) {
    const categories = getPredefinedVideoCategories();
    const category = categories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
}

// ====================== VALIDATION HELPERS ======================

/**
 * Validate video data before submission
 * @param {Object} videoData - Video data to validate
 * @returns {Object} - Validation result
 */
export function validateVideoData(videoData) {
    const errors = [];

    if (!videoData.title || videoData.title.trim() === '') {
        errors.push('Title is required');
    } else if (videoData.title.length > 150) {
        errors.push('Title must be less than 150 characters');
    }

    if (!videoData.description || videoData.description.trim() === '') {
        errors.push('Description is required');
    } else if (videoData.description.length > 300) {
        errors.push('Description must be less than 300 characters');
    }

    if (!videoData.category || videoData.category.trim() === '') {
        errors.push('Category is required');
    } else {
        const validCategories = getPredefinedVideoCategories().map(cat => cat.value);
        if (!validCategories.includes(videoData.category)) {
            errors.push('Invalid category selected');
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate video file
 * @param {File} file - Video file to validate
 * @param {boolean} isRequired - Whether video is required
 * @returns {Object} - Validation result
 */
export function validateVideoFile(file, isRequired = true) {
    const errors = [];
    const allowedTypes = [
        'video/mp4',
        'video/quicktime',
        'video/x-msvideo',
        'video/x-matroska',
        'video/webm',
        'video/x-flv',
        'video/x-ms-wmv'
    ];
    const maxSize = 500 * 1024 * 1024; // 500MB

    if (!file && isRequired) {
        errors.push('Video file is required');
        return { isValid: false, errors };
    }

    if (!file && !isRequired) {
        return { isValid: true, errors: [] };
    }

    if (!allowedTypes.includes(file.type)) {
        errors.push('Invalid file type. Only MP4, MOV, AVI, MKV, WebM, FLV, and WMV videos are allowed.');
    }

    if (file.size > maxSize) {
        errors.push('Video file size must be less than 500MB');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate thumbnail image file
 * @param {File} file - Thumbnail file to validate
 * @param {boolean} isRequired - Whether thumbnail is required
 * @returns {Object} - Validation result
 */
export function validateThumbnailFile(file, isRequired = true) {
    const errors = [];
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!file && isRequired) {
        errors.push('Thumbnail image is required');
        return { isValid: false, errors };
    }

    if (!file && !isRequired) {
        return { isValid: true, errors: [] };
    }

    if (!allowedTypes.includes(file.type)) {
        errors.push('Invalid thumbnail type. Only JPEG, PNG, GIF, and WebP images are allowed.');
    }

    if (file.size > maxSize) {
        errors.push('Thumbnail file size must be less than 5MB');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Format video duration from seconds to readable format
 * @param {number} durationInSeconds - Duration in seconds
 * @returns {string} - Formatted duration (e.g., "5:30", "1:25:45")
 */
export function formatVideoDuration(durationInSeconds) {
    if (!durationInSeconds || durationInSeconds <= 0) return '0:00';
    
    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);
    const seconds = Math.floor(durationInSeconds % 60);
    
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format video file size
 * @param {number} sizeInBytes - Size in bytes
 * @returns {string} - Formatted size (e.g., "15.2 MB", "1.5 GB")
 */
export function formatVideoFileSize(sizeInBytes) {
    if (!sizeInBytes || sizeInBytes <= 0) return '0 B';
    
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = sizeInBytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
}

/**
 * Format video data for display
 * @param {Object} video - Raw video data from API
 * @returns {Object} - Formatted video data
 */
export function formatVideoForDisplay(video) {
    return {
        ...video,
        publish_date: new Date(video.publish_date).toLocaleDateString(),
        formattedViewCount: video.view_count?.toLocaleString() || '0',
        formattedDuration: formatVideoDuration(video.video_duration),
        formattedSize: formatVideoFileSize(video.video_size),
        categoryLabel: getVideoCategoryLabel(video.category),
        hasThumbnail: !!video.thumbnail_image,
        hasVideo: !!video.video_url,
        tags: Array.isArray(video.tags) ? video.tags : []
    };
}

/**
 * Prepare video data for form
 * @param {Object} video - Video data from API
 * @returns {Object} - Formatted video data for form
 */
export function prepareVideoForForm(video) {
    return {
        title: video.title || '',
        description: video.description || '',
        category: video.category || '',
        video_duration: video.video_duration || '',
        tags: Array.isArray(video.tags) ? video.tags.join(', ') : '',
        status: video.status || 'active'
    };
}

export default {
    createVideo,
    getAllVideos,
    getVideoById,
    getVideosByCategory,
    getVideoCategories,
    searchVideos,
    updateVideo,
    deleteVideo,
    incrementVideoViews,
    getPredefinedVideoCategories,
    getVideoCategoryLabel,
    validateVideoData,
    validateVideoFile,
    validateThumbnailFile,
    formatVideoDuration,
    formatVideoFileSize,
    formatVideoForDisplay,
    prepareVideoForForm
};