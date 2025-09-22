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

      navigate('/agriofficer/*');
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
    navigate('/agriofficer/*');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FEFAE0]">
      <Header />

      <div className="flex-1 flex justify-center items-center px-4 py-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl bg-white shadow-lg rounded-2xl p-8 space-y-6"
        >
          <h2 className="text-2xl font-bold text-[#0A400C] mb-4">
            {isEditMode ? 'Update Tip' : 'Submit New Tip'}
          </h2>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="Enter tip title"
              required
            />
          </div>

          {/* Tip Text */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">Tip</label>
            <textarea
              name="tip_text"
              value={formData.tip_text}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="Write your tip here"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86] bg-white"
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
            <label className="block text-sm font-medium text-[#0A400C]">Image URL</label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="https://example.com/image.jpg"
              required
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">Tags (comma separated)</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="mt-1 w-full border border-[#819067] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#B1AB86]"
              placeholder="e.g. soil, fertilizer, machinery"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-[#0A400C]">Status</label>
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

          {/* Buttons */}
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
              className={`flex-1 bg-[#0A400C] text-[#FEFAE0] font-semibold py-3 rounded-xl hover:bg-[#819067] transition duration-200 ${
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

      <Footer />
    </div>
  );
}
