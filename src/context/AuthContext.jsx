// context/AuthContext.js

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check auth status on mount
  useEffect(() => {
    checkAuthStatus();
    
    // Listen for storage changes (useful for multi-tab scenarios)
    const handleStorageChange = (e) => {
      if (e.key === 'token' || e.key === 'user') {
        if (!e.newValue) {
          // Token or user data was removed in another tab
          setUser(null);
          setIsAuthenticated(false);
        } else if (e.key === 'user' && e.newValue) {
          // User data was updated in another tab
          try {
            const newUser = JSON.parse(e.newValue);
            setUser(newUser);
            setIsAuthenticated(true);
          } catch (error) {
            console.error('Error parsing user data from storage:', error);
          }
        }
      }
    };

    // Listen for online/offline events to handle connectivity issues
    const handleOnline = () => {
      // Re-validate authentication when coming back online
      if (isAuthenticated) {
        checkAuthStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('online', handleOnline);
    };
  }, [isAuthenticated]);

  // Helper function to check if token is expired
  const isTokenExpired = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error parsing token:', error);
      return true;
    }
  };

  // Validate token with backend
  const validateTokenWithBackend = async (token) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/users/validate-token`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.success;
      }
      return false;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  };

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        // Check if token is expired (client-side check)
        if (isTokenExpired(token)) {
          console.log('Token expired, clearing auth data');
          clearAuthData();
          setLoading(false);
          return;
        }

        // Validate token with backend (optional, can be enabled for extra security)
        // const isValid = await validateTokenWithBackend(token);
        // if (!isValid) {
        //   console.log('Token invalid on server, clearing auth data');
        //   clearAuthData();
        //   setLoading(false);
        //   return;
        // }

        try {
          const parsedUser = JSON.parse(userData);
          
          // Validate essential fields
          if (!parsedUser.id || !parsedUser.email || !parsedUser.role) {
            console.warn('Invalid user structure:', parsedUser);
            clearAuthData();
            setLoading(false);
            return;
          }

          console.log("Restored user role:", parsedUser.role);
          setUser(parsedUser);
          setIsAuthenticated(true);
        } catch (parseError) {
          console.error('Failed to parse user data', parseError);
          clearAuthData();
        }
      } else {
        // Check if user data might be stored in a different format
        // This is for backward compatibility if the system was storing data differently
        const altUserData = localStorage.getItem('userData');
        if (token && altUserData) {
          if (isTokenExpired(token)) {
            console.log('Alt token expired, clearing auth data');
            clearAuthData();
            setLoading(false);
            return;
          }

          try {
            const parsedUser = JSON.parse(altUserData);
            setUser(parsedUser);
            setIsAuthenticated(true);
          } catch (parseError) {
            console.error('Failed to parse alt user data', parseError);
            clearAuthData();
          }
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userData');
    localStorage.removeItem('tokenExpiry');
    setUser(null);
    setIsAuthenticated(false);
  };

  const login = (userData, token) => {
    try {
      if (!userData || !token) {
        throw new Error('User data and token are required');
      }

      if (!userData.id || !userData.email || !userData.role) {
        console.error('Incomplete user data:', userData);
        throw new Error('Missing required user fields (id, email, role)');
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));

      // Store token expiration time for easy access
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        localStorage.setItem('tokenExpiry', payload.exp.toString());
      } catch (error) {
        console.error('Error parsing token expiry:', error);
      }
      
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed:', error);
      clearAuthData(); // Clean up partial state
      throw error;
    }
  };

  const logout = (redirect = true) => {
    try {
      clearAuthData();
      
      // Only redirect if requested (useful for automatic logouts)
      if (redirect) {
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      window.location.href = '/';
    }
  };

  // Auto-refresh token when it's about to expire
  const refreshToken = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return false;

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/users/refresh-token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.token) {
          localStorage.setItem('token', data.token);
          
          // Update token expiry
          try {
            const payload = JSON.parse(atob(data.token.split('.')[1]));
            localStorage.setItem('tokenExpiry', payload.exp.toString());
          } catch (error) {
            console.error('Error parsing new token expiry:', error);
          }
          
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  };

  // Check if token needs refresh (15 minutes before expiry)
  const shouldRefreshToken = () => {
    const tokenExpiry = localStorage.getItem('tokenExpiry');
    if (!tokenExpiry) return false;
    
    const expiryTime = parseInt(tokenExpiry);
    const currentTime = Date.now() / 1000;
    const fifteenMinutes = 15 * 60; // 15 minutes in seconds
    
    return (expiryTime - currentTime) < fifteenMinutes;
  };

  // Set up automatic token refresh
  useEffect(() => {
    if (!isAuthenticated) return;

    const checkAndRefreshToken = async () => {
      if (shouldRefreshToken()) {
        console.log('Token needs refresh, attempting to refresh...');
        const refreshed = await refreshToken();
        if (!refreshed) {
          console.log('Token refresh failed, logging out user');
          logout(false); // Don't redirect automatically
        }
      }
    };

    // Check every 5 minutes
    const interval = setInterval(checkAndRefreshToken, 5 * 60 * 1000);
    
    // Initial check
    checkAndRefreshToken();

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    checkAuthStatus,
    refreshToken
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading ? children : (
        <div className="min-h-screen bg-green-50 flex items-center justify-center">
          <p className="text-teal-700 font-medium">Loading authentication...</p>
        </div>
      )}
    </AuthContext.Provider>
  );
};