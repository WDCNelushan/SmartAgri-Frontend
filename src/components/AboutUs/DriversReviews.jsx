import React from 'react';
import { Truck } from 'lucide-react';
import ReviewCard from "./ReviewCardDash";

const DriversReviews = ({ reviews, onDeleteReview }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
          <Truck className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-green-800">Drivers Reviews</h2>
          <p className="text-gray-600">Reviews about delivery services and driver performance</p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-green-100">
          <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No driver reviews available</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onDelete={onDeleteReview}
              type="drivers"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DriversReviews;