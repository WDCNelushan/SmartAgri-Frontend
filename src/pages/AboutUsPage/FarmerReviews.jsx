import { useState } from 'react';
import Footer from "../../components/footer";
import Header from "../../components/header";
import ReviewList from "../../components/AboutUs/ReviewList";
import ReviewForm from "../../components/AboutUs/ReviewForm";


const FarmerReviews = () => {
  // Mock initial data
  const [reviews, setReviews] = useState([
    {
      id: 1,
      farmerName: "John Smith",
      reviewerName: "Sarah Johnson",
      rating: 5,
      comment: "Excellent organic vegetables! John's produce is always fresh and his farming practices are sustainable. Highly recommend his tomatoes and lettuce.",
      location: "Springfield, IL",
      date: "2024-01-15T10:30:00Z"
    },
    {
      id: 2,
      farmerName: "Maria Garcia",
      reviewerName: "Mike Chen",
      rating: 4,
      comment: "Great variety of fruits and vegetables. Maria is very knowledgeable about her crops and provides excellent customer service. The strawberries were amazing!",
      location: "Fresno, CA",
      date: "2024-01-10T14:20:00Z"
    },
    {
      id: 3,
      farmerName: "Robert Wilson",
      reviewerName: "Emily Davis",
      rating: 5,
      comment: "Best dairy products in the area! Robert's farm-fresh milk and cheese are outstanding. The cows are well-cared for and you can taste the quality.",
      location: "Madison, WI",
      date: "2024-01-08T09:15:00Z"
    }
  ]);

  const [sortBy, setSortBy] = useState('date');
  const [showForm, setShowForm] = useState(false);

  const handleSubmitReview = async (newReview) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setReviews(prev => [newReview, ...prev]);
    setShowForm(false);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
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
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              {showForm ? 'Cancel' : 'Write Review'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Review Form */}
          <div className="lg:col-span-1">
            {showForm && (
              <div className="sticky top-8">
                <ReviewForm onSubmitReview={handleSubmitReview} />
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className={`${showForm ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            {/* Sort Controls */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label htmlFor="sort" className="text-sm font-medium text-gray-700">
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

            <ReviewList reviews={reviews} sortBy={sortBy} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FarmerReviews;