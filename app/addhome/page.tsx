import AddHomeForm from "@/components/AddHomeForm";
import Counter from "@/components/common/Counter";
import FloatingContactButton from "@/components/FloatingBookAVisit";
import { generateRandomNumber } from "@/lib/utils";
import Image from "next/image";
import React from "react";

export default function AddHome() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Floating action button */}
      <FloatingContactButton />
      
      {/* Hero section with gradient background */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-400 opacity-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 items-start"> {/* Changed to 10-column grid */}
            {/* Left side - Visual content (30%) */}
            <div className="lg:col-span-3 space-y-8"> {/* Takes 3/10 columns (30%) */}
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  List your property on <span className="text-blue-600">Plotify</span>
                </h1>
                <p className="text-lg text-gray-600">
                  Join thousands of hosts earning extra income with their properties
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-100 p-3 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-500">Potential earnings</h3>
                    <div className="flex items-center space-x-2">
                      <Counter 
                        num={generateRandomNumber()} 
                        className="text-3xl font-bold text-gray-900" 
                        duration={1500}
                      />
                      <span className="text-xl text-gray-600">per night</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Image gallery */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative h-48 rounded-xl overflow-hidden shadow-lg transform hover:scale-105 transition-transform duration-300">
                  <Image
                    src="/images/home_img.jpeg"
                    alt="Luxury apartment"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 768px) 100vw, 30vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                </div>
                <div className="relative h-48 rounded-xl overflow-hidden shadow-lg transform hover:scale-105 transition-transform duration-300">
                  <Image
                    src="/images/home_img1.jpeg"
                    alt="Modern living room"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 768px) 100vw, 30vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                </div>
              </div>
            </div>
            
            {/* Right side - Form (70%) */}
            <div className="lg:col-span-7"> {/* Takes 7/10 columns (70%) */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 h-full">
                <div className="p-1 bg-gradient-to-r from-blue-600 to-blue-400"></div>
                <div className="p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Create your listing</h2>
                  <p className="text-gray-600 mb-6">Fill in the details to get started</p>
                  <AddHomeForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      

    </div>
  );
}