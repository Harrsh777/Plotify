"use client"

import React from 'react';

const InteractiveBanner: React.FC = () => {

  return (
    <div className="relative w-full h-[13cm] overflow-hidden">
      {/* Background Image - Modern luxury real estate */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2053&q=80"
          alt="Modern luxury real estate development"
          className="w-full h-full object-cover object-center"
        />
        {/* Gradient overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent"></div>
      </div>

      {/* Professional Logo Overlay */}
      <div className="relative z-10 flex items-center justify-center h-full">
        <div className="text-center">
          {/* Professional Logo */}
          <div className="flex items-center justify-center mb-4">
            {/* Logo Icon */}
            <div className="relative">
             
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl blur-lg opacity-30"></div>
            </div>
            
            {/* Logo Text */}
          
          </div>
          
          {/* Tagline */}
         
        </div>
      </div>




    </div>
  );
};

export default InteractiveBanner;
