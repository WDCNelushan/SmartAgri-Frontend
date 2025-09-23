import React, { useState, useEffect } from 'react';
import { Mail, Send, Clock, CheckCircle, AlertTriangle, Plus, FileText, Image as ImageIcon, X, LogIn, UserPlus, Upload, Trash2 } from 'lucide-react';
import axios from "axios";
import Footer from "../../components/footer";
import Header from "../../components/header";
import { uploadTicketScreenshot, createTicket } from "../../utils/azureBackendForTicketsApi";

export default function TicketViewPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [expandedTicketId, setExpandedTicketId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    screenshots: [] // Array of file objects with preview URLs
  });
  const [errors, setErrors] = useState({});
  const [isUploading, setIsUploading] = useState(false);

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

  // Cleanup object URLs on component unmount
  useEffect(() => {
    return () => {
      // Cleanup form screenshots
      formData.screenshots.forEach(screenshot => {
        if (screenshot.preview) {
          URL.revokeObjectURL(screenshot.preview);
        }
      });
      // Cleanup reply attachments
      replyForm.attachments.forEach(attachment => {
        if (attachment.preview) {
          URL.revokeObjectURL(attachment.preview);
        }
      });
    };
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

  // ✅ Handle Screenshot Upload - Enhanced version
  const handleScreenshotUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Validate file types
    const invalidFiles = files.filter(file => !file.type.startsWith('image/'));
    if (invalidFiles.length > 0) {
      alert('Please select only image files (PNG, JPG, GIF, etc.)');
      return;
    }

    // Validate file sizes (max 10MB each)
    const maxSize = 10 * 1024 * 1024; // 10MB
    const oversizedFiles = files.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      alert('Some files exceed 10MB limit. Please choose smaller images.');
      return;
    }

    // Check total screenshots limit (max 5)
    if (formData.screenshots.length + files.length > 5) {
      alert('Maximum 5 screenshots allowed per ticket.');
      return;
    }

    // Create preview URLs and add to form data
    const newScreenshots = files.map(file => ({
      file: file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setFormData(prev => ({
      ...prev,
      screenshots: [...prev.screenshots, ...newScreenshots]
    }));

    // Clear the input
    e.target.value = '';
  };

  // ✅ Remove screenshot
  const removeScreenshot = (index) => {
    setFormData(prev => {
      // Revoke object URL to prevent memory leaks
      if (prev.screenshots[index]?.preview) {
        URL.revokeObjectURL(prev.screenshots[index].preview);
      }
      return {
        ...prev,
        screenshots: prev.screenshots.filter((_, i) => i !== index)
      };
    });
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

    setIsUploading(true);

    try {
      const token = localStorage.getItem("token");
      let uploadedScreenshots = [];

      // Upload screenshots first if any
      if (formData.screenshots.length > 0) {
        try {
          for (const screenshot of formData.screenshots) {
            const uploadResult = await uploadTicketScreenshot(screenshot.file);
            if (uploadResult.success) {
              uploadedScreenshots.push(uploadResult.data.url || uploadResult.data.screenshotUrl);
            }
          }
        } catch (uploadError) {
          console.error("Screenshot upload failed:", uploadError);
          alert("Failed to upload screenshots. Creating ticket without images.");
        }
      }

      // Create ticket with uploaded screenshot URLs
      const ticketData = {
        title: formData.title,
        description: formData.description,
        screenshots: uploadedScreenshots,
        messages: [
          {
            content: formData.description,
            sender: "user",
            senderId: currentUser._id,
            attachments: uploadedScreenshots,
          }
        ]
      };

      const result = await createTicket(ticketData, uploadedScreenshots);

      alert("Ticket created successfully!");
      setShowNewTicketForm(false);
      setFormData({ title: "", description: "", screenshots: [] });
      fetchTickets();
    } catch (error) {
      console.error("Error creating ticket:", error);
      if (error.response?.data?.message) {
        alert(`❌ ${error.response.data.message}`);
      } else {
        alert("❌ Failed to create ticket. Please try again.");
      }
    } finally {
      setIsUploading(false);
      // Clean up object URLs
      formData.screenshots.forEach(screenshot => {
        if (screenshot.preview) {
          URL.revokeObjectURL(screenshot.preview);
        }
      });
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

  // Reply State - Enhanced with proper file handling
  const [replyForm, setReplyForm] = useState({
    content: '',
    attachments: [], // Array of file objects with previews
  });
  const [isReplyUploading, setIsReplyUploading] = useState(false);

  // Handle reply screenshot upload - Enhanced version
  const handleReplyScreenshotUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Validate file types
    const invalidFiles = files.filter(file => !file.type.startsWith('image/'));
    if (invalidFiles.length > 0) {
      alert('Please select only image files');
      return;
    }

    // Validate file sizes (max 10MB each)
    const maxSize = 10 * 1024 * 1024;
    const oversizedFiles = files.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      alert('Some files exceed 10MB limit. Please choose smaller images.');
      return;
    }

    // Check total attachments limit (max 3 for replies)
    if (replyForm.attachments.length + files.length > 3) {
      alert('Maximum 3 attachments allowed per reply.');
      return;
    }

    // Create preview URLs and add to reply form
    const newAttachments = files.map(file => ({
      file: file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setReplyForm(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments]
    }));

    // Clear the input
    e.target.value = '';
  };

  const removeReplyScreenshot = (index) => {
    setReplyForm(prev => {
      // Revoke object URL to prevent memory leaks
      if (prev.attachments[index]?.preview) {
        URL.revokeObjectURL(prev.attachments[index].preview);
      }
      return {
        ...prev,
        attachments: prev.attachments.filter((_, i) => i !== index)
      };
    });
  };

  const handleReplyToTicket = async (ticketId) => {
    if (!replyForm.content.trim()) {
      alert("Please enter a reply message.");
      return;
    }

    if (!currentUser?._id) {
      console.warn("User missing or invalid:", currentUser);
      alert("User not found. Please log in again.");
      return;
    }

    setIsReplyUploading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Authentication token missing. Please log in again.");
        return;
      }

      let uploadedAttachments = [];

      // Upload attachments first if any
      if (replyForm.attachments.length > 0) {
        try {
          for (const attachment of replyForm.attachments) {
            const uploadResult = await uploadTicketScreenshot(attachment.file);
            if (uploadResult.success) {
              uploadedAttachments.push(uploadResult.data.url || uploadResult.data.screenshotUrl);
            }
          }
        } catch (uploadError) {
          console.error("Attachment upload failed:", uploadError);
          alert("Failed to upload attachments. Sending reply without images.");
        }
      }

      const res = await axios.post(
        `http://localhost:5000/api/tickets/${ticketId}/reply`,
        {
          content: replyForm.content,
          attachments: uploadedAttachments,
          senderId: currentUser._id,
          sender: currentUser.role,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Reply sent successfully!");
      setReplyForm({ content: '', attachments: [] });
      fetchTickets();
    } catch (error) {
      console.error("Error replying to ticket:", error);
      if (error.response?.data?.message) {
        alert(`❌ ${error.response.data.message}`);
      } else {
        alert("❌ Failed to send reply. Please try again.");
      }
    } finally {
      setIsReplyUploading(false);
      // Clean up object URLs
      replyForm.attachments.forEach(attachment => {
        if (attachment.preview) {
          URL.revokeObjectURL(attachment.preview);
        }
      });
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
                  className="w-full bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Log In to Your Account</span>
                </a>
                
                <a 
                  href="/register" 
                  className="w-full bg-white hover:bg-gray-50 text-green-800 border-2 border-green-800 px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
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
                            Add Screenshots (Optional) - Max 5 images, 10MB each
                          </label>
                          <div className="flex items-center space-x-3">
                            <label className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-lg font-medium cursor-pointer flex items-center space-x-2 transition-colors">
                              <ImageIcon className="w-4 h-4" />
                              <span>Choose Images</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleScreenshotUpload}
                                className="hidden"
                                disabled={isUploading}
                              />
                            </label>
                            {formData.screenshots.length > 0 && (
                              <span className="text-sm text-gray-500">
                                {formData.screenshots.length}/5 images selected
                              </span>
                            )}
                          </div>

                          {/* Added Screenshots */}
                          {formData.screenshots.length > 0 && (
                            <div className="mt-4">
                              <h4 className="text-sm font-medium text-gray-700 mb-3">Selected Screenshots:</h4>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {formData.screenshots.map((screenshot, index) => (
                                  <div key={index} className="relative group">
                                    <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border">
                                      <img 
                                        src={screenshot.preview} 
                                        alt={`Screenshot ${index + 1}`} 
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeScreenshot(index)}
                                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                      disabled={isUploading}
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                                      <p className="truncate">{screenshot.name}</p>
                                    </div>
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
                            disabled={isUploading}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-green-800 hover:bg-green-900 rounded-md flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={isUploading}
                          >
                            {isUploading ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Creating...</span>
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                <span>Submit Ticket</span>
                              </>
                            )}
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

                              {/* Reply Screenshot Upload - Enhanced */}
                              <div className="mt-3">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Attach Images (Optional) - Max 3 images, 10MB each
                                </label>
                                <div className="flex items-center space-x-3">
                                  <label className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-lg font-medium cursor-pointer flex items-center space-x-2 transition-colors">
                                    <ImageIcon className="w-4 h-4" />
                                    <span>Choose Images</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      multiple
                                      onChange={handleReplyScreenshotUpload}
                                      className="hidden"
                                      disabled={isReplyUploading}
                                    />
                                  </label>
                                  {replyForm.attachments.length > 0 && (
                                    <span className="text-sm text-gray-500">
                                      {replyForm.attachments.length}/3 images selected
                                    </span>
                                  )}
                                </div>

                                {/* Added Reply Screenshots */}
                                {replyForm.attachments.length > 0 && (
                                  <div className="mt-4">
                                    <h4 className="text-sm font-medium text-gray-700 mb-3">Selected Images:</h4>
                                    <div className="grid grid-cols-3 gap-3">
                                      {replyForm.attachments.map((attachment, index) => (
                                        <div key={index} className="relative group">
                                          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border">
                                            <img 
                                              src={attachment.preview} 
                                              alt={`Attachment ${index + 1}`} 
                                              className="w-full h-full object-cover"
                                            />
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => removeReplyScreenshot(index)}
                                            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                            disabled={isReplyUploading}
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                                            <p className="truncate">{attachment.name}</p>
                                          </div>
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
                                  className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-md font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                  disabled={isReplyUploading}
                                >
                                  {isReplyUploading ? (
                                    <>
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                      <span>Sending...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Send className="w-4 h-4" />
                                      <span>Send Reply</span>
                                    </>
                                  )}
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