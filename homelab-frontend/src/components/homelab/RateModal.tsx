"use client";

import { removeEmptyFields } from '@/lib/removeEmptyFields';
import tagRevalidate from '@/lib/tagRevalidate';
import { useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import ReactStars from 'react-rating-star-with-type'
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';
import { createRating } from '@/api-services/rating/createRating';

interface RateModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
}

export const RateModal: React.FC<RateModalProps> = ({ isOpen, onClose, orderId }) => {
  const [rating, setRating] = useState<number>(0);
  const [review, setReview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const onChange = (nextValue: number) => {
    setRating(nextValue);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        rating: rating,
        message: review,
        ORDERID: orderId
      };

      const nonEmptyPayload = removeEmptyFields(payload);
      const result = await createRating(nonEmptyPayload);

      if (result?.success) {
        await tagRevalidate('order');
        setRating(0);
        setReview('');
        onClose();
      }
    } catch (error) {
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-200">
        <div className="flex justify-between items-center p-5 bg-gradient-to-r from-amber-50 to-orange-50 border-b">
          <h3 className="text-xl font-bold text-amber-900">
            Rate Your Experience
          </h3>
          <button
            onClick={onClose}
            className="text-amber-700 hover:text-amber-900 transition-colors"
            aria-label="Close rating modal"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-center text-lg font-medium text-gray-800 mb-4">
              How would you rate this service?
            </label>
            <div className="flex justify-center mb-2">
              <ReactStars
                onChange={onChange}
                halfIcon={<FaStarHalfAlt className="text-amber-500" />}
                filledIcon={<FaStar className="text-amber-500" />}
                emptyIcon={<FaRegStar className="text-gray-300" />}
                value={rating}
                size={42}
                isHalf={true}
                isEdit={true}
                activeColors={["#F59E0B", "#F59E0B", "#F59E0B", "#F59E0B", "#F59E0B"]}
                classNames="space-x-1"
              />
            </div>
            <div className="text-center mt-3 text-amber-700 font-medium text-lg">
              {rating === 0
                ? 'Select a rating'
                : `You rated ${rating.toFixed(1)} stars`}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="review" className="block text-sm font-medium text-gray-700 mb-2">
              Your Review
            </label>
            <textarea
              id="review"
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow shadow-sm hover:shadow-md"
              placeholder="Share your experience..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={rating === 0 || isSubmitting}
              className={`px-5 py-2.5 text-base font-medium text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all ${rating === 0 || isSubmitting
                ? 'bg-amber-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-md hover:shadow-lg'
                }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </span>
              ) : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};