# Authentication Persistence Improvements

This document outlines the improvements made to eliminate the need for users to log in again when refreshing the browser.

## Changes Made

### 1. Enhanced AuthContext (`src/context/AuthContext.jsx`)

#### Token Expiration Validation
- Added `isTokenExpired()` function to check if JWT tokens are expired client-side
- Implemented automatic token validation on app initialization
- Added `clearAuthData()` helper function for consistent cleanup

#### Automatic Token Refresh
- Added `refreshToken()` function to request new tokens from the backend
- Implemented `shouldRefreshToken()` to check if token needs refresh (15 minutes before expiry)
- Set up automatic token refresh every 5 minutes when user is authenticated
- Store token expiration time in localStorage for easy access

#### Multi-tab Support
- Added storage event listeners to sync authentication state across browser tabs
- Implemented online/offline event handling to re-validate tokens when connectivity is restored

#### Improved Error Handling
- Enhanced error handling for corrupted token data
- Better handling of network failures during token validation
- Graceful fallback when token refresh fails

### 2. Axios Interceptor (`src/utils/axiosConfig.js`)

#### Automatic Token Attachment
- Request interceptor automatically adds authentication tokens to all API calls
- No need to manually add Authorization headers in components

#### Automatic Token Refresh on 401 Errors
- Response interceptor catches 401 (Unauthorized) errors
- Automatically attempts to refresh the token
- Retries the original request with the new token
- Redirects to login only if token refresh fails

#### Centralized Error Handling
- Consistent handling of authentication errors across the entire application
- Automatic cleanup of expired authentication data

### 3. Updated Profile Page Example (`src/pages/home/profilePage.jsx`)

- Demonstrates usage of the new `apiClient` instead of manual axios calls
- Simplified API calls without manual token management

## How It Works

### On App Initialization
1. `AuthContext` checks localStorage for existing token and user data
2. Validates token expiration client-side
3. Optionally validates token with backend (commented out for performance)
4. Sets authentication state based on validation results

### During App Usage
1. Automatic token refresh runs every 5 minutes if user is authenticated
2. Token is refreshed 15 minutes before expiry
3. All API calls use the axios interceptor for automatic token management
4. 401 errors trigger automatic token refresh and request retry

### On Browser Refresh
1. Authentication state is restored from localStorage
2. Token expiration is checked before setting authenticated state
3. User remains logged in if token is still valid

### Multi-tab Synchronization
1. Storage events sync authentication state across tabs
2. Logging out in one tab logs out all tabs
3. Login in one tab authenticates all tabs

## Backend Requirements

The frontend expects the following backend endpoints:

### 1. Token Refresh Endpoint
```
POST /api/users/refresh-token
Headers: Authorization: Bearer {current_token}
Response: { success: true, token: "new_jwt_token" }
```

### 2. Token Validation Endpoint (Optional)
```
GET /api/users/validate-token
Headers: Authorization: Bearer {token}
Response: { success: true }
```

## Usage Examples

### Using the new axios client in components:
```javascript
import apiClient from '../utils/axiosConfig';

// Instead of:
// const response = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });

// Use:
const response = await apiClient.get('/api/endpoint');
```

### Accessing authentication state:
```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please login</div>;
  
  return <div>Welcome, {user.name}!</div>;
}
```

## Benefits

1. **Seamless User Experience**: Users stay logged in across browser refreshes
2. **Automatic Token Management**: No manual token handling required in components
3. **Security**: Tokens are automatically refreshed before expiration
4. **Multi-tab Support**: Authentication state is synchronized across browser tabs
5. **Error Resilience**: Automatic handling of network issues and token expiration
6. **Centralized Logic**: All authentication logic is centralized in AuthContext and axios interceptor

## Migration Guide

### For existing components using axios directly:
1. Replace `import axios from 'axios'` with `import apiClient from '../utils/axiosConfig'`
2. Remove manual Authorization headers
3. Use `apiClient.get()`, `apiClient.post()`, etc. instead of `axios.get()`, `axios.post()`

### For new components:
1. Always use `apiClient` for API calls that require authentication
2. Use `useAuth()` hook to access authentication state
3. Handle loading state properly to prevent flickering during auth checks

## Future Enhancements

1. **Remember Me**: Optional longer token expiration for "remember me" functionality
2. **Biometric Authentication**: Integration with browser biometric APIs
3. **Session Analytics**: Track authentication events for security monitoring
4. **Offline Support**: Cache authentication state for offline scenarios