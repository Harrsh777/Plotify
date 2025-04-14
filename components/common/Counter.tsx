"use client"

import React, { useEffect, useState } from 'react';

interface CounterProps {
  num: number;
  className?: string;
  duration?: number;
}

const Counter: React.FC<CounterProps> = ({ num, className = '', duration = 1000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = num;
    // If number is 0, don't animate
    if (end === 0) {
      setCount(0);
      return;
    }
    
    const incrementTime = Math.abs(Math.floor(duration / end));
    
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start === end) clearInterval(timer);
    }, incrementTime);

    return () => clearInterval(timer);
  }, [num, duration]);

  return (
    <span className={className}>
      {count.toLocaleString()}
    </span>
  );
};

export default Counter;