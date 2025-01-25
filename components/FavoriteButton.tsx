'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { addToFavorites, removeFromFavorites, isPropertyFavorite } from '@/lib/auth';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { toast } from 'react-toastify';

interface FavoriteButtonProps {
  propertyId: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Size configurations
const sizeConfig = {
  sm: { icon: 14, button: 'w-8 h-8' },
  md: { icon: 18, button: 'w-10 h-10' },
  lg: { icon: 22, button: 'w-12 h-12' }
} as const;

const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  propertyId,
  className = '',
  size = 'md'
}) => {
  const { user, isMounted } = useCurrentUser();
  const isSignedIn = Boolean(user);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Look up the favorite status whenever the signed-in state or the property changes.
  // Signing out clears it, and the cancelled flag drops stale responses.
  useEffect(() => {
    if (!isSignedIn) {
      setIsFavorite(false);
      return;
    }

    let cancelled = false;
    isPropertyFavorite(propertyId)
      .then((status) => {
        if (!cancelled) setIsFavorite(status);
      })
      .catch(() => {
        if (!cancelled) setIsFavorite(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isSignedIn, propertyId]);

  const handleFavoriteToggle = async (e: React.MouseEvent) => {
    // Prevent event bubbling to parent elements
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      // Show login modal for unauthenticated users
      toast.info('Please login first to add favorites', {
        toastId: 'favorite-login-required', // prevents stacking duplicate toasts
        onClick: () => {
          // Trigger login modal - you can customize this
          window.location.href = '/?login=true';
        }
      });
      return;
    }

    if (isLoading) return;

    setIsLoading(true);

    // Optimistic update: flip the heart immediately, roll back if the request fails
    const previous = isFavorite;
    setIsFavorite(!previous);

    try {
      const result = previous
        ? await removeFromFavorites(propertyId)
        : await addToFavorites(propertyId);

      if (result.success) {
        toast.success(previous ? 'Removed from favorites' : 'Added to favorites!', {
          theme: 'colored',
        });
      } else {
        setIsFavorite(previous);
        toast.error(
          result.error || (previous ? 'Failed to remove from favorites' : 'Failed to add to favorites'),
          { theme: 'colored' }
        );
      }
    } catch (error) {
      console.error('Favorite toggle error:', error);
      setIsFavorite(previous);
      toast.error('Something went wrong. Please try again.', { theme: 'colored' });
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted) {
    return (
      <div className={`${sizeConfig[size].button} rounded-full bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center ${className}`}>
        <Heart className={`text-gray-400`} size={sizeConfig[size].icon} />
      </div>
    );
  }

  return (
    <motion.button
      onClick={handleFavoriteToggle}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className={`relative ${sizeConfig[size].button} rounded-full bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center shadow-lg transition-all duration-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${className} ${
        isFavorite ? 'border-red-200 bg-red-50' : 'hover:border-gray-300'
      } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      disabled={isLoading}
      type="button"
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart
        className={`transition-all duration-300 ${
          isFavorite 
            ? 'text-red-500 fill-red-500' 
            : 'text-gray-400 hover:text-red-400'
        }`}
        size={sizeConfig[size].icon}
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </motion.button>
  );
};

export default FavoriteButton;
