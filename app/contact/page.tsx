'use client';
import React from 'react';



import { motion } from 'framer-motion';
import Navbar from '@/components/base/Navbar';
import { FaEnvelope, FaFacebook, FaPhone } from 'react-icons/fa';

const ContactUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
    

      <div className="flex flex-1 items-center justify-center p-6">
        <motion.div 
          className="flex flex-col md:flex-row bg-white shadow-2xl rounded-2xl overflow-hidden w-full max-w-6xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          
          {/* Left - Form */}
          <div className="flex-1 p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Contact Our Team</h2>
            <p className="text-gray-500 mb-6">Got questions? We're here to help, 24/7. Let's get in touch!</p>

            <form className="space-y-4">
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="First Name"
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                  required
                />
              </div>

              <input
                type="email"
                placeholder="you@company.com"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                required
              />

              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                required
              />

              <textarea
                placeholder="Leave us a message..."
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm h-28"
                required
              />

              {/* Services */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Interested in</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {['Buy', 'Sell', 'Rent', 'Residential', 'Commercial', 'Other'].map((service) => (
                    <label key={service} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="accent-blue-500" /> {service}
                    </label>
                  ))}
                </div>
              </div>

              <motion.button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 transition transform duration-300 text-white font-semibold py-3 rounded-lg mt-4"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Send Message
              </motion.button>
            </form>
          </div>

          {/* Right - Contact Info */}
          <div className="flex-1 bg-gradient-to-br from-blue-400 to-indigo-600 text-white p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-6">Let's Connect</h2>

      
            </div>

            <div className="mt-6">
              <h3 className="font-semibold mb-2 text-sm">Visit Us</h3>
              <p className="text-xs leading-5">
                Defence Ave, Defence Colony, Jajmau, <br /> Kanpur, Uttar Pradesh
              </p>
            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
};

export default ContactUs;
