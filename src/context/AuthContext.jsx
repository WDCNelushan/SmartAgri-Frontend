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
    restoreSession();
  }, []);

  const restoreSession = () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');

      if (!token) {
        console.log("No token found");
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      if (!userData) {
        console.warn("No user data found in localStorage");
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      let parsedUser;

      try {
        parsedUser = JSON.parse(userData);
      } catch (e) {
        console.error('Failed to parse user data', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      // Validate essential fields
      if (!parsedUser.id || !parsedUser.email || !parsedUser.role) {
        console.warn('Invalid user structure:', parsedUser);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      // Optional: Log role for debugging
      console.log("Restored user role:", parsedUser.role);

      setUser(parsedUser);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Unexpected error during session restoration:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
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

      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed:', error);
      logout(); // Clean up partial state
      throw error;
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      window.location.href = '/login';
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    checkAuthStatus: restoreSession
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