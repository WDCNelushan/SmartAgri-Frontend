import ReviewCard from "./ReviewCard";

const ReviewList = ({ reviews, sortBy = 'date' }) => {
  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return b.rating - a.rating;
      case 'date':
        return new Date(b.date) - new Date(a.date);
      case 'farmer':
        return a.farmerName.localeCompare(b.farmerName);
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Farmer Reviews ({reviews.length})
            </h2>
            <p className="text-gray-600 mt-1">
              Average Rating: {averageRating}/5 ⭐
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-green-600">
              {averageRating}
            </div>
            <div className="text-sm text-gray-500">
              out of 5
            </div>
          </div>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🌾</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No reviews yet
          </h3>
          <p className="text-gray-500">
            Be the first to share your experience with a farmer!
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {sortedReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewList;