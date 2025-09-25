import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserProfilePictureUrl } from '../utils/azureBackendForUsersApi';
import apiClient from '../utils/axiosConfig';

const ProfilePicture = ({ userData, size = 'w-8 h-8' }) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    const [fullUserData, setFullUserData] = useState(null);
    const [fetchingUser, setFetchingUser] = useState(false);
    const { user } = useAuth(); // Get user from auth context
    
    // Use fullUserData if available, otherwise userData, otherwise auth user
    const userToUse = fullUserData || userData || user;
    const profilePicUrl = getUserProfilePictureUrl(userToUse);
    
    // Fetch complete user profile if auth context doesn't have profilePic
    useEffect(() => {
        const fetchCompleteUser = async () => {
            const currentUser = userData || user;
            
            // Only fetch if we have a user ID but no profile pic data and not already fetching
            if (currentUser?.id && !currentUser?.profilePic && !fullUserData && !fetchingUser) {
                setFetchingUser(true);
                try {
                    console.log('🔄 Fetching complete user profile for profile picture...');
                    const response = await apiClient.get(`/api/users/${currentUser.id}`);
                    
                    if (response.data.success && response.data.user) {
                        console.log('✅ Complete user profile fetched:', response.data.user);
                        setFullUserData(response.data.user);
                    }
                } catch (error) {
                    console.log('❌ Failed to fetch complete user profile:', error);
                } finally {
                    setFetchingUser(false);
                }
            }
        };
        
        fetchCompleteUser();
    }, [user, userData, fullUserData, fetchingUser]);
    
    console.log('🖼️ Profile Picture Component Debug:', {
      userName: userToUse?.name,
      userEmail: userToUse?.email,
      userId: userToUse?.id,
      profilePic: userToUse?.profilePic,
      profilePicUrl: profilePicUrl,
      imageError: imageError,
      imageLoading: imageLoading,
      userDataSource: fullUserData ? 'fetched' : (userData ? 'props' : 'auth'),
      hasProfilePicInAuthUser: !!(userData || user)?.profilePic,
      hasCompleteUserData: !!fullUserData,
      fetchingUser: fetchingUser,
      willAttemptToLoadImage: !!profilePicUrl
    });
    
    // Special log to understand the profile picture situation
    if (profilePicUrl && profilePicUrl !== '/images/default-profile.png') {
        console.log('🚀 SHOULD show profile image. URL:', profilePicUrl);
    } else {
        console.log('👤 Will show initials. Auth user has profilePic:', !!(userData || user)?.profilePic);
        console.log('    Complete user data available:', !!fullUserData);
        console.log('    Currently fetching:', fetchingUser);
    }
    
    const handleImageLoad = () => {
        console.log('✅ Profile image loaded successfully:', profilePicUrl);
        setImageLoading(false);
        setImageError(false);
    };
    
    const handleImageError = (e) => {
        console.log('❌ Profile image failed to load:', profilePicUrl);
        console.log('Error details:', e);
        setImageLoading(false);
        setImageError(true);
    };
    
    // Always try to load the image first, only show fallback if it fails or no URL
    return (
        <div className={`${size} rounded-full overflow-hidden bg-green-600 flex items-center justify-center relative`}>
            {profilePicUrl ? (
                <>
                    <img 
                        src={profilePicUrl}
                        alt={userToUse?.name || 'User'} 
                        className="w-full h-full object-cover absolute inset-0 z-10"
                        onLoad={handleImageLoad}
                        onError={handleImageError}
                        style={{ display: imageError ? 'none' : 'block' }}
                    />
                    {/* Fallback shows when image fails to load */}
                    <div 
                        className="w-full h-full flex items-center justify-center text-white font-bold text-sm"
                        style={{ display: imageError || imageLoading ? 'flex' : 'none' }}
                    >
                        {userToUse?.name ? userToUse.name.charAt(0).toUpperCase() : '👤'}
                    </div>
                </>
            ) : (
                <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">
                    {userToUse?.name ? userToUse.name.charAt(0).toUpperCase() : '👤'}
                </div>
            )}
        </div>
    );
};

export default ProfilePicture;