import React, { useState, useEffect } from 'react';
import { Mail, Send, Clock, CheckCircle, AlertTriangle, Plus, FileText, Image as ImageIcon, X, LogIn, UserPlus } from 'lucide-react';
import axios from "axios";
import Footer from "../../components/footer";
import Header from "../../components/header";

export default function TicketViewPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [expandedTicketId, setExpandedTicketId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    screenshots: [] // Array of base64 strings
  });
  const [errors, setErrors] = useState({});
  const [previewImage, setPreviewImage] = useState(null); // For preview before adding

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      setLoading(false);
      return;
    }

    try {
      let user = JSON.parse(userStr);

      // ✅ Normalize id → _id if needed
      if (user.id && !user._id) {
        user = { ...user, _id: user.id };
        delete user.id; // optional — keep only _id for consistency
        // Also save normalized version back to localStorage
        localStorage.setItem("user", JSON.stringify(user));
      }

      setCurrentUser(user);
      fetchTickets();
    } catch (e) {
      console.error("Invalid user data", e);
      setLoading(false);
    }
  }, []);

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/tickets/my", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTickets(res.data.tickets || []);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch tickets:", err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  // ✅ Handle Screenshot Upload
  const handleScreenshotUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, GIF, etc.)');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // ✅ Add screenshot to form data
  const addScreenshot = () => {
    if (previewImage) {
      setFormData(prev => ({
        ...prev,
        screenshots: [...prev.screenshots, previewImage]
      }));
      setPreviewImage(null);
    }
  };

  // ✅ Remove screenshot
  const removeScreenshot = (index) => {
    setFormData(prev => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    let newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required.";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    } else if (formData.description.length < 10) {
      newErrors.description = "Description must be at least 10 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!currentUser?._id) {
      alert("User not found. Please log in again.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/tickets",
        {
          title: formData.title,
          description: formData.description,
          screenshots: formData.screenshots,
          messages: [
            {
              content: formData.description,   // use description as first message
              sender: "user",
              senderId: currentUser._id,
              attachments: formData.screenshots,
            }
          ]
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(res.data.message);
      setShowNewTicketForm(false);
      setFormData({ title: "", description: "", screenshots: [] });
      setPreviewImage(null);
      fetchTickets();
    } catch (error) {
      console.error("Error creating ticket:", error);
      if (error.response?.data?.message) {
        alert(`❌ ${error.response.data.message}`);
      } else {
        alert("❌ Failed to create ticket. Please try again.");
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Reply State
  const [replyForm, setReplyForm] = useState({
    content: '',
    attachments: [],
  });
  const [replyPreview, setReplyPreview] = useState(null);

  // Handle reply screenshot upload
  const handleReplyScreenshotUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setReplyPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const addReplyScreenshot = () => {
    if (replyPreview) {
      setReplyForm(prev => ({
        ...prev,
        attachments: [...prev.attachments, replyPreview]
      }));
      setReplyPreview(null);
    }
  };

  const removeReplyScreenshot = (index) => {
    setReplyForm(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleReplyToTicket = async (ticketId) => {
    console.log("Current User State:", currentUser);

    if (!replyForm.content.trim()) {
      alert("Please enter a reply message.");
      return;
    }

    // ✅ FIX: Check _id, not id
    if (!currentUser?._id) {
      console.warn("User missing or invalid:", currentUser);
      alert("User not found. Please log in again.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Authentication token missing. Please log in again.");
        return;
      }

      const res = await axios.post(
        `http://localhost:5000/api/tickets/${ticketId}/reply`,
        {
          content: replyForm.content,
          attachments: replyForm.attachments,
          senderId: currentUser._id, // ✅ Use _id here too
          sender: currentUser.role,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(res.data.message);
      setReplyForm({ content: '', attachments: [] });
      setReplyPreview(null);
      fetchTickets();
    } catch (error) {
      console.error("Error replying to ticket:", error);
      if (error.response?.data?.message) {
        alert(`❌ ${error.response.data.message}`);
      } else {
        alert("❌ Failed to send reply. Please try again.");
      }
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Open': 'bg-red-100 text-red-800 border border-red-200',
      'In Progress': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      'Closed': 'bg-green-100 text-green-800 border border-green-200'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || styles['Open']}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full">
        <Header />
        <div className="w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
          <div className="text-green-800">Loading your tickets...</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full">
      <Header />
      <div className="w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white">
        <section className="py-20 px-4 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-10 w-20 h-20 bg-green-600 rounded-full"></div>
            <div className="absolute top-32 right-20 w-16 h-16 bg-green-400 rounded-full"></div>
            <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-green-500 rounded-full"></div>
          </div>

          <div className="max-w-6xl mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold text-green-800 mb-6">
              Support Tickets
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              View your previous tickets, track their status, and create new support requests.
            </p>

            <div className="flex justify-center items-center space-x-4 mt-8">
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-green-800"></div>
              <div className="w-3 h-3 bg-green-800 rounded-full"></div>
              <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-green-800"></div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 pb-20">
          {/* Show login/signup prompt if user is not logged in */}
          {!currentUser ? (
            <div className="bg-white p-8 rounded-lg shadow-lg border border-green-100 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LogIn className="w-8 h-8 text-green-800" />
                </div>
                <h2 className="text-2xl font-bold text-green-800 mb-4">Please Sign In to Access Support</h2>
                <p className="text-gray-600 mb-6">
                  To view your tickets, create new support requests, or communicate with our team, please sign in to your account.
                </p>
              </div>
              
              <div className="space-y-4">
                <a 
                  href="/login" 
                  className="block w-full bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Log In to Your Account</span>
                </a>
                
                <a 
                  href="/register" 
                  className="block w-full bg-white hover:bg-gray-50 text-green-800 border-2 border-green-800 px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                  <UserPlus className="w-5 h-5" />
                  <span>Create New Account</span>
                </a>
              </div>
              
              <p className="text-sm text-gray-500 mt-6">
                Already have an account? <a href="/login" className="text-green-800 font-medium hover:underline">Log in here</a>
              </p>
            </div>
            ) : currentUser.role === "admin" || currentUser.role === "agriOfficer" ? (
  <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center max-w-2xl mx-auto mt-12">
    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
      {/* <AlertTriangle className="w-8 h-8 text-red-800" /> */}
    </div>
    {/* <h3 className="text-xl font-bold text-red-800 mb-2">Access Denied</h3> */}
    <p className="text-grey-600">
      👮‍♂️ As an <strong>{currentUser.role}</strong>, you are not authorized to access the support ticket system.
      <br /><br />
      Please use the admin dashboard or internal tools for support management.
    </p>
    
  </div>
          ) : (
            <>
              <div className="mb-8 text-center">
                <button
                  onClick={() => setShowNewTicketForm(true)}
                  className="bg-green-800 hover:bg-green-900 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  <span>Create New Ticket</span>
                </button>
              </div>

              {showNewTicketForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                  <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-green-800">Create New Support Ticket</h2>
                        <button
                          onClick={() => setShowNewTicketForm(false)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={handleCreateTicket} className="space-y-6">
                        <div>
                          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                            Title *
                          </label>
                          <input
                            id="title"
                            name="title"
                            type="text"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                            placeholder="Briefly describe your issue"
                          />
                          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                        </div>

                        <div>
                          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                            Description *
                          </label>
                          <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            required
                            rows={6}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 resize-vertical"
                            placeholder="Please provide detailed information about your issue..."
                          ></textarea>
                          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                        </div>

                        {/* ✅ Screenshot Upload Section */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Add Screenshot (Optional)
                          </label>
                          <div className="flex items-center space-x-3">
                            <label className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-lg font-medium cursor-pointer flex items-center space-x-2">
                              <ImageIcon className="w-4 h-4" />
                              <span>Choose Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleScreenshotUpload}
                                className="hidden"
                              />
                            </label>
                            {previewImage && (
                              <button
                                type="button"
                                onClick={addScreenshot}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
                              >
                                <Plus className="w-4 h-4" />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                          
                          {/* Preview */}
                          {previewImage && (
                            <div className="mt-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                              <div className="flex justify-between items-start">
                                <img src={previewImage} alt="Preview" className="max-h-32 rounded" />
                                <button
                                  type="button"
                                  onClick={() => setPreviewImage(null)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>
                              <p className="text-xs text-gray-500 mt-2">Click "Add" to include this screenshot</p>
                            </div>
                          )}

                          {/* Added Screenshots */}
                          {formData.screenshots.length > 0 && (
                            <div className="mt-4">
                              <h4 className="text-sm font-medium text-gray-700 mb-2">Added Screenshots:</h4>
                              <div className="grid grid-cols-2 gap-3">
                                {formData.screenshots.map((src, index) => (
                                  <div key={index} className="relative group">
                                    <img src={src} alt={`Screenshot ${index + 1}`} className="w-full h-24 object-cover rounded border" />
                                    <button
                                      type="button"
                                      onClick={() => removeScreenshot(index)}
                                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                          <button
                            type="button"
                            onClick={() => setShowNewTicketForm(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-green-800 hover:bg-green-900 rounded-md"
                          >
                            Submit Ticket
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {tickets.length === 0 ? (
                  <div className="bg-white p-8 rounded-lg shadow-lg border border-green-100 text-center">
                    <Mail className="w-16 h-16 text-green-200 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Tickets Yet</h3>
                    <p className="text-gray-600 mb-4">You haven't created any support tickets.</p>
                    <button
                      onClick={() => setShowNewTicketForm(true)}
                      className="bg-green-800 hover:bg-green-900 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2 mx-auto"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Your First Ticket</span>
                    </button>
                  </div>
                ) : (
                  tickets.map((ticket) => (
                    <div key={ticket._id} className="bg-white rounded-lg shadow-lg border border-green-100 overflow-hidden">
                      {/* Ticket Summary (Always Visible) */}
                      <div
                        className="p-4 cursor-pointer hover:bg-green-50 transition-colors"
                        onClick={() => setExpandedTicketId(expandedTicketId === ticket._id ? null : ticket._id)}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-bold text-gray-800">{ticket.title}</h3>
                            {getStatusBadge(ticket.status)}
                          </div>
                          <p className="text-sm text-gray-500 mt-2 sm:mt-0">
                            {formatDate(ticket.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500">
                            Click to {expandedTicketId === ticket._id ? 'collapse' : 'view details'}
                          </span>
                          <span className={`transform transition-transform ${expandedTicketId === ticket._id ? 'rotate-180' : ''}`}>
                            ▼
                          </span>
                        </div>
                      </div>

                      {/* Expanded Ticket Details (Conditional) */}
                      {expandedTicketId === ticket._id && (
                        <div className="p-6 border-t border-green-100 bg-gray-50">
                          {/* ✅ NEW: Dynamic Message Thread */}
                          <div className="space-y-4 mb-6">
                            <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Conversation</h4>
                            {ticket.messages && ticket.messages.length > 0 ? (
                              ticket.messages.map((msg, index) => (
                                <div
                                  key={index}
                                  className={`p-4 rounded-lg border ${
                                    msg.sender === 'admin'
                                      ? 'bg-green-50 border-green-200 ml-4 sm:ml-8'
                                      : 'bg-white border-gray-200'
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                      {msg.sender === 'admin' && (
                                        <AlertTriangle className="w-4 h-4 text-green-800" />
                                      )}
                                      <span className="text-sm font-medium">
                                        {msg.sender === 'admin' ? 'Support Team' : 'You'}
                                        {msg.senderName && (
                                          <span className="text-xs text-gray-500 ml-1">
                                            ({msg.senderName})
                                          </span>
                                        )}
                                      </span>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                      {formatDate(msg.timestamp || ticket.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-gray-800 whitespace-pre-wrap text-sm">
                                    {msg.content}
                                  </p>

                                  {/* Show attachments if any */}
                                  {msg.attachments && msg.attachments.length > 0 && (
                                    <div className="mt-3">
                                      <h5 className="text-xs font-medium text-gray-600 mb-1">Attachments:</h5>
                                      <div className="flex flex-wrap gap-2">
                                        {msg.attachments.map((src, idx) => (
                                          <img
                                            key={idx}
                                            src={src}
                                            alt={`Attachment ${idx + 1}`}
                                            className="w-16 h-16 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
                                            onClick={() => window.open(src, '_blank')}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <p className="text-gray-500 text-sm">No messages yet.</p>
                            )}
                          </div>

                          {/* Status Messages */}
                          {ticket.status === 'Open' && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
                              <p className="text-sm text-red-800 flex items-center">
                                <Clock className="w-4 h-4 mr-2" />
                                This ticket is open. Our team will respond soon.
                              </p>
                            </div>
                          )}

                          {ticket.status === 'In Progress' && (
                            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                              <p className="text-sm text-yellow-800 flex items-center">
                                <Clock className="w-4 h-4 mr-2" />
                                Our team is working on your ticket.
                              </p>
                            </div>
                          )}

                          {ticket.status === 'Closed' && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg mb-4">
                              <p className="text-sm text-green-800 flex items-center">
                                <CheckCircle className="w-4 h-4 mr-2" />
                                This ticket has been resolved. Thank you!
                              </p>
                            </div>
                          )}

                          {/* Reply Form (if ticket is open or in progress) */}
                          {(ticket.status === 'Open' || ticket.status === 'In Progress') && (
                            <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
                              <h4 className="font-medium text-gray-800 mb-4">Add a Reply</h4>
                              <textarea
                                value={replyForm.content}
                                onChange={(e) => setReplyForm(prev => ({ ...prev, content: e.target.value }))}
                                placeholder="Type your reply..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                                rows="3"
                              ></textarea>

                              {/* Reply Screenshot Upload */}
                              <div className="mt-3">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Attach Screenshot (Optional)
                                </label>
                                <div className="flex items-center space-x-3">
                                  <label className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-lg font-medium cursor-pointer flex items-center space-x-2">
                                    <ImageIcon className="w-4 h-4" />
                                    <span>Choose Image</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={handleReplyScreenshotUpload}
                                      className="hidden"
                                    />
                                  </label>
                                  {replyPreview && (
                                    <button
                                      type="button"
                                      onClick={addReplyScreenshot}
                                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
                                    >
                                      <Plus className="w-4 h-4" />
                                      <span>Add</span>
                                    </button>
                                  )}
                                </div>

                                {/* Preview */}
                                {replyPreview && (
                                  <div className="mt-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                                    <div className="flex justify-between items-start">
                                      <img src={replyPreview} alt="Preview" className="max-h-32 rounded" />
                                      <button
                                        type="button"
                                        onClick={() => setReplyPreview(null)}
                                        className="text-red-500 hover:text-red-700"
                                      >
                                        <X className="w-5 h-5" />
                                      </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">Click "Add" to include this screenshot</p>
                                  </div>
                                )}

                                {/* Added Reply Screenshots */}
                                {replyForm.attachments.length > 0 && (
                                  <div className="mt-4">
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Added Screenshots:</h4>
                                    <div className="grid grid-cols-2 gap-3">
                                      {replyForm.attachments.map((src, index) => (
                                        <div key={index} className="relative group">
                                          <img src={src} alt={`Reply Screenshot ${index + 1}`} className="w-full h-20 object-cover rounded border" />
                                          <button
                                            type="button"
                                            onClick={() => removeReplyScreenshot(index)}
                                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                          >
                                            <X className="w-4 h-4" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="mt-4 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleReplyToTicket(ticket._id)}
                                  className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-md font-medium flex items-center space-x-2"
                                >
                                  <Send className="w-4 h-4" />
                                  <span>Send Reply</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}