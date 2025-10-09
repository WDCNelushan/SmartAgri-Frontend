import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';  // Added useParams for update
import axios from 'axios';
import toast from 'react-hot-toast';

export default function UploadVideoForm() {
  // All hooks at the top of the function
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    tags: '',
    status: 'active',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditMode, setIsEditMode] = useState(false); // Added for edit mode detection
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedThumbnail, setSelectedThumbnail] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [videoError, setVideoError] = useState("");
  const [thumbnailError, setThumbnailError] = useState("");

  // Get video ID from URL params if present (for update)
  const { id } = useParams();
  
  // Navigate to the dashboard after submit the form using this hook 
  const navigate = useNavigate();

  // Fetch video data if in edit mode
  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      const fetchVideo = async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            toast.error("Please log in first");
            return;
          }

          const res = await axios.get(`http://localhost:5000/api/videos/${id}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          setFormData({
            title: res.data.title || '',
            description: res.data.description || '',
            content_url: res.data.content_url || '',
            thumbnail_image: res.data.thumbnail_image || '',
            category: res.data.category || '',
            tags: res.data.tags || '',
            status: res.data.status || 'active',
          });
          
        } catch (err) {
          console.error(err);
          toast.error("Error loading video data");
        }
      };
      
      fetchVideo();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    setVideoError("");

    if (file) {
      // Validate file type
      const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov'];
      if (!allowedTypes.includes(file.type)) {
        setVideoError("Please select a valid video file (MP4, WebM, OGG, AVI, MOV)");
        return;
      }

      // Validate file size (100MB max)
      const maxSize = 100 * 1024 * 1024;
      if (file.size > maxSize) {
        setVideoError("Video size must be less than 100MB");
        return;
      }

      setSelectedVideo(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setVideoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedVideo(null);
      setVideoPreview(null);
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    setThumbnailError("");

    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setThumbnailError("Please select a valid image file (JPEG, PNG, GIF, WebP)");
        return;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setThumbnailError("Thumbnail size must be less than 5MB");
        return;
      }

      setSelectedThumbnail(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setThumbnailPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedThumbnail(null);
      setThumbnailPreview(null);
    }
  };

  const removeVideo = () => {
    setSelectedVideo(null);
    setVideoPreview(null);
    setVideoError("");
    // Reset video input
    const videoInput = document.querySelector('input[type="file"][accept*="video"]');
    if (videoInput) videoInput.value = '';
  };

  const removeThumbnail = () => {
    setSelectedThumbnail(null);
    setThumbnailPreview(null);
    setThumbnailError("");
    // Reset thumbnail input
    const thumbnailInput = document.querySelector('input[type="file"][accept*="image"]');
    if (thumbnailInput) thumbnailInput.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // prevent page reload first
    setIsSubmitting(true);
    setMessage('');

    try {
      // Get token from localStorage (assuming you store it there after login)
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast.error("Please log in first");
        setIsSubmitting(false);
        return;
      }

      let res;
      if (isEditMode) {
        // UPDATE existing video
        const updateFormData = new FormData();
        
        // Append form fields
        Object.keys(formData).forEach(key => {
          updateFormData.append(key, formData[key]);
        });
        
        // Append files if selected
        if (selectedVideo) {
          updateFormData.append('video', selectedVideo);
        }
        if (selectedThumbnail) {
          updateFormData.append('thumbnail', selectedThumbnail);
        }

        res = await axios.put(`http://localhost:5000/api/videos/${id}`, updateFormData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        toast.success(res.data.message || "Video updated successfully!");
      } else {
        // CREATE new video
        const createFormData = new FormData();
        
        // Append form fields
        Object.keys(formData).forEach(key => {
          createFormData.append(key, formData[key]);
        });
        
        // Append files if selected
        if (selectedVideo) {
          createFormData.append('video', selectedVideo);
        }
        if (selectedThumbnail) {
          createFormData.append('thumbnail', selectedThumbnail);
        }

        res = await axios.post("http://localhost:5000/api/videos", createFormData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        toast.success(res.data.message || "Video uploaded successfully!");
      }

      // Reset form after successful submission (only for create)
      if (!isEditMode) {
        setFormData({
          title: '',
          description: '',
          category: '',
          tags: '',
          status: 'active',
        });
        setSelectedVideo(null);
        setSelectedThumbnail(null);
        setVideoPreview(null);
        setThumbnailPreview(null);
        setVideoError("");
        setThumbnailError("");
      }

      // Navigation to the dashboard after submission
      navigate("/agriOfficer/awarenessDashBoard");

    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        toast.error("Authentication failed. Please log in again.");
      } else if (err.response && err.response.data && err.response.data.message) {
        toast.error("Error: " + err.response.data.message);
      } else {
        const action = isEditMode ? "updating" : "uploading";
        toast.error(`Error ${action} video. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/agriOfficer/awarenessDashBoard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      

      {/* Form container */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {isEditMode ? 'Update Video' : 'Upload New Video'}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Enter video title"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 h-32 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-y"
                placeholder="Enter video description...

You can use multiple paragraphs by pressing Enter.
Line breaks and spacing will be preserved."
                style={{ 
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.6'
                }}
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                💡 <strong>Tip:</strong> Press Enter twice to create paragraph breaks. Your formatting will be preserved.
              </p>
            </div>

            {/* Video Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video File
              </label>
              <div className="space-y-4">
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                  required
                />
                
                {videoError && (
                  <p className="text-red-500 text-sm">{videoError}</p>
                )}
                
                {videoPreview && (
                  <div className="relative">
                    <video
                      src={videoPreview}
                      controls
                      className="w-full max-w-md h-48 rounded-lg border border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={removeVideo}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                )}
                
                <p className="text-sm text-gray-500">
                  Upload a video file (MP4, WebM, OGG, AVI, MOV - Max 100MB)
                </p>
              </div>
            </div>

            {/* Thumbnail Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Thumbnail Image
              </label>
              <div className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                  required
                />
                
                {thumbnailError && (
                  <p className="text-red-500 text-sm">{thumbnailError}</p>
                )}
                
                {thumbnailPreview && (
                  <div className="relative">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail Preview"
                      className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={removeThumbnail}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                )}
                
                <p className="text-sm text-gray-500">
                  Upload a thumbnail image (JPEG, PNG, GIF, WebP - Max 5MB)
                </p>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                required
              >
              <option value="">Select category</option>
              <option value="crop cultivation">Crop Cultivation</option>
              <option value="soil & water management">
                Soil & Water Management
              </option>
              <option value="pest & disease control">
                Pest & Disease Control
              </option>
              <option value="modern farming technologies">
                Modern Farming Technologies
              </option>
              <option value="sustainable agriculture">
                Sustainable Agriculture
              </option>
            </select>
          </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="e.g. farming, organic, crops"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-300 text-gray-700 font-medium py-3 px-6 rounded-lg hover:bg-gray-400 transition duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"  
                disabled={isSubmitting}
                className={`flex-1 bg-teal-600 text-white font-medium py-3 px-6 rounded-lg hover:bg-teal-700 transition duration-200 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isSubmitting 
                  ? (isEditMode ? 'Updating...' : 'Uploading...') 
                  : (isEditMode ? 'Update Video' : 'Save Video')
                }
              </button>
            </div>
          </form>
        </div>
      </main>

      
    </div>
  );
}