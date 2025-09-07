import StarRating from "./StarRating";

const ReviewCard = ({ review }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {review.farmerName}
          </h3>
          <p className="text-sm text-gray-500">
            Reviewed by {review.reviewerName}
          </p>
        </div>
        <div className="text-right">
          <StarRating rating={review.rating} readonly={true} />
          <p className="text-xs text-gray-400 mt-1">
            {formatDate(review.date)}
          </p>
        </div>
      </div>
      
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed">
          {review.comment}
        </p>
      </div>
      
      {review.location && (
        <div className="flex items-center text-sm text-gray-500">
          <span className="mr-1">📍</span>
          <span>{review.location}</span>
        </div>
      )}
    </div>
  );
};

export default ReviewCard;