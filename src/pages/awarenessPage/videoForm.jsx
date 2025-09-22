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
      navigate("/agriofficer/*");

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
    navigate("/agriofficer/*");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FEFAE0]">
      <Header/>

      {/* Form container */}
      <div className="flex-1 flex justify-center items-center px-4 py-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl bg-white shadow-lg rounded-2xl p-8 space-y-6"
        >
          <h2 className="text-2xl font-bold text-[#0A400C] mb-4">
            {isEditMode ? 'Update Video' : 'Upload New Video'}
          </h2>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">
              Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="Enter video title"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 h-24 focus:outline-none focus:ring-2 focus:ring-[#B1AB86] resize-none"
              placeholder="Enter short description"
              required
            />
          </div>

          {/* Video URL */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">
              Video URL
            </label>
            <input
              type="url"
              name="content_url"
              value={formData.content_url}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="https://example.com/video.mp4"
              required
            />
          </div>

          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">
              Thumbnail Image URL
            </label>
            <input
              type="url"
              name="thumbnail_image"
              value={formData.thumbnail_image}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="https://example.com/image.jpg"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86] bg-white"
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
            <label className="block text-sm font-medium text-[#0A400C]">
              Tags (comma separated)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="e.g. farming, organic, crops"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86] bg-white"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Buttons - Added Cancel button for better UX */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 bg-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-400 transition duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"  
              disabled={isSubmitting}
              className={`flex-1 bg-[#0A400C] text-[#FEFAE0] font-semibold py-3 rounded-xl hover:bg-[#819067] transition duration-200 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isSubmitting 
                ? (isEditMode ? 'Updating...' : 'Uploading...') 
                : (isEditMode ? 'Update Video' : 'Save Video')
              }
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}