import React from 'react';
import { Star, Trash2, Calendar, User, Mail } from 'lucide-react';

const ReviewCardDash = ({ review, onDelete, type }) => {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${
          index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white border border-green-100 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-green-800" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">{review.userName}</h4>
            <div className="flex items-center space-x-1 text-sm text-gray-500">
              <Mail className="w-3 h-3" />
              <span>{review.userEmail}</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onDelete(review)}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-full transition-all duration-200"
          title="Delete Review"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center space-x-2 mb-3">
        <div className="flex space-x-1">{renderStars(review.rating)}</div>
        <span className="text-sm text-gray-600">({review.rating}/5)</span>
        <div className="flex items-center space-x-1 text-sm text-gray-500 ml-auto">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(review.date)}</span>
        </div>
      </div>

      <p className="text-gray-700 mb-4 leading-relaxed">{review.comment}</p>

      <div className="border-t border-gray-100 pt-3">
        {type === 'farmers' && review.product && (
          <div className="text-sm text-gray-600">
            <strong>Product:</strong> {review.product}
          </div>
        )}
        {type === 'drivers' && (
          <div className="text-sm text-gray-600 space-y-1">
            <div><strong>Delivery ID:</strong> {review.deliveryId}</div>
            <div><strong>Route:</strong> {review.route}</div>
          </div>
        )}
        {type === 'system' && (
          <div className="text-sm text-gray-600 space-y-1">
            <div><strong>Feature:</strong> {review.feature}</div>
            <div><strong>Category:</strong> {review.category}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewCardDash;