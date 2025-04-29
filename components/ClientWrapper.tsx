"use client";  // important!

import { useEffect, useState } from "react";

export default function HomeClientWrapper({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500); // 3 seconds

    return () => clearTimeout(timer); // Clean up the timer
  }, []);

  if (isLoading) {
    return (
        <div
        className="flex items-center justify-center min-h-screen"
        style={{ backgroundColor: "#FAFAFF" }} // 👈 added your background color here
      >
        <img
          src="/preloader.gif"
          alt="Loading..."
          className="w-[650px] h-[450px]" // fixed tailwind syntax too
        />
      </div>
    );
  }

  return <>{children}</>;
}
