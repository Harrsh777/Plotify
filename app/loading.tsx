"use client";

import React, { useState, useEffect, useRef } from 'react';

const Loading = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [showSkip, setShowSkip] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  const messages = [
    "Laying the foundation...",
    "Finding your perfect view...",
    "Unlocking doors...",
    "Building dreams...",
    "Creating spaces..."
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3500);

    const skipTimer = setTimeout(() => {
      setShowSkip(true);
    }, 1000);

    const messageTimer = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 600);

    return () => {
      clearTimeout(timer);
      clearTimeout(skipTimer);
      clearInterval(messageTimer);
    };
  }, []);

  // Particle animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
    }> = [];

    const createParticle = () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.1
    });

    // Initialize particles
    for (let i = 0; i < 50; i++) {
      particles.push(createParticle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        // Wrap around screen
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 194, 255, ${particle.opacity})`;
        ctx.fill();
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (!showSplash) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-[#0A1428] flex items-center justify-center z-50 overflow-hidden">
      {/* Animated Particle Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ background: 'transparent' }}
      />
      
      {/* Skip Button */}
      {showSkip && (
        <button
          onClick={() => setShowSplash(false)}
          className="absolute top-4 right-4 text-[#00C2FF] text-sm opacity-60 hover:opacity-100 transition-opacity duration-300 z-10"
        >
          Skip
        </button>
      )}

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-0.5 bg-[#0A1428] z-10">
        <div className="h-full bg-gradient-to-r from-[#00C2FF] to-[#2D9CDB] animate-progress-bar"></div>
      </div>

      <div className="text-center relative z-10">
        {/* Animated House Construction */}
        <div className="mb-8 relative">
          <svg
            width="200"
            height="200"
            viewBox="0 0 200 200"
            className="mx-auto"
          >
            {/* Empty Plot (Frame 1) */}
            <rect
              x="50"
              y="120"
              width="100"
              height="60"
              fill="none"
              stroke="#00C2FF"
              strokeWidth="2"
              strokeDasharray="5,5"
              className="animate-plot-appear"
            />
            
            {/* Blueprint Lines (Frame 2) */}
            <g className="animate-blueprint-draw">
              {/* Foundation */}
              <line x1="50" y1="120" x2="150" y2="120" stroke="#00C2FF" strokeWidth="2" strokeDasharray="3,3" />
              <line x1="50" y1="180" x2="150" y2="180" stroke="#00C2FF" strokeWidth="2" strokeDasharray="3,3" />
              <line x1="50" y1="120" x2="50" y2="180" stroke="#00C2FF" strokeWidth="2" strokeDasharray="3,3" />
              <line x1="150" y1="120" x2="150" y2="180" stroke="#00C2FF" strokeWidth="2" strokeDasharray="3,3" />
              
              {/* Walls */}
              <line x1="50" y1="120" x2="100" y2="80" stroke="#00C2FF" strokeWidth="2" strokeDasharray="3,3" />
              <line x1="150" y1="120" x2="100" y2="80" stroke="#00C2FF" strokeWidth="2" strokeDasharray="3,3" />
              
              {/* Windows */}
              <rect x="70" y="130" width="15" height="20" fill="none" stroke="#00C2FF" strokeWidth="1.5" className="animate-window-appear" />
              <rect x="115" y="130" width="15" height="20" fill="none" stroke="#00C2FF" strokeWidth="1.5" className="animate-window-appear" />
              
              {/* Door */}
              <rect x="90" y="150" width="20" height="30" fill="none" stroke="#00C2FF" strokeWidth="1.5" className="animate-door-appear" />
              
              {/* Roof */}
              <polygon points="50,120 100,80 150,120" fill="none" stroke="#00C2FF" strokeWidth="2" className="animate-roof-appear" />
            </g>
            
            {/* Glowing Effect (Frame 3) */}
            <g className="animate-house-glow">
              <rect
                x="50"
                y="120"
                width="100"
                height="60"
                fill="none"
                stroke="#00C2FF"
                strokeWidth="3"
                opacity="0.3"
                className="animate-pulse"
              />
            </g>
          </svg>
        </div>

        {/* Brand Text (Frame 4) */}
        <div className="mb-4">
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white tracking-wider animate-brand-reveal">
            THE PLOTIFY
          </h1>
          <div className="w-16 sm:w-24 h-1 bg-gradient-to-r from-[#00C2FF] to-[#2D9CDB] mx-auto mt-4 rounded-full animate-line-expand"></div>
        </div>

        {/* Contextual Message (Frame 5) */}
        <div className="h-6 flex items-center justify-center">
          <p className="text-[#00C2FF] text-sm sm:text-base font-medium animate-message-fade">
            {messages[currentMessage]}
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes plot-appear {
          0% { opacity: 0; stroke-dashoffset: 100; }
          100% { opacity: 1; stroke-dashoffset: 0; }
        }
        
        @keyframes blueprint-draw {
          0% { opacity: 0; }
          50% { opacity: 1; }
          100% { opacity: 1; }
        }
        
        @keyframes window-appear {
          0%, 60% { opacity: 0; }
          100% { opacity: 1; }
        }
        
        @keyframes door-appear {
          0%, 70% { opacity: 0; }
          100% { opacity: 1; }
        }
        
        @keyframes roof-appear {
          0%, 80% { opacity: 0; }
          100% { opacity: 1; }
        }
        
        @keyframes house-glow {
          0%, 60% { opacity: 0; }
          100% { opacity: 0.3; }
        }
        
        @keyframes brand-reveal {
          0% { opacity: 0; transform: scale(0.9); }
          80% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 1; transform: scale(1); }
        }
        
        @keyframes line-expand {
          0% { width: 0; }
          100% { width: 100%; }
        }
        
        @keyframes message-fade {
          0%, 20% { opacity: 0; }
          30%, 70% { opacity: 1; }
          80%, 100% { opacity: 0; }
        }
        
        @keyframes progress-bar {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        
        .animate-plot-appear {
          animation: plot-appear 0.5s ease-out forwards;
        }
        
        .animate-blueprint-draw {
          animation: blueprint-draw 1s ease-out 0.5s forwards;
        }
        
        .animate-window-appear {
          animation: window-appear 0.3s ease-out 1.2s forwards;
        }
        
        .animate-door-appear {
          animation: door-appear 0.3s ease-out 1.4s forwards;
        }
        
        .animate-roof-appear {
          animation: roof-appear 0.3s ease-out 1.6s forwards;
        }
        
        .animate-house-glow {
          animation: house-glow 0.5s ease-out 1.8s forwards;
        }
        
        .animate-brand-reveal {
          animation: brand-reveal 0.8s ease-out 2s forwards;
        }
        
        .animate-line-expand {
          animation: line-expand 0.5s ease-out 2.5s forwards;
        }
        
        .animate-message-fade {
          animation: message-fade 0.6s ease-in-out infinite;
        }
        
        .animate-progress-bar {
          animation: progress-bar 3.5s linear forwards;
        }
      `}</style>
    </div>
  );
};

export default Loading;