import React from 'react';
import { Settings } from 'lucide-react';
import ReviewCard from "./ReviewCardDash";

const SystemReviews = ({ reviews, onDeleteReview }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
          <Settings className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-green-800">System Reviews</h2>
          <p className="text-gray-600">Reviews about platform features and system performance</p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-green-100">
          <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No system reviews available</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onDelete={onDeleteReview}
              type="system"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SystemReviews;