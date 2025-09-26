# Officer Registration with Profile Image Upload

## Overview
This update adds profile image upload functionality to the officer registration system, allowing admins to register officers with profile pictures that are uploaded to Azure Blob Storage.

## Files Modified/Created

### 1. `/src/utils/azureBackendForOfficersApi.js` (NEW)
- **Purpose**: API utility for officer-related operations
- **Features**:
  - Create officers with profile image upload
  - Update officer profiles with image support
  - Dedicated profile picture upload endpoint
  - Client-side image validation utilities
  - Proper FormData handling for multipart uploads

### 2. `/src/pages/admin/OfficerRegistration.jsx` (MODIFIED)
- **Changes**:
  - Added file input for profile image selection
  - Implemented image preview functionality
  - Added client-side image validation
  - Updated form state to handle File objects
  - Replaced axios with custom API utility
  - Added image cleanup on component unmount

## New Features

### Image Upload Component
- **File Selection**: Modern file input with custom styling
- **Image Preview**: Real-time preview of selected image
- **Remove Option**: Ability to remove selected image
- **Validation**: Client-side validation for file type and size

### Image Validation
- **Supported Formats**: JPEG, PNG, GIF, WebP, BMP
- **Size Limit**: 5MB maximum file size
- **Real-time Feedback**: Immediate validation feedback to user

### Form Enhancements
- **Profile Image State**: Added `profileImage` field for File objects
- **Image Preview State**: Added `imagePreview` for display URLs
- **Enhanced Error Handling**: Image-specific error messages
- **Memory Management**: Automatic cleanup of preview URLs

## Backend Integration

### API Endpoints Used
- `POST /api/officers` - Create officer with profile image
- Supports multipart/form-data with `profilePicture` field

### FormData Structure
```javascript
formData.append('email', officerData.email);
formData.append('name', officerData.name);
formData.append('nic', officerData.nic);
formData.append('phone', officerData.phone);
formData.append('password', officerData.password);
formData.append('role', officerData.role);
formData.append('district', officerData.district); // if agriOfficer
formData.append('profilePicture', imageFile); // if image selected
```

## Usage Instructions

### For Developers
1. The form now handles both text data and file uploads seamlessly
2. Image validation happens client-side before submission
3. Error handling includes image-specific feedback
4. Memory leaks are prevented through proper cleanup

### For Users (Admins)
1. Select officer details as before
2. Optionally click "Choose Profile Image" to select an image
3. Preview the selected image before submission
4. Remove image using the × button if needed
5. Submit the form - image will be uploaded to Azure

## Technical Notes

### State Management
- `formData.profileImage`: Stores the File object
- `imagePreview`: Stores the preview URL for display
- Proper cleanup prevents memory leaks

### Error Handling
- Client-side validation prevents invalid uploads
- Server errors are properly displayed to users
- Network issues are gracefully handled

### File Validation
- Type checking using MIME types
- Size validation (5MB limit)
- Immediate feedback on invalid files

## Dependencies
- React hooks (useState, useEffect)
- react-hot-toast for notifications
- Custom Azure Blob Service integration

## Future Enhancements
- Image cropping/resizing before upload
- Multiple image formats support
- Drag & drop file selection
- Progress indicators for large uploads