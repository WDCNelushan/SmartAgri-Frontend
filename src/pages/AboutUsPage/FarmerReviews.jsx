import axios from "axios";
import React, { useState, useEffect } from "react";
import Footer from "../../components/footer";
import Header from "../../components/header";
import Reviews from "../../components/AboutUs/Reviews";



export default function FarmerReviews() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [formData, setFormData] = useState({
    userName: "",
    userEmail: "",
    userRole: "",
    reviewText: "",
    rating: 5,
  });

  const [sortBy, setSortBy] = useState("date");

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const [errors, setErrors] = useState({});
  const [showForm, setShowForm] = useState(false);

  // Simulate logged-in user
  useEffect(() => {
    setCurrentUser({
      // _id: uuidv4(), // dummy ObjectId for testing
      //name: "John Doe",
      //email: "johndoe@example.com",
      //role: "farmer",
    });
  }, []);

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

  // Fetch reviews from backend
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/reviews/target/farmer")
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
        targetType: "farmer",
      };

      const res = await axios.post(
        "http://localhost:5000/api/reviews/target/farmer",
        newReview
      );

      // Add new review to UI
      if (res.data.review) {
        setReviews((prev) => [res.data.review, ...prev]);
      }

      // Reset form
      setFormData({
        userName: currentUser.name,
        userEmail: currentUser.email,
        reviewText: "",
        rating: 5,
      });
      setErrors({});
      setShowForm(false);
      alert("✅ Thank you for your review!");
    } catch (error) {
      console.error(error);
      alert("❌ Error submitting review!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Header />
     
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🌾 My Reviews
              </h1>
              <p className="text-gray-600 mt-2">
                Share and discover experiences..
              </p>
            </div>
            {currentUser && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-3 rounded-full font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                {showForm ? "Cancel" : "Share Your Experience"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-8"> */}
        {/* Review Form */}
        {/* <div className="lg:col-span-1">
            {showForm && (
              <div className="sticky top-8">
                <ReviewForm onSubmitReview={handleSubmitReview} />
              </div>
            )}
          </div> */}

        {/* Review Form */}
        {showForm && currentUser && (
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
                  required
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
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                  disabled={Object.keys(errors).length > 0}
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Reviews List */}
        {/* <div className={`${showForm ? "lg:col-span-2" : "lg:col-span-3"}`}> */}
          {/* Sort Controls */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <label
                htmlFor="sort"
                className="text-sm font-medium text-gray-700"
              >
                Sort by:
              </label>
              <select
                id="sort"
                value={sortBy}
                onChange={handleSortChange}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="date">Most Recent</option>
                <option value="rating">Highest Rating</option>
                <option value="farmer">Farmer Name</option>
              </select>
            </div>
          </div>

          {/* Display reviews */}
          <div className={`${showForm ? "lg:col-span-2" : "lg:col-span-3"}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {reviews
                .sort((a, b) => {
                  if (sortBy === "date") {
                    return new Date(b.createdAt) - new Date(a.createdAt);
                  } else if (sortBy === "rating") {
                    return b.rating - a.rating;
                  } else if (sortBy === "farmer") {
                    return (a.reviewer?.name || "").localeCompare(
                      b.reviewer?.name || ""
                    );
                  }
                  return 0;
                })
                .map((review, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                  >
                    <div className="p-8">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center space-x-4">
                          <img
                            src={review.reviewer?.profilePic}
                            alt={review.reviewer?.name}
                            className="w-16 h-16 rounded-full object-cover ring-4 ring-green-100"
                          />
                          <div>
                            <h5 className="font-bold text-lg text-gray-800">
                              {review.reviewer?.name || "Anonymous"}
                            </h5>
                            
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="flex space-x-1 mb-2">
                            {renderStars(review.rating)}
                          </div>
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
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Bottom Stats */}
<div className="mt-16 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8">
  <div className="flex justify-center gap-56 text-center">
    {/* Average Rating */}
    <div>
      <div className="text-3xl font-bold text-green-700 mb-2">{average}</div>
      <div className="text-sm text-gray-600">Average Rating</div>
      <div className="flex justify-center mt-2">{renderStars(average)}</div>
    </div>

    {/* Total Reviews */}
    <div>
      <div className="text-3xl font-bold text-green-700 mb-2">
        {reviews.length}+
      </div>
      <div className="text-sm text-gray-600">Total Reviews</div>
    </div>
  </div>
</div>


         




   






          {/* <ReviewList reviews={reviews} sortBy={sortBy} /> */}
        {/* </div> */}
        {/* </div> */}
      </main>

      <Footer />
    </div>
  );
}
