'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Home, DollarSign, TrendingUp, MapPin } from "lucide-react";

// Dynamically import client-side components
const AddHomeForm = dynamic(() => import("@/components/AddHomeForm"), {
  ssr: false,
  loading: () => <div className="p-4 text-center">Loading form...</div>
});

const Counter = dynamic(() => import("@/components/common/Counter"), {
  ssr: false
});

export default function AddHome() {
  const [earnings, setEarnings] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    // Initial random earnings
    setEarnings(generateRandomNumber());
    
    // Animate earnings every 5 seconds
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setEarnings(generateRandomNumber());
        setIsAnimating(false);
      }, 500);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Client-side only function
  const generateRandomNumber = () => {
    return Math.floor(Math.random() * (5000 - 1000 + 1)) + 1000;
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-brand/10 flex items-center justify-center">
        <div className="text-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-brand/10">
      <div className="container mx-auto px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
        >
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-brand font-bold text-4xl md:text-5xl lg:text-5xl leading-tight"
              >
                Sell Your Home With <br className="hidden md:block" /> Plotify
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-gray-600 text-lg md:text-xl max-w-lg"
              >
                Join thousands of hosts earning extra income by sharing their space.
              </motion.p>
            </div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <DollarSign className="text-brand" size={24} />
                Potential earnings
              </h2>
              
              <div className="flex items-end gap-3 mb-4">
                <div className={`transition-all duration-300 ${isAnimating ? 'scale-110 text-brand' : 'scale-100'}`}>
                  <Counter num={earnings} />
                </div>
                <span className="text-xl lg:text-2xl font-medium text-gray-700 pb-1">per night</span>
              </div>
              
              <p className="text-sm text-gray-500">
                Estimated based on similar properties in your area
              </p>
            </motion.div>

            {/* Benefits Section */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="text-brand" size={18} />
                  <h3 className="font-medium">Higher visibility</h3>
                </div>
                <p className="text-sm text-gray-600">Get featured in our premium listings</p>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="text-brand" size={18} />
                  <h3 className="font-medium">Local support</h3>
                </div>
                <p className="text-sm text-gray-600">Dedicated Kanpur-based team</p>
              </div>
            </motion.div>
          </div>

          {/* Right Content - Form */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100"
          >
            <div className="p-1 bg-gradient-to-r from-brand to-brand/80"></div>
            <div className="p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">List your property</h2>
              <p className="text-gray-600 mb-6">Complete the form to get started</p>
              <AddHomeForm />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Floating decoration elements */}
      <div className="hidden lg:block">
        <motion.div 
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/4 left-10 w-16 h-16 rounded-full bg-brand/10 blur-xl"
        />
        <motion.div 
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
          className="absolute bottom-1/3 right-20 w-24 h-24 rounded-full bg-brand/5 blur-xl"
        />
      </div>
    </div>
  );
}