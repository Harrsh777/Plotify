'use client'; // important!


import { useEffect, useState } from "react";


export default function HomeClientWrapper({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500); // 1.5 seconds (reduced from 3s for faster demo)

    return () => clearTimeout(timer); // Clean up the timer
  }, []);

  if (isLoading) {
    
  }

  return <>{children}</>;
}
