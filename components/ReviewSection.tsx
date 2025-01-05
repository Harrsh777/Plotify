"use client";
import React, { useEffect, useMemo, useState } from 'react';
import { FaUser, FaStar, FaRegStar, FaTimes } from 'react-icons/fa';

// Define the type for a Review
interface Review {
  id: number;
  name: string;
  profilePicture: string;
  rating: number;
  comment: string;
  date: Date;
}

// Sample reviews data
const sampleReviews: Review[] = [
  {
    id: 1,
    name: "Aarav Sharma",
    profilePicture: "https://randomuser.me/api/portraits/men/32.jpg",
    rating: 5,
    comment: "Plotify made my home-buying experience incredibly smooth! The interface is user-friendly, and I found a beautiful apartment in Bangalore within days. Highly recommend!",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
  },
  {
    id: 2,
    name: "Priya Gupta",
    profilePicture: "https://randomuser.me/api/portraits/women/44.jpg",
    rating: 4,
    comment: "I had a great experience with Plotify. The property listings are accurate, and I appreciated the detailed descriptions and photos. A few more filters would make the search even better!",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
  },
  {
    id: 3,
    name: "Rohan Mehta",
    profilePicture: "https://randomuser.me/api/portraits/men/22.jpg",
    rating: 5,
    comment: "Plotify is a game-changer in the real estate market! I sold my property quickly and effortlessly. Their customer service is top-notch—always ready to assist. Great platform!",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
  },
  {
    id: 4,
    name: "Neha Verma",
    profilePicture: "https://randomuser.me/api/portraits/women/63.jpg",
    rating: 4,
    comment: "I recently rented a flat through Plotify, and I couldn't be happier! The website is easy to navigate, and the agents were very helpful. I wish there were more listings in my area, though.",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
  },
  {
    id: 5,
    name: "Vikram Singh",
    profilePicture: "https://randomuser.me/api/portraits/men/45.jpg",
    rating: 5,
    comment: "Fantastic experience using Plotify! The property search was quick, and the site is visually appealing. I love how they provide information about nearby amenities. Will definitely recommend to friends!",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15),
  },
];

const ReviewSection: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>(sampleReviews);
  const [newReview, setNewReview] = useState<Omit<Review, 'id' | 'date'>>({
    name: '',
    profilePicture: '',
    rating: 0,
    comment: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const MAX_COMMENT_LENGTH = 400;

  // Average rating and per-star distribution for the summary block
  const summary = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      counts[r.rating - 1] += 1;
    });
    const average = reviews.length
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;
    return { counts, average };
  }, [reviews]);

  // Close the modal with the Escape key
  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showModal]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewReview({ ...newReview, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleRatingChange = (rating: number) => {
    setNewReview({ ...newReview, rating });
    if (errors.rating) setErrors({ ...errors, rating: '' });
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!newReview.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!newReview.rating) nextErrors.rating = 'Please select a rating.';
    if (newReview.comment.trim().length < 10) {
      nextErrors.comment = 'Please write at least 10 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAddReview = () => {
    if (!validate()) return;

    setReviews([
      {
        ...newReview,
        name: newReview.name.trim(),
        comment: newReview.comment.trim(),
        id: Math.max(0, ...reviews.map((r) => r.id)) + 1,
        date: new Date(),
      },
      ...reviews,
    ]);
    setNewReview({ name: '', profilePicture: '', rating: 0, comment: '' });
    setErrors({});
    setShowModal(false);
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);

    if (diffInDays < 1) {
      return 'Today';
    } else if (diffInDays < 30) {
      return diffInDays === 1 ? '1 day ago' : `${diffInDays} days ago`;
    } else {
      return diffInMonths === 1 ? '1 month ago' : `${diffInMonths} months ago`;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          rating >= star ? (
            <FaStar key={star} className="text-yellow-400" />
          ) : (
            <FaRegStar key={star} className="text-yellow-400" />
          )
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center mb-8">
        <div className="bg-black p-3 rounded-full mr-4">
          <FaUser className="text-gray-300 text-2xl" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Customer Reviews</h2>
          <p className="text-gray-600">Hear what our customers say about us</p>
        </div>
      </div>

      {/* Rating summary */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 p-6 bg-gray-50 rounded-xl">
        <div className="text-center sm:pr-6 sm:border-r border-gray-200">
          <p className="text-5xl font-bold text-gray-800">{summary.average.toFixed(1)}</p>
          <div className="flex justify-center mt-1">{renderStars(Math.round(summary.average))}</div>
          <p className="mt-1 text-sm text-gray-500">
            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
          </p>
        </div>
        <div className="flex-1 w-full space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.counts[star - 1];
            const percent = reviews.length ? (count / reviews.length) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-sm text-gray-600">
                <span className="w-8">{star} ★</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-400" style={{ width: `${percent}%` }} />
                </div>
                <span className="w-6 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mb-8 relative">
        <div className="flex space-x-6 pb-6 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {reviews.map((review) => (
            <div key={review.id} className="flex-shrink-0 w-80 bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="flex items-center mb-4">
                {review.profilePicture ? (
                  <img 
                    src={review.profilePicture} 
                    alt={review.name} 
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mr-4">
                    <FaUser className="text-gray-500" />
                  </div>
                )}
                <div>
                  <h4 className="font-semibold text-gray-800">{review.name}</h4>
                  <div className="flex items-center">
                    {renderStars(review.rating)}
                    <span className="ml-2 text-sm text-gray-500">{formatDate(review.date)}</span>
                  </div>
                </div>
              </div>
              <p className="text-gray-600">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={() => setShowModal(true)}
        className="bg-gray-600 hover:bg-gray-500 text-white font-medium py-3 px-6 rounded-lg transition duration-300 flex items-center"
      >
        Write a Review
      </button>

      {showModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              aria-label="Close review form"
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <FaTimes className="text-xl" />
            </button>
            
            <h3 id="review-dialog-title" className="text-2xl font-bold text-gray-800 mb-6">Share Your Experience</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Your Name*</label>
                <input
                  type="text"
                  name="name"
                  value={newReview.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="Enter your name"
                  aria-invalid={!!errors.name}
                  autoFocus
                  required
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Profile Picture URL</label>
                <input
                  type="text"
                  name="profilePicture"
                  value={newReview.profilePicture}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="Optional - paste image URL"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Your Rating*</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingChange(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${star} out of 5`}
                      aria-pressed={newReview.rating === star}
                      className="text-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 rounded"
                    >
                      {star <= (hoverRating || newReview.rating) ? (
                        <FaStar className="text-yellow-400" />
                      ) : (
                        <FaRegStar className="text-yellow-400" />
                      )}
                    </button>
                  ))}
                </div>
                {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating}</p>}
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Your Review*</label>
                <textarea
                  name="comment"
                  value={newReview.comment}
                  onChange={handleInputChange}
                  maxLength={MAX_COMMENT_LENGTH}
                  aria-invalid={!!errors.comment}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition min-h-[120px]"
                  placeholder="Share your experience..."
                  required
                />
                <div className="flex justify-between mt-1 text-sm">
                  <span className="text-red-600">{errors.comment}</span>
                  <span className="text-gray-400">
                    {newReview.comment.length}/{MAX_COMMENT_LENGTH}
                  </span>
                </div>
              </div>
              
              <button
                onClick={handleAddReview}
                className="w-full bg-gray-500 hover:bg-gray-700 text-white font-medium py-3 px-6 rounded-lg transition duration-300 mt-4"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewSection;