"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const LoadingPage = () => {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/'); // redirect to home page after 3 seconds
    }, 3000);

    return () => clearTimeout(timer); // cleanup timer
  }, [router]);

  return (
    <div
      className="flex items-center justify-center min-h-screen"
      style={{ backgroundColor: "#FAFAFF" }} // 👈 added your background color here
    >
      <img
        src="/preloader.gif"
        alt="Loading..."
        className="w-[250px] h-[250px]" // fixed tailwind syntax too
      />
    </div>
  );
};

export default LoadingPage;
