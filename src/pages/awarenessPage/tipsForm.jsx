import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Header from '../../components/header.jsx';
import Footer from '../../components/footer.jsx';

export default function UploadTipForm() {
  const [formData, setFormData] = useState({
    title: '',
    tip_text: '',
    category: '',
    image: '',
    tags: '',
    status: 'active',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  // Fetch tip data if in edit mode
  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      const fetchTip = async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            toast.error("Please log in first");
            return;
          }

          const res = await axios.get(`http://localhost:5000/api/tips/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          setFormData({
            title: res.data.title || '',
            tip_text: res.data.tip_text || '',
            category: res.data.category || '',
            image: res.data.image || '',
            tags: res.data.tags || '',
            status: res.data.status || 'active',
          });
        } catch (err) {
          console.error(err);
          toast.error("Error loading tip data");
        }
      };
      fetchTip();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error("Please log in first");
        setIsSubmitting(false);
        return;
      }

      let res;
      if (isEditMode) {
        // UPDATE existing tip
        res = await axios.put(`http://localhost:5000/api/tips/${id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        toast.success(res.data.message || 'Tip updated successfully!');
      } else {
        // CREATE new tip
        res = await axios.post('http://localhost:5000/api/tips', formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        toast.success(res.data.message || 'Tip submitted successfully!');
      }

      if (!isEditMode) {
        setFormData({
          title: '',
          tip_text: '',
          category: '',
          image: '',
          tags: '',
          status: 'active',
        });
      }

      navigate('/agriOfficer/awarenessDashBoard');
      
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        toast.error('Authentication failed. Please log in again.');
      } else if (err.response && err.response.data && err.response.data.message) {
        toast.error('Error: ' + err.response.data.message);
      } else {
        const action = isEditMode ? 'updating' : 'submitting';
        toast.error(`Error ${action} tip. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/agriOfficer/awarenessDashBoard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {isEditMode ? 'Update Tip' : 'Submit New Tip'}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Enter tip title"
                required
              />
            </div>

            {/* Tip Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tip</label>
              <textarea
                name="tip_text"
                value={formData.tip_text}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Write your tip here"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                required
              >
                <option value="">Select category</option>
                <option value="store">Store</option>
                <option value="soil">Soil</option>
                <option value="crop care">Crop Care</option>
                <option value="fertilizer">Fertilizer</option>
                <option value="Machinery">Machinery</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="https://example.com/image.jpg"
                required
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="e.g. soil, fertilizer, machinery"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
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
                className={`flex-1 bg-teal-600 text-white font-medium py-3 px-6 rounded-lg hover:bg-teal-700 transition duration-200 ${
                  isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isSubmitting 
                  ? (isEditMode ? 'Updating...' : 'Submitting...')
                  : (isEditMode ? 'Update Tip' : 'Save Tip')}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
