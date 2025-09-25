import axios from "axios";
import React, { useState, useEffect } from "react";
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';
//import { v4 as uuidv4 } from "uuid"; // for dummy _id

export default function Reviews() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [formData, setFormData] = useState({
    userName: "",
    userEmail: "",
    userRole: "",
    reviewText: "",
    rating: 0,
  });
  const [errors, setErrors] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null); // stores review being edited

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  // Fetch reviews from backend
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/reviews/target/system")
      .then((res) => {
        if (res.data.list) {
          setReviews(res.data.list);
        } else {
          setReviews([]);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  // Auto-fill form for logged-in user
  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        userName: currentUser.name,
        userEmail: currentUser.email,
        userRole: currentUser.role,
        profilePic: currentUser.profilePic,
      }));
    }
  }, [currentUser]);

  // Handle input change
  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));

    // Live validation
    setErrors((prev) => {
      const newErrors = { ...prev };

      if (id === "reviewText") {
        if (!value.trim()) {
          newErrors.reviewText = "Review cannot be empty.";
        } else if (value.trim().length < 10) {
          newErrors.reviewText = "Review must be at least 10 characters long.";
        } else {
          delete newErrors.reviewText;
        }
      }

      if (id === "rating") {
        const ratingValue = parseInt(value);
        if (ratingValue < 1 || ratingValue > 5) {
          newErrors.rating = "Rating must be between 1 and 5.";
        } else {
          delete newErrors.rating;
        }
      }

      return newErrors;
    });
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.reviewText.trim()) {
      newErrors.reviewText = "Review cannot be empty.";
    } else if (formData.reviewText.trim().length < 10) {
      newErrors.reviewText = "Review must be at least 10 characters long.";
    }
    if (formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = "Rating must be between 1 and 5.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit review
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const newReview = {
        reviewer: currentUser._id,
        comment: formData.reviewText,
        rating: parseInt(formData.rating),
        targetType: "system",
      };

      const token = localStorage.getItem("token"); // or however you store it

      const res = await axios.post(
        "http://localhost:5000/api/reviews",
        newReview,
        {
          headers: {
            Authorization: `Bearer ${token}`, // or however you store it
          },
        }
      );

      // Add new review to UI
      if (res.data.review) {
        setReviews((prev) => [res.data.review, ...prev]);
      }

      // Reset form
      setFormData({
        userName: currentUser.name,
        userEmail: currentUser.email,
        userRole: currentUser.role,
        reviewText: "",
        rating: 0,
      });
      setErrors({});
      setShowForm(false);
      alert("✅ Thank you for your review!");
    } catch (error) {
      //  console.error(error);

      // Check if backend sent a message
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        alert(`❌ ${error.response.data.message}`); // Shows "You have already reviewed this target"
      } else {
        alert("❌ Error submitting review!");
      }
    }
  };

  // Handle Edit Review
  const handleEditReview = async (reviewId, updatedData) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5000/api/reviews/${reviewId}`,
        updatedData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update review in UI
      setReviews((prev) =>
        prev.map((review) =>
          review._id === reviewId ? { ...review, ...res.data.review } : review
        )
      );

      setEditingReview(null); // exit edit mode
      alert("✅ Review updated successfully!");
    } catch (error) {
      console.error("Edit error:", error);
      alert(`❌ ${error.response?.data?.message || "Failed to update review"}`);
    }
  };

  // Handle Delete Review
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/reviews/${reviewId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Remove from UI
      setReviews((prev) => prev.filter((review) => review._id !== reviewId));
      alert("✅ Review deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert(`❌ ${error.response?.data?.message || "Failed to delete review"}`);
    }
  };

  const calculateAverage = () => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1); // keep 1 decimal place
  };

  const average = calculateAverage();

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-5 h-5 ${
            i <= rating ? "text-yellow-400" : "text-gray-300"
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      );
    }
    return stars;
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "farmer":
        return (
          <svg
            className="w-5 h-5 text-green-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012-2v-1a2 2 0 012-2h1.945M8 15l1-1 1 1m-2-3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case "buyer":
        return (
          <svg
            className="w-5 h-5 text-blue-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
          </svg>
        );
      case "driver":
        return (
          <svg
            className="w-5 h-5 text-purple-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z"
              clipRule="evenodd"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "farmer":
        return "bg-green-100 text-green-800";
      case "buyer":
        return "bg-blue-100 text-blue-800";
      case "driver":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-20">
      {/* Section Header */}
      <div className="text-center mb-16">
        <h2 className="text-3xl font-bold text-green-800 mb-6">
          What Our Users Say
        </h2>
        <p className="text-xl text-gray-600 mb-4 leading-relaxed">
          Hear from farmers, buyers, and drivers who are using SmartAgri to
          transform their businesses and create sustainable agricultural
          connections.
        </p>

        {currentUser && currentUser.role !== "admin" && currentUser.role !== "agriOfficer" && (
          <>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-3 rounded-full font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {showForm ? "Cancel" : "Share Your Experience"}
          </button>

          {/*Reviews Farmers & Drivers*/}
          {currentUser.role === "buyer" && (
            <button
            onClick={() => window.location.href = "/target"} // or use navigate if using React Router
          className="ml-4 bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-3 rounded-full font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          Review Farmers & Drivers
        </button>
          )}
          </>
        )}
      </div>

      {/* Review Form */}
      {showForm && currentUser &&  (
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-16 border border-green-100">
          <div className="flex items-center mb-6">
            <div className="bg-green-100 p-3 rounded-full mr-4">
              <svg
                className="w-6 h-6 text-green-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h4 className="text-2xl font-bold text-gray-800">
              Share Your Experience
            </h4>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="userName"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Your Name
                </label>

                <input
                  type="text"
                  value={formData.userName}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="userEmail"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Your Email
                </label>

                <input
                  type="email"
                  value={formData.userEmail}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="userRole"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Your are a:
                </label>

                <input
                  type="text"
                  value={formData.userRole}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="rating"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Rating *
                </label>
                <select
                  id="rating"
                  value={formData.rating}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="0"></option>
                  <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                  <option value="4">⭐⭐⭐⭐ Very Good</option>
                  <option value="3">⭐⭐⭐ Good</option>
                  <option value="2">⭐⭐ Fair</option>
                  <option value="1">⭐ Poor</option>
                </select>
                {errors.rating && (
                  <p className="text-red-500 text-sm">{errors.rating}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="reviewText"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Your Review *
              </label>

              <textarea
                id="reviewText"
                value={formData.reviewText}
                onChange={handleInputChange}
                placeholder="Share your experience with SmartAgri..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none"
                rows="4"
                // required
              />
              {errors.reviewText && (
                <p className="text-red-500 text-sm">{errors.reviewText}</p>
              )}
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                onClick={handleSubmit}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                disabled={Object.keys(errors).length > 0}
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Review Form */}
      {editingReview && currentUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                Edit Your Review
              </h3>
              <button
                onClick={() => setEditingReview(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
            </div>

            <div className="mb-4 p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Note: Editing will update the "Edited on" date.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleEditReview(editingReview._id, {
                  comment: editingReview.comment,
                  rating: editingReview.rating,
                });
              }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Rating *
                </label>
                <select
                  value={editingReview.rating}
                  onChange={(e) =>
                    setEditingReview({
                      ...editingReview,
                      rating: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500"
                >
                  <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                  <option value="4">⭐⭐⭐⭐ Very Good</option>
                  <option value="3">⭐⭐⭐ Good</option>
                  <option value="2">⭐⭐ Fair</option>
                  <option value="1">⭐ Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Review *
                </label>
                <textarea
                  value={editingReview.comment}
                  onChange={(e) =>
                    setEditingReview({
                      ...editingReview,
                      comment: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 resize-none"
                  rows="4"
                  required
                />
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Display reviews */}
      <div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {reviews.map(
            (review, index) => (
              console.log(`Review #${index} reviewer:`, review.reviewer),
              console.log(`Profile pic value:`, review.reviewer?.profilePic),
              (
                // ... rest of your JSX

                <div
                  key={index}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                >
                  <div className="p-8">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center space-x-4">
                        <img
                          src={review.reviewer?.profilePic }
                          alt={review.reviewer?.name || "User"}
                          className="w-16 h-16 rounded-full object-cover ring-4 ring-green-100"
                          onError={(e) => {
    e.target.src = "/placeholder-avatar.png"; // fallback if image fails
  }}
                        />
                         

                        {/* /> */}
                        <div>
                          <h5 className="font-bold text-lg text-gray-800">
                            {review.reviewer?.name || "Anonymous"}
                          </h5>
                          <div className="flex items-center space-x-2 mt-1">
                            {getRoleIcon(review.reviewer?.role)}
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(
                                review.reviewer?.role
                              )}`}
                            >
                              {review.reviewer?.role.charAt(0).toUpperCase() +
                                review.reviewer?.role.slice(1)}
                            </span>
                          </div>
                        </div>

                      </div>

                      <div className="text-right">
                        <div className="flex space-x-1 mb-2">
                          {renderStars(review.rating)}
                        </div>

                        {/* Dates */}
                        <p className="text-xs text-gray-400 mt-2">
                          {review.updatedAt &&
                          review.updatedAt !== review.createdAt
                            ? `Edited on ${new Date(
                                review.updatedAt
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}`
                            : `Posted on ${new Date(
                                review.createdAt
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}`}
                        </p>
                        {/* <span className="text-sm text-gray-500">{review.date}</span> */}
                      </div>
                    </div>

                    {/* Review Text */}
                    <div className="relative">
                      <div className="absolute top-0 left-0 text-6xl text-green-100 font-serif leading-none">
                        "
                      </div>
                      <p className="text-gray-700 leading-relaxed pl-8 italic">
                        {review.comment}
                      </p>
                      <div className="absolute bottom-0 right-0 text-6xl text-green-100 font-serif leading-none transform rotate-180">
                        "
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          {review.reviewer?.email || "No email"}
                        </span>

                        <div className="flex items-center space-x-3">
                          {/* Verified Badge */}
                          <div className="flex items-center space-x-1 text-green-600">
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span className="text-sm font-medium">
                              Verified User
                            </span>
                          </div>

                          {/* DEBUG: Check ID types and values */}
                          {(() => {
                            const reviewId = review.reviewer?._id;
                            const currentUserId = currentUser?._id;
                            const isMatch =
                              String(reviewId) === String(currentUserId);

                            console.log("---------- DEBUG START ----------");
                            console.log(
                              "Review ID:",
                              reviewId,
                              "| Type:",
                              typeof reviewId
                            );
                            console.log(
                              "Current User ID:",
                              currentUserId,
                              "| Type:",
                              typeof currentUserId
                            );
                            console.log(
                              "Are they equal? (stringified):",
                              isMatch
                            );
                            console.log(
                              "Raw comparison (reviewId === currentUserId):",
                              reviewId === currentUserId
                            );
                            console.log("---------- DEBUG END ----------");

                            return null; // Don't render anything, just log
                          })()}

                          {/* Edit & Delete Buttons (only for own reviews) */}
                          {currentUser &&
                            review.reviewer &&
                            String(review.reviewer._id) ===
                              String(currentUser.id) && (
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => setEditingReview(review)}
                                  className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                                  title="Edit Review"
                                >
                                  ✏️ Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteReview(review._id)}
                                  className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                                  title="Delete Review"
                                >
                                  🗑️ Delete
                                </button>
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            )
          )}
        </div>
      </div>

      {/* Bottom Stats */}
      <div className="mt-16 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-green-700 mb-2">
              {average}
            </div>
            <div className="text-sm text-gray-600">Average Rating</div>
            <div className="flex justify-center mt-2">
              {renderStars(average)}
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-700 mb-2">
              {reviews.length}+
            </div>
            <div className="text-sm text-gray-600">Total Reviews</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-700 mb-2">95%</div>
            <div className="text-sm text-gray-600">Recommend SmartAgri</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-700 mb-2">1000+</div>
            <div className="text-sm text-gray-600">Happy Users</div>
          </div>
        </div>
      </div>
    </div>
  );
}
