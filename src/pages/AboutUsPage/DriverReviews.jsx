

import axios from "axios";
import React, { useState, useEffect } from "react";
import Footer from "../../components/footer";
import Header from "../../components/header";

export default function DriverReviews() {
  const [currentUser, setCurrentUser] = useState(null);
  const [sortBy, setSortBy] = useState("date");
  const [reviews, setReviews] = useState([]);

  // Load logged-in user
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
     console.log("🔍 Loaded user from localStorage:", user); // 👈 ADD THIS
  console.log("🔑 Token:", token);

    if (!user || !token) {
      alert("Please log in to view your reviews.");
      window.location.href = "/login";
      return;
    }

    if (user.role !== "driver") {
      alert("Only drivers can view this page.");
      window.location.href = "/";
      return;
    }

    setCurrentUser(user);
  }, []);

  // Fetch reviews for logged-in driver
  useEffect(() => {
    // if (!currentUser?._id) return;
    const userId = currentUser?._id || currentUser?.id;
  if (!userId) {
    console.log("⚠️ No user ID found in currentUser:", currentUser);
    return;
  }


    console.log("🚀 Fetching reviews for driver ID:", currentUser._id);

    axios
      .get(`http://localhost:5000/api/reviews/target/driver/${userId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        if (res.data.list) {
          setReviews(res.data.list);
        } else {
          setReviews([]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch reviews:", err);
        setReviews([]);
      });
  }, [currentUser]);

  const calculateAverage = () => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const average = calculateAverage();

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-5 h-5 ${i <= rating ? "text-yellow-400" : "text-gray-300"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      );
    }
    return stars;
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Header />

      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🚚 My Reviews
              </h1>
              <p className="text-gray-600 mt-2">
                See what buyers are saying about you.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <label htmlFor="sort" className="text-sm font-medium text-gray-700">
              Sort by:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={handleSortChange}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="date">Most Recent</option>
              <option value="rating">Highest Rating</option>
            </select>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <h3 className="text-xl font-medium text-gray-900 mb-2">No reviews yet</h3>
            <p className="text-gray-500">Buyers will leave reviews after completing transactions with you.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {reviews
              .sort((a, b) => {
                if (sortBy === "date") {
                  return new Date(b.createdAt) - new Date(a.createdAt);
                } else if (sortBy === "rating") {
                  return b.rating - a.rating;
                }
                return 0;
              })
              .map((review, index) => (
                <div
                  key={review._id || index}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                >
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center space-x-4">
                        <img
                          src={review.reviewer?.profilePic }
                          alt={review.reviewer?.name || "User"}
                          className="w-16 h-16 rounded-full object-cover ring-4 ring-green-100"
                          onError={(e) => {
                            e.target.src = "/placeholder-avatar.png";
                          }}
                        />
                        <div>
                          <h5 className="font-bold text-lg text-gray-800">
                            {review.reviewer?.name || "Anonymous"}
                          </h5>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                              Buyer
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="flex space-x-1 mb-2">
                          {renderStars(review.rating)}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                          {review.updatedAt && review.updatedAt !== review.createdAt
                            ? `Edited on ${new Date(review.updatedAt).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}`
                            : `Posted on ${new Date(review.createdAt).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}`}
                        </p>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute top-0 left-0 text-6xl text-green-100 font-serif leading-none">"</div>
                      <p className="text-gray-700 leading-relaxed pl-8 italic">"{review.comment}"</p>
                      <div className="absolute bottom-0 right-0 text-6xl text-green-100 font-serif leading-none transform rotate-180">"</div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          {review.reviewer?.email || "No email"}
                        </span>
                        <div className="flex items-center space-x-1 text-green-600">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium">Verified User</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Bottom Stats */}
        <div className="mt-16 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8">
          <div className="flex justify-center gap-56 text-center">
            <div>
              <div className="text-3xl font-bold text-green-700 mb-2">{average}</div>
              <div className="text-sm text-gray-600">Average Rating</div>
              <div className="flex justify-center mt-2">{renderStars(average)}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-700 mb-2">{reviews.length}+</div>
              <div className="text-sm text-gray-600">Total Reviews</div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

