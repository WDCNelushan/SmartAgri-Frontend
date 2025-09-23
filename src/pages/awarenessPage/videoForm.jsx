import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';  // Added useParams for update
import axios from 'axios';
import toast from 'react-hot-toast';
import Header from '../../components/header.jsx';
import Footer from '../../components/footer.jsx';

export default function UploadVideoForm() {
  // All hooks at the top of the function
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content_url: '',
    thumbnail_image: '',
    category: '',
    tags: '',
    status: 'active',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditMode, setIsEditMode] = useState(false); // Added for edit mode detection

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
        res = await axios.put(`http://localhost:5000/api/videos/${id}`, formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        toast.success(res.data.message || "Video updated successfully!");
      } else {
        // CREATE new video
        res = await axios.post("http://localhost:5000/api/videos", formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        toast.success(res.data.message || "Video uploaded successfully!");
      }

      // Reset form after successful submission (only for create)
      if (!isEditMode) {
        setFormData({
          title: '',
          description: '',
          content_url: '',
          thumbnail_image: '',
          category: '',
          tags: '',
          status: 'active',
        });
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
      <Header/>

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
                className="w-full border border-gray-300 rounded-lg p-3 h-24 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                placeholder="Enter short description"
                required
              />
            </div>

            {/* Video URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video URL
              </label>
              <input
                type="url"
                name="content_url"
                value={formData.content_url}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="https://example.com/video.mp4"
              required
            />
          </div>

            {/* Thumbnail */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Thumbnail Image URL
              </label>
              <input
                type="url"
                name="thumbnail_image"
                value={formData.thumbnail_image}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="https://example.com/image.jpg"
                required
              />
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

      <Footer />
    </div>
  );
}