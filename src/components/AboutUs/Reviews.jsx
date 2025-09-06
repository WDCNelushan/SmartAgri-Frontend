import React, { useState } from 'react';

export default function Reviews() {
  const [reviews, setReviews] = useState([
    {
      name: "John Doe",
      role: "farmer",
      email: "johndoe@example.com",
      text: "SmartAgri has transformed how I sell my produce. I'm now connected directly with buyers and get fair prices for my crops. The platform is easy to use and the support team is excellent.",
      date: "August 15, 2023",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
    },
    {
      name: "Maria Garcia",
      role: "buyer",
      email: "maria@example.com",
      text: "As a restaurant owner, finding fresh, local produce was always a challenge. SmartAgri has made it incredibly easy to connect with local farmers and ensure quality ingredients for my customers.",
      date: "August 10, 2023",
      rating: 5,
      avatar: "/images/Driver.jpg"
    },
    {
      name: "Robert Smith",
      role: "driver",
      email: "rsmith@example.com",
      text: "The driver app is intuitive and helps me optimize my routes. I've increased my earnings by 30% since joining SmartAgri. The payment system is reliable and transparent.",
      date: "August 5, 2023",
      rating: 4,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
    },
    {
      name: "Emily Johnson",
      role: "buyer",
      email: "emilyj@example.com",
      text: "The quality of produce I receive through SmartAgri is consistently excellent. The convenience of having it delivered directly to my store is a game-changer for my business.",
      date: "August 1, 2023",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
    }
  ]);

  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userRole: 'farmer',
    reviewText: '',
    rating: 5
  });

  const [showForm, setShowForm] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [id]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.userName && formData.userEmail && formData.reviewText) {
      const newReview = {
        name: formData.userName,
        role: formData.userRole,
        email: formData.userEmail,
        text: formData.reviewText,
        date: "Just now",
        rating: parseInt(formData.rating),
        avatar: `https://ui-avatars.com/api/?name=${formData.userName}&background=16a34a&color=fff`
      };
      
      setReviews(prevReviews => [newReview, ...prevReviews]);
      
      setFormData({
        userName: '',
        userEmail: '',
        userRole: 'farmer',
        reviewText: '',
        rating: 5
      });
      
      setShowForm(false);
      alert('Thank you for your review! It has been submitted successfully.');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-5 h-5 ${i <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      );
    }
    return stars;
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'farmer':
        return (
          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012-2v-1a2 2 0 012-2h1.945M8 15l1-1 1 1m-2-3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        );
      case 'buyer':
        return (
          <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
          </svg>
        );
      case 'driver':
        return (
          <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'farmer':
        return 'bg-green-100 text-green-800';
      case 'buyer':
        return 'bg-blue-100 text-blue-800';
      case 'driver':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
          Hear from farmers, buyers, and drivers who are using SmartAgri to transform their businesses and create sustainable agricultural connections.
        </p>
        
        {/* Add Review Button */}
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-3 rounded-full font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          {showForm ? 'Cancel' : 'Share Your Experience'}
        </button>
      </div>
      
      {/* Review Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-16 border border-green-100">
          <div className="flex items-center mb-6">
            <div className="bg-green-100 p-3 rounded-full mr-4">
              <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
              </svg>
            </div>
            <h4 className="text-2xl font-bold text-gray-800">Share Your Experience</h4>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="userName" className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Name *
                </label>
                <input 
                  type="text" 
                  id="userName" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter your full name"
                  value={formData.userName}
                  onChange={handleInputChange}
                  required 
                />
              </div>
              <div>
                <label htmlFor="userEmail" className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Email *
                </label>
                <input 
                  type="email" 
                  id="userEmail" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter your email address"
                  value={formData.userEmail}
                  onChange={handleInputChange}
                  required 
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="userRole" className="block text-sm font-semibold text-gray-700 mb-2">
                  You are a: *
                </label>
                <select 
                  id="userRole"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  value={formData.userRole}
                  onChange={handleInputChange}
                >
                  <option value="farmer">🌱 Farmer</option>
                  <option value="buyer">🛒 Buyer</option>
                  <option value="driver">🚛 Driver</option>
                </select>
              </div>
              <div>
                <label htmlFor="rating" className="block text-sm font-semibold text-gray-700 mb-2">
                  Rating *
                </label>
                <select 
                  id="rating"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  value={formData.rating}
                  onChange={handleInputChange}
                >
                  <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                  <option value="4">⭐⭐⭐⭐ Very Good</option>
                  <option value="3">⭐⭐⭐ Good</option>
                  <option value="2">⭐⭐ Fair</option>
                  <option value="1">⭐ Poor</option>
                </select>
              </div>
            </div>
            
            <div>
              <label htmlFor="reviewText" className="block text-sm font-semibold text-gray-700 mb-2">
                Your Review *
              </label>
              <textarea 
                id="reviewText" 
                rows="4" 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none"
                placeholder="Share your experience with SmartAgri..."
                value={formData.reviewText}
                onChange={handleInputChange}
                required
              ></textarea>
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
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Reviews Display */}
      <div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {reviews.map((review, index) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="p-8">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={review.avatar} 
                      alt={review.name}
                      className="w-16 h-16 rounded-full object-cover ring-4 ring-green-100"
                    />
                    <div>
                      <h5 className="font-bold text-lg text-gray-800">{review.name}</h5>
                      <div className="flex items-center space-x-2 mt-1">
                        {getRoleIcon(review.role)}
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(review.role)}`}>
                          {review.role.charAt(0).toUpperCase() + review.role.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex space-x-1 mb-2">
                      {renderStars(review.rating)}
                    </div>
                    <span className="text-sm text-gray-500">{review.date}</span>
                  </div>
                </div>
                
                {/* Review Text */}
                <div className="relative">
                  <div className="absolute top-0 left-0 text-6xl text-green-100 font-serif leading-none">"</div>
                  <p className="text-gray-700 leading-relaxed pl-8 italic">
                    {review.text}
                  </p>
                  <div className="absolute bottom-0 right-0 text-6xl text-green-100 font-serif leading-none transform rotate-180">"</div>
                </div>
                
                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{review.email}</span>
                    <div className="flex items-center space-x-1 text-green-600">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span className="text-sm font-medium">Verified User</span>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-green-700 mb-2">4.8</div>
            <div className="text-sm text-gray-600">Average Rating</div>
            <div className="flex justify-center mt-2">
              {renderStars(4.8)}
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-700 mb-2">{reviews.length}+</div>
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