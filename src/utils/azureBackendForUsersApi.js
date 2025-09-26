/**
 * Main User API utility functions
 * This file imports and re-exports functions from specialized API modules
 * for better organization and maintainability
 */

// Import authentication functions
export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    getAuthToken,
    isAuthenticated,
    forgotPassword,
    resetPassword
} from './authApi.js';

// Import user management functions
export {
    getUserById,
    getAllUsers,
    updateUserProfile,
    verifyEmail,
    deleteUser,
    getFarmers,
    getDrivers,
    getAvailableDrivers
} from './userManagementApi.js';

// Import farmer management functions
export {
    getPendingFarmers,
    updateFarmerStatus
} from './farmerManagementApi.js';

// Import admin functions
export {
    blockUser,
    unblockUser,
    getInactiveUsers,
    deactivateInactiveUsers
} from './adminApi.js';

// Legacy helper function for profile picture URL
export function getUserProfilePictureUrl(user) {
    console.log('getUserProfilePictureUrl called with user:', user);
    
    // Check different possible properties for profile picture
    const profilePic = user?.profilePic || user?.profilePicture || user?.profile_pic || user?.avatar;
    
    console.log('Found profile picture value:', profilePic);
    
    if (profilePic) {
        // If it's already a full URL (starts with http), return as is
        if (profilePic.startsWith('http')) {
            console.log('Returning full URL:', profilePic);
            return profilePic;
        }
        
        // If it starts with a slash, it's already a path from root
        if (profilePic.startsWith('/')) {
            console.log('Returning root path:', profilePic);
            return profilePic;
        }
        
        // If it's a relative path, prepend the API base URL or assets path
        const baseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const fullUrl = `${baseUrl}/uploads/${profilePic}`;
        console.log('Returning constructed URL:', fullUrl);
        return fullUrl;
    }
    
    // Fallback to default profile picture
    console.log('No profile picture found, using default');
    return '/images/default-profile.png';
}

// Utility function to get user initials for avatar fallback
export function getUserInitials(user) {
    if (!user?.name) return 'U';
    
    const names = user.name.trim().split(' ');
    if (names.length === 1) {
        return names[0].charAt(0).toUpperCase();
    }
    

    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
}

