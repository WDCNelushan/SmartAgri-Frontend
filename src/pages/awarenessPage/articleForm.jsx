import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from 'react-hot-toast';
import Header from '../../components/header.jsx';
import Footer from '../../components/footer.jsx';

export default function UploadArticleForm() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    body: "",
    source_url: "",
    author: "",
    tags: "",
    status: "active",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); // detect edit mode
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState("");

  // ✅ get article ID from params
  const { id } = useParams();  
  const navigate = useNavigate();  

  // ✅ fetch article data if editing
  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      const fetchArticle = async () => {
        try {
          const token = localStorage.getItem("token");
          if (!token) {
            toast.error("Please log in first");
            return;
          }

          const res = await axios.get(`http://localhost:5000/api/articles/${id}`, {
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          });

          setFormData({
            title: res.data.title || "",
            description: res.data.description || "",
            body: res.data.body || "",
            source_url: res.data.source_url || "",
            author: res.data.author || "",
            tags: res.data.tags || "",
            status: res.data.status || "active",
          });
        } catch (err) {
          console.error(err);
          toast.error("Error loading article data");
        }
      };

      fetchArticle();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageError("");

    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setImageError("Please select a valid image file (JPEG, PNG, GIF, WebP)");
        return;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setImageError("Image size must be less than 5MB");
        return;
      }

      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedImage(null);
      setImagePreview(null);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setImageError("");
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please log in first");
        setIsSubmitting(false);
        return;
      }

      let res;
      if (isEditMode) {
        // ✅ UPDATE existing article
        const updateFormData = new FormData();
        
        // Append form fields
        Object.keys(formData).forEach(key => {
          updateFormData.append(key, formData[key]);
        });
        
        // Append image if selected
        if (selectedImage) {
          updateFormData.append('image', selectedImage);
        }

        res = await axios.put(`http://localhost:5000/api/articles/${id}`, updateFormData, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        });
        toast.success(res.data.message || "Article updated successfully!");
      } else {
        // ✅ CREATE new article
        const createFormData = new FormData();
        
        // Append form fields
        Object.keys(formData).forEach(key => {
          createFormData.append(key, formData[key]);
        });
        
        // Append image if selected
        if (selectedImage) {
          createFormData.append('image', selectedImage);
        }

        res = await axios.post("http://localhost:5000/api/articles", createFormData, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        });
        toast.success(res.data.message || "Article uploaded successfully!");
      }

      // ✅ reset form only if creating
      if (!isEditMode) {
        setFormData({
          title: "",
          description: "",
          body: "",
          source_url: "",
          author: "",
          tags: "",
          status: "active",
        });
        setSelectedImage(null);
        setImagePreview(null);
        setImageError("");
      }

      // ✅ navigate back to dashboard with articles tab active
      navigate("/agriOfficer/awarenessDashBoard", { 
        state: { activeTab: 'articles' } 
      });

    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        toast.error("Authentication failed. Please log in again.");
      } else if (err.response && err.response.data && err.response.data.message) {
        toast.error("Error: " + err.response.data.message);
      } else {
        const action = isEditMode ? "updating" : "uploading";
        toast.error(`Error ${action} article. Please try again.`);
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
            {isEditMode ? "Update Article" : "New Article Submission"}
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
                placeholder="Enter article title"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Short Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 h-28 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                placeholder="Enter a short summary (max 1000 chars)"
                required
              />
            </div>

            {/* Body */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Article Body</label>
              <textarea
                name="body"
                value={formData.body}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 h-40 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                placeholder="Write full article content here..."
                required
              />
            </div>

            {/* Source URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Source URL</label>
              <input
                type="url"
                name="source_url"
                value={formData.source_url}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="https://example.com/article-source"
              required
            />
          </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Article Image</label>
              <div className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                />
                
                {imageError && (
                  <p className="text-red-500 text-sm">{imageError}</p>
                )}
                
                {imagePreview && (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                )}
                
                <p className="text-sm text-gray-500">
                  Upload an image for your article (JPEG, PNG, GIF, WebP - Max 5MB)
                </p>
              </div>
            </div>

            {/* Author */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Author</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Enter author name"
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
                placeholder="e.g. agriculture, farming, soil"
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
                className={`flex-1 bg-teal-600 text-white font-medium py-3 px-6 rounded-lg hover:bg-teal-700 transition duration-200 ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isSubmitting
                  ? (isEditMode ? "Updating..." : "Submitting...")
                  : (isEditMode ? "Update Article" : "Save Article")}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
