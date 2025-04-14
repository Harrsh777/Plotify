"use client"

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Head from 'next/head';

export default function LoadingPage() {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsComplete(true);
          return 100;
        }
        return prev + 1;
      });
    }, 40); // 4 seconds total (100 steps * 40ms)

    return () => clearInterval(timer);
  }, []);

  // Redirect or hide after completion (handled by parent component)
  if (isComplete) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5EBDD]">
      <Head>
        <title>Plotify | Premium Real Estate</title>
        <meta name="description" content="Discover your dream property with Plotify" />
      </Head>

      <div className="relative w-full max-w-4xl px-6">
        {/* 3D House Illustration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative mx-auto w-64 h-64 mb-8"
        >
          {/* House base */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-48 h-32 bg-[#145C63] rounded-t-lg shadow-xl">
            {/* Windows */}
            <div className="absolute top-4 left-4 w-8 h-8 bg-[#F5EBDD] rounded-sm"></div>
            <div className="absolute top-4 right-4 w-8 h-8 bg-[#F5EBDD] rounded-sm"></div>
            {/* Door */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-12 h-16 bg-[#123d44] rounded-t-md"></div>
          </div>
          {/* Roof */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-56 h-16 bg-[#123d44] clip-roof"></div>
          {/* Chimney */}
          <div className="absolute top-0 right-1/4 w-4 h-12 bg-[#0e2e33]"></div>
        </motion.div>

        {/* Logo & Title */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold text-[#145C63] mb-2">Plotify</h1>
          <p className="text-lg text-[#145C63]/80">Redefining Real Estate Experiences</p>
        </motion.div>

        {/* Progress Bar */}
        <div className="relative h-2 bg-[#145C63]/20 rounded-full overflow-hidden mb-8">
          <motion.div
            className="absolute top-0 left-0 h-full bg-[#145C63]"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        {/* 3D Location Pins */}
        <div className="flex justify-center gap-8">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ y: 0, scale: 1 }}
              animate={{ y: [0, -10, 0], scale: [1, 1.1, 1] }}
              transition={{
                repeat: Infinity,
                duration: 2,
                delay: i * 0.3,
                repeatDelay: 0.5
              }}
              className="w-8 h-8 bg-[#145C63] rounded-full shadow-lg flex items-center justify-center"
            >
              <div className="w-2 h-2 bg-[#F5EBDD] rounded-full"></div>
            </motion.div>
          ))}
        </div>

        {/* Subtle 3D Floating Elements */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 0.1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="absolute top-1/4 left-10 w-16 h-16 rounded-full bg-[#145C63] blur-xl"
        />
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 0.1 }}
          transition={{ delay: 0.7, duration: 1 }}
          className="absolute bottom-1/4 right-10 w-20 h-20 rounded-full bg-[#145C63] blur-xl"
        />
      </div>

      <style jsx global>{`
        .clip-roof {
          clip-path: polygon(0% 100%, 50% 0%, 100% 100%);
        }
      `}</style>
    </div>
  );
}