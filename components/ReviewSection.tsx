"use client";
import React, { useState } from 'react';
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewReview({ ...newReview, [name]: value });
  };

  const handleRatingChange = (rating: number) => {
    setNewReview({ ...newReview, rating });
  };

  const handleAddReview = () => {
    if (newReview.name && newReview.comment && newReview.rating) {
      setReviews([
        ...reviews,
        {
          ...newReview,
          id: reviews.length + 1,
          date: new Date(),
          profilePicture: newReview.profilePicture || "",
        },
      ]);
      setNewReview({ name: '', profilePicture: '', rating: 0, comment: '' });
      setShowModal(false);
    } else {
      alert('Please fill in all required fields.');
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);

    if (diffInDays < 30) {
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <FaTimes className="text-xl" />
            </button>
            
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Share Your Experience</h3>
            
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
                  required
                />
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
                      className="text-2xl focus:outline-none"
                    >
                      {star <= (hoverRating || newReview.rating) ? (
                        <FaStar className="text-yellow-400" />
                      ) : (
                        <FaRegStar className="text-yellow-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Your Review*</label>
                <textarea
                  name="comment"
                  value={newReview.comment}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition min-h-[120px]"
                  placeholder="Share your experience..."
                  required
                />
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