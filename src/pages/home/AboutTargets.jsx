import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Footer from "../../components/footer";
import Header from "../../components/header";
import { Send } from "lucide-react";

export default function AboutTargets() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [targets, setTargets] = useState([]); // Farmers & Drivers from backend
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("farmers"); // "farmers", "drivers"
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [sortBy, setSortBy] = useState('default');

  const [formData, setFormData] = useState({
    rating: 0,
    comment: "",
  });

  const [errors, setErrors] = useState({});

  // Load user + fetch data
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    if (!user || !token) {
      alert("Please log in to access this page.");
      window.location.href = "/login";
      return;
    }

    setCurrentUser(user);

    if (user.role === "buyer") {
      Promise.all([fetchTargets(token), fetchAllReviews(token)]).finally(() =>
        setLoading(false)
      );
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch targets when activeTab changes
  useEffect(() => {
    if (currentUser && currentUser.role === "buyer") {
      const token = localStorage.getItem("token");
      if (token) {
        fetchTargets(token);
      }
    }
  }, [activeTab, currentUser]);

  const fetchTargets = async (token) => {
    try {

// 👇 SAFETY CHECK: If no token, don't even try
    if (!token || token === "undefined" || token === "null") {
        console.error("❌ Invalid or missing authentication token:", token);
      
    }else {
  console.log("✅ Valid token:", token);
}

      let endpoint = "farmers";
      if (activeTab === "drivers") {
        endpoint = "drivers";
      }
      
      const res = await axios.get(`http://localhost:5000/api/users/${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data?.success) {
  console.error("❌ Error:", res.data?.message || "Failed to fetch data");
} else {
  console.log("✅ Success:", res.data);
}
      
      // Make sure we're getting an array of users
      const users = Array.isArray(res.data.farmers) ? res.data.farmers : 
                    Array.isArray(res.data.drivers) ? res.data.drivers : 
                    Array.isArray(res.data.users) ? res.data.users : [];
      
      setTargets(users);
    }  catch (err) {
  console.error(`Failed to fetch ${activeTab}:`, err);

  if (err.response) {
    console.error("❌ Server responded with:", err.response.data);
    alert(`🚫 ${err.response.data?.message || "Unknown error"}`);
  } else {
    alert("⚠️ Network error. Please try again.");
  }

  // Optionally redirect to login on auth failure
  if (err.response?.status === 401 || err.response?.status === 400) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
}
  };

  // const fetchAllReviews = async (token) => {
  //   try {
  //     const res = await axios.get("http://localhost:5000/api/reviews", {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     setReviews(res.data.list || []);
  //   } catch (err) {
  //     console.error("Failed to fetch reviews:", err);
  //   }
  // };

  const fetchAllReviews = async (token) => {
  try {
    const res = await axios.get("http://localhost:5000/api/reviews", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const normalizedReviews = (res.data.list || []).map(review => ({
      ...review,
      // Always make targetId a string
      targetId: typeof review.targetId === 'object'
        ? String(review.targetId._id)
        : String(review.targetId),
      // Always lowercase targetType for consistency
      targetType: String(review.targetType).toLowerCase(),
    }));

    setReviews(normalizedReviews);
  } catch (err) {
    console.error("Failed to fetch reviews:", err);
  }
};

  // Filter and sort targets based on active tab, search, and sort option
  const filteredTargets = useMemo(() => {
    // First filter by tab and search
    let filtered = targets.filter((target) => {
      // Apply tab filter
      if (activeTab === "farmers" && target.role !== "farmer") return false;
      if (activeTab === "drivers" && target.role !== "driver") return false;

      // Apply search filter
      return (
        target.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        target.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });

    // Then apply sorting
    if (sortBy === 'highest-rating') {
      // Since targets don't have ratings directly, we need to calculate average rating
      // from their reviews
      filtered = filtered.sort((a, b) => {
        // Get reviews for target a
        const reviewsForA = reviews.filter(
          review => review.targetId === a._id && review.targetType === a.role
        );
        // Calculate average rating for target a
        const avgRatingA = reviewsForA.length > 0 
          ? reviewsForA.reduce((sum, review) => sum + review.rating, 0) / reviewsForA.length 
          : 0;
        
        // Get reviews for target b
        const reviewsForB = reviews.filter(
          review => review.targetId === b._id && review.targetType === b.role
        );
        // Calculate average rating for target b
        const avgRatingB = reviewsForB.length > 0 
          ? reviewsForB.reduce((sum, review) => sum + review.rating, 0) / reviewsForB.length 
          : 0;
        
        // Sort by highest rating first
        return avgRatingB - avgRatingA;
      });
    }
    
    // For default sorting, sort by name
    if (sortBy === 'default') {
      filtered = filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    return filtered;
  }, [targets, searchTerm, activeTab, sortBy, reviews]);

  // Get reviews for selected target
  // const selectedTargetReviews = useMemo(() => {
  //   if (!selectedTarget) return [];
  //   return reviews.filter(
  //     (review) =>
  //      String(review.targetId?._id || review.targetId) === String(selectedTarget._id) &&
  //     String(review.targetType).toLowerCase() === String(selectedTarget.role).toLowerCase()
  //   );
  // }, [reviews, selectedTarget]);
  const selectedTargetReviews = useMemo(() => {
  if (!selectedTarget) return [];

  return reviews.filter((review) => {
    // Extract targetId whether it's a string or an object
    const reviewTargetId = String(
      typeof review.targetId === 'object' && review.targetId !== null
        ? review.targetId._id
        : review.targetId
    );

    const selectedTargetId = String(selectedTarget._id);

    // Ensure targetType matches (case-insensitive)
    const targetTypeMatch =
      String(review.targetType).toLowerCase() ===
      String(selectedTarget.role).toLowerCase();

    return reviewTargetId === selectedTargetId && targetTypeMatch;
  });
}, [reviews, selectedTarget]);

  // Calculate statistics for active tab (only farmers and drivers)
  const stats = useMemo(() => {
    // Filter out system reviews
    const nonSystemReviews = reviews.filter(
      (review) =>
        review.targetType === "farmer" || review.targetType === "driver"
    );

    const filteredReviews = nonSystemReviews.filter((review) => {
      if (activeTab === "farmers") return review.targetType === "farmer";
      if (activeTab === "drivers") return review.targetType === "driver";
      return true;
    });

    const totalReviews = filteredReviews.length;
    const averageRating =
      totalReviews > 0
        ? (
            filteredReviews.reduce((sum, review) => sum + review.rating, 0) /
            totalReviews
          ).toFixed(1)
        : "0";

    const farmerReviews = nonSystemReviews.filter(
      (r) => r.targetType === "farmer"
    ).length;
    const driverReviews = nonSystemReviews.filter(
      (r) => r.targetType === "driver"
    ).length;

    return {
      totalReviews,
      averageRating,
      farmerReviews,
      driverReviews,
    };
  }, [reviews, activeTab]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => {
      const newErrors = { ...prev };

      if (field === "comment") {
        if (!value || value.trim().length < 10) {
          newErrors.comment = "Review must be at least 10 characters long.";
        } else {
          delete newErrors.comment;
        }
      }

      if (field === "rating") {
        if (!value || value < 1 || value > 5) {
          newErrors.rating = "Rating must be between 1 and 5.";
        } else {
          delete newErrors.rating;
        }
      }

      return newErrors;
    });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!selectedTarget || !currentUser) return;

    const newErrors = {};
    if (!formData.comment.trim() || formData.comment.trim().length < 10) {
      newErrors.comment = "Review must be at least 10 characters long.";
    }
    if (formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = "Rating must be between 1 and 5.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication expired. Please log in again.");
      return;
    }

    try {
      const newReviewData = {
        reviewer: currentUser._id,
        comment: formData.comment,
        rating: formData.rating,
        targetType: selectedTarget.role,
        targetId: selectedTarget._id,
      };

      const res = await axios.post(
        "http://localhost:5000/api/reviews",
        newReviewData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setReviews((prev) => [res.data.review, ...prev]);
      setFormData({
        rating: 0,
        comment: "",
      });
      setErrors({});
      setShowForm(false);
      alert("✅ Review submitted successfully!");
    } catch (error) {
      alert(`❌ ${error.response?.data?.message || "Failed to submit review"}`);
    }
  };

  const handleUpdateReview = async (updatedReview) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication expired. Please log in again.");
      return;
    }

    try {
      const res = await axios.put(
        `http://localhost:5000/api/reviews/${updatedReview._id}`,
        {
          comment: updatedReview.comment,
          rating: updatedReview.rating,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setReviews((prev) =>
        prev.map((review) =>
          review._id === updatedReview._id ? { ...res.data.review } : review
        )
      );
      setEditingReview(null);
      alert("✅ Review updated successfully!");
    } catch (error) {
      alert(`❌ ${error.response?.data?.message || "Failed to update review"}`);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication expired. Please log in again.");
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setReviews((prev) => prev.filter((review) => review._id !== reviewId));
      alert("✅ Review deleted successfully!");
    } catch (error) {
      alert(`❌ ${error.response?.data?.message || "Failed to delete review"}`);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`text-xl ${
            i <= rating ? "text-yellow-400" : "text-gray-300"
          }`}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen w-full">
      <Header />
      <div className="w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white">
        {/* Hero Section with Background Pattern */}
        <section className="py-20 px-4 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-10 w-20 h-20 bg-green-600 rounded-full"></div>
            <div className="absolute top-32 right-20 w-16 h-16 bg-green-400 rounded-full"></div>
            <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-green-500 rounded-full"></div>
          </div>

          <div className="max-w-6xl mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold text-green-800 mb-6">
              Review Farmers & Drivers
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Share your experience with farmers and drivers in our SmartAgri
              community. Help others make informed decisions by reading and
              writing honest reviews.
            </p>

            {/* Decorative Elements */}
            <div className="flex justify-center items-center space-x-4 mt-8">
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-green-800"></div>
              <div className="w-3 h-3 bg-green-800 rounded-full"></div>
              <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-green-800"></div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 pb-20">
          {/* Statistics */}
          {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-green-700 mb-2">{stats.averageRating}</div>
              <div className="text-sm text-gray-600 mb-2">Average Rating</div>
              <div className="flex justify-center">
                {renderStars(Math.round(parseFloat(stats.averageRating)))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-blue-700 mb-2">{stats.totalReviews}</div>
              <div className="text-sm text-gray-600">Total Reviews</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-green-700 mb-2">{stats.farmerReviews}</div>
              <div className="text-sm text-gray-600">Farmer Reviews</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-purple-700 mb-2">{stats.driverReviews}</div>
              <div className="text-sm text-gray-600">Driver Reviews</div>
            </div>
          </div> */}

          {/* Tabs */}
          <div className="mb-8">
            <div className="flex w-full bg-gray-100 rounded-lg p-1">
              {/* Farmers Tab */}
              <button
                onClick={() => setActiveTab("farmers")}
                className={`flex-1 py-3 text-lg font-medium rounded-md transition-all ${
                  activeTab === "farmers"
                    ? "bg-white text-green-800 shadow-sm border-2 border-green-800"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                🌾 Farmers
              </button>

              {/* Drivers Tab */}
              <button
                onClick={() => setActiveTab("drivers")}
                className={`flex-1 py-3 text-lg font-medium rounded-md transition-all ${
                  activeTab === "drivers"
                    ? "bg-white text-green-800 shadow-sm border-2 border-green-800"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                🚚 Drivers
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Panel - Search and Targets */}
            <div className="lg:col-span-2 space-y-6">
              {/* Search Controls */}
              <div className="bg-white rounded-lg shadow-sm border border-green-100 p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder={`Search ${
                        activeTab === "farmers" ? "farmers" : "drivers"
                      } by name...`}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                    />
                  </div>
                  <div className="w-full sm:w-48">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                    >
                      <option value="default">Default Order</option>
                      <option value="highest-rating">Highest Rating</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Targets Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredTargets.map((target) => {
                  // Calculate average rating for this target
                  const targetReviews = reviews.filter(
                    review => review.targetId === target._id && review.targetType === target.role
                  );
                  const avgRating = targetReviews.length > 0 
                    ? targetReviews.reduce((sum, review) => sum + review.rating, 0) / targetReviews.length 
                    : 0;
                  
                  return (
                    <div
                      key={target._id}
                      className={`bg-white rounded-lg shadow-sm border cursor-pointer transition-all duration-200 hover:shadow-md ${
                        selectedTarget?._id === target._id
                          ? "ring-2 ring-green-500 bg-green-50 border-green-500"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedTarget(target)}
                    >
                      <div className="p-6">
                        <div className="flex items-center space-x-4">
                          <img
                            src={target.profilePic || "/placeholder-avatar.png"}
                            alt={target.name}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-900">
                              {target.name}
                            </h3>
                            <div className="flex items-center space-x-2 mt-2">
                              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full font-medium">
                                {target.role.charAt(0).toUpperCase() +
                                  target.role.slice(1)}
                              </span>
                              {/* {targetReviews.length > 0 && (
                                <div className="flex items-center">
                                  <span className="ml-2 text-sm text-gray-600">
                                    {avgRating.toFixed(1)} ★ ({targetReviews.length})
                                  </span>
                                </div>
                              )} */}

                              {targetReviews.length > 0 ? (
  <div className="flex flex-col mt-1">
    {/* Line 1: Stars + Rating */}
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`text-base ${
            star <= Math.floor(avgRating)
              ? "text-yellow-400"
              : "text-gray-300"
          }`}
        >
          ★
        </span>
      ))}
      <span className="text-sm font-bold text-gray-800 ml-1">
        {avgRating.toFixed(1)}
      </span>
    </div>
    {/* Line 2: Review count */}
    <span className="text-xs text-gray-500">
      ({targetReviews.length} {targetReviews.length === 1 ? "review" : "reviews"})
    </span>
  </div>
) : (
  <div className="flex flex-col mt-1">
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="text-base text-gray-300">★</span>
      ))}
      <span className="text-sm text-gray-500 ml-1">No rating yet</span>
    </div>
  </div>
)}
                                           </div>
                            {target.location && (
                              <p className="text-sm text-gray-500 mt-1">
                                {target.location}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredTargets.length === 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-green-100 p-8 text-center">
                  <p className="text-gray-500">
                    No {activeTab === "farmers" ? "farmers" : "drivers"} found
                    matching your search.
                  </p>
                </div>
              )}
            </div>

            {/* Right Panel - Selected Target Reviews */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-green-100 sticky top-6">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-green-800">
                    {selectedTarget
                      ? `${selectedTarget.name}'s Reviews`
                      : `Select a ${
                          activeTab === "farmers" ? "farmer" : "driver"
                        } to view or write reviews`}
                  </h2>
                </div>
                <div className="p-6">
                  {selectedTarget ? (
                    <div className="space-y-6">
                      {/* Selected Target Summary */}
                      <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                        <img
                          src={
                            selectedTarget.profilePic ||
                            "/placeholder-avatar.png"
                          }
                          alt={selectedTarget.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {selectedTarget.name}
                          </h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                              {selectedTarget.role.charAt(0).toUpperCase() +
                                selectedTarget.role.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Write Review Button */}
                      <button
                        onClick={() => setShowForm(true)}
                        className="w-full py-3 px-4 bg-green-800 hover:bg-green-700 text-white font-medium rounded-md transition-colors flex items-center justify-center space-x-2"
                      >
                       
                        <Send className="w-5 h-5" />
                        <span>Write a Review for {selectedTarget.name}</span>
                      </button>

                      {/* Reviews List */}
                      {selectedTargetReviews.length > 0 ? (
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                            Reviews ({selectedTargetReviews.length})
                          </h3>
                          {selectedTargetReviews.map((review) => (
                            <div
                              key={review._id}
                              className="border-l-4 border-green-200 pl-4 py-3"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                  <div className="flex items-center">
                                    {renderStars(review.rating)}
                                  </div>
                                  <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full">
                                    {review.rating}/5
                                  </span>
                                </div>
                                <div className="flex flex-col items-end text-xs text-gray-500">
  <span>{formatDate(review.createdAt)}</span>
  {new Date(review.updatedAt) > new Date(review.createdAt) && (
    <span className="text-amber-600 font-medium">(Edited {formatDate(review.updatedAt)})</span>
  )}
</div>
                              </div>
                              <p className="text-sm text-gray-700 mb-2 italic">
                                "{review.comment}"
                              </p>
                              <p className="text-xs text-gray-600">
                                - {review.reviewer?.name || "Anonymous User"}
                              </p>
                              {/* {currentUser &&
  (review.reviewer?._id === currentUser._id ||
   review.reviewer === currentUser.id) && ( */}

     {currentUser &&
                            review.reviewer &&
                            String(review.reviewer._id) ===
                              String(currentUser.id) && (

                            //   {currentUser &&
                            //     review.reviewer?._id === currentUser._id && (
                                  <div className="flex items-center space-x-3 mt-2">
                                    <button
                                      onClick={() => setEditingReview(review)}
                                      className="text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors"
                                    >
                                      ✏️ Edit
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDeleteReview(review._id)
                                      }
                                      className="text-red-600 hover:text-red-800 text-xs font-medium transition-colors"
                                    >
                                      🗑️ Delete
                                    </button>
                                  </div>
                                )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 bg-gray-50 rounded-lg">
                          <p className="text-gray-500">
                            No reviews yet for {selectedTarget.name}.
                          </p>
                          <p className="text-sm text-gray-400 mt-2">
                            Be the first to leave a review!
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-gray-400 mb-4">
                        <svg
                          className="w-16 h-16 mx-auto"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                          />
                        </svg>
                      </div>
                      <p className="text-gray-500 text-sm">
                        Click on a{" "}
                        {activeTab === "farmers" ? "farmer" : "driver"} profile
                        to view their reviews and ratings
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Write Review Modal */}
          {showForm && selectedTarget && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-green-100">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-green-800">
                      Write a Review for {selectedTarget.name}
                    </h2>
                    <button
                      onClick={() => setShowForm(false)}
                      className="text-gray-500 hover:text-gray-700 text-2xl"
                    >
                      &times;
                    </button>
                  </div>

                  <form onSubmit={handleSubmitReview} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Name
                        </label>
                        <input
                          type="text"
                          value={currentUser?.name || ""}
                          readOnly
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Email
                        </label>
                        <input
                          type="email"
                          value={currentUser?.email || ""}
                          readOnly
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rating *
                      </label>
                      <select
                        value={formData.rating}
                        onChange={(e) =>
                          handleInputChange("rating", parseInt(e.target.value))
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                      >
                        <option value="0">Select rating</option>
                        <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                        <option value="4">⭐⭐⭐⭐ Very Good</option>
                        <option value="3">⭐⭐⭐ Good</option>
                        <option value="2">⭐⭐ Fair</option>
                        <option value="1">⭐ Poor</option>
                      </select>
                      {errors.rating && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.rating}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Review *
                      </label>
                      <textarea
                        value={formData.comment}
                        onChange={(e) =>
                          handleInputChange("comment", e.target.value)
                        }
                        placeholder="Share your experience..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 resize-vertical"
                        rows="5"
                      />
                      {errors.comment && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.comment}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-end space-x-4">
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={Object.keys(errors).length > 0}
                        className="bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                      >
                        <Send className="w-5 h-5" />
                        <span>Submit Review</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Edit Review Modal */}
          {editingReview && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-green-100">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-green-800">
                      Edit Your Review
                    </h2>
                    <button
                      onClick={() => setEditingReview(null)}
                      className="text-gray-500 hover:text-gray-700 text-2xl"
                    >
                      &times;
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleUpdateReview(editingReview);
                    }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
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
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                      >
                        <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                        <option value="4">⭐⭐⭐⭐ Very Good</option>
                        <option value="3">⭐⭐⭐ Good</option>
                        <option value="2">⭐⭐ Fair</option>
                        <option value="1">⭐ Poor</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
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
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 resize-vertical"
                        rows="5"
                        required
                      />
                    </div>

                    <div className="flex justify-end space-x-4">
                      <button
                        type="button"
                        onClick={() => setEditingReview(null)}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                      >
                        <Send className="w-5 h-5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}