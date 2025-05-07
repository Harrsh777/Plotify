'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa';
import Image from 'next/image';
import Link from 'next/link';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
    services: [] as string[],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const supabase = createClientComponentClient();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleServiceChange = (service: string) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter(s => s !== service)
        : [...prev.services, service]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      if (!formData.email || !formData.message) {
        throw new Error('Email and message are required');
      }

      const submissionData = {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        services: formData.services,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('contacts')
        .insert([submissionData])
        .select();

      if (error) throw error;
      if (!data) throw new Error('No data returned from Supabase');

      setSubmitSuccess(true);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: '',
        services: [],
      });
      
    } catch (error: any) {
      console.error('Submission error:', error);
      setSubmitError(error.message || 'Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="flex flex-1 items-center justify-center p-4 md:p-6">
        <motion.div 
          className="flex flex-col md:flex-row bg-white shadow-2xl rounded-2xl overflow-hidden w-full max-w-6xl mx-2 md:mx-0"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Left - Form */}
          <div className="flex-1 p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Contact Our Team</h2>
            <p className="text-gray-500 text-sm md:text-base mb-6">Got questions? We're here to help, 24/7. Let's get in touch!</p>

            {submitSuccess && (
              <div className="mb-4 p-3 md:p-4 bg-green-100 text-green-700 rounded-lg text-sm md:text-base">
                Thank you for your message! We'll get back to you soon.
              </div>
            )}

            {submitError && (
              <div className="mb-4 p-3 md:p-4 bg-red-100 text-red-700 rounded-lg text-sm md:text-base">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
              <div className="flex flex-col md:flex-row gap-3 md:gap-4">
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="flex-1 p-2 md:p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-xs md:text-sm"
                  required
                />
                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="flex-1 p-2 md:p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-xs md:text-sm"
                  required
                />
              </div>

              <input
                type="email"
                name="email"
                placeholder="you@company.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-2 md:p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-xs md:text-sm"
                required
              />

              <input
                type="tel"
                name="phone"
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-2 md:p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-xs md:text-sm"
                required
              />

              <textarea
                name="message"
                placeholder="Leave us a message..."
                value={formData.message}
                onChange={handleChange}
                className="w-full p-2 md:p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-xs md:text-sm h-24 md:h-28"
                required
              />

              <div>
                <h3 className="text-xs md:text-sm font-semibold mb-2">Interested in</h3>
                <div className="grid grid-cols-2 gap-1 md:gap-2 text-xs md:text-sm">
                  {['Buy', 'Sell', 'Rent', 'Residential', 'Commercial', 'Other'].map((service) => (
                    <label key={service} className="flex items-center gap-1 md:gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.services.includes(service)}
                        onChange={() => handleServiceChange(service)}
                        className="accent-blue-500 w-3 h-3 md:w-4 md:h-4" 
                      /> 
                      {service}
                    </label>
                  ))}
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 transition transform duration-300 text-white font-semibold py-2 md:py-3 rounded-lg mt-3 md:mt-4 disabled:opacity-70 text-sm md:text-base"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </motion.button>
            </form>
          </div>

          {/* Right - Contact Info with Image Link */}
          <div className="flex-1 bg-gradient-to-br from-blue-400 to-indigo-600 text-white p-4 md:p-8 flex flex-col justify-between relative overflow-hidden">
            {/* Image Link Section */}
            <Link href="/properties" className="group relative h-40 md:h-48 rounded-xl overflow-hidden shadow-lg mb-4 md:mb-6 block">
              <Image
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1473&q=80"
                alt="Featured Property"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center flex-col p-3 md:p-4 transition-opacity duration-300 group-hover:bg-opacity-40">
                <h3 className="text-lg md:text-xl font-bold text-center mb-1 md:mb-2">Explore Our Featured Properties</h3>
                <div className="flex items-center text-xs md:text-sm font-medium">
                  <span>View Listings</span>
                  <FaArrowRight className="ml-1 md:ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>

            <div>
              <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Let's Connect</h2>
              <div className="space-y-2 md:space-y-4 text-xs md:text-base">
                <div className="flex items-center">
                  <FaEnvelope className="text-blue-200 mr-2 md:mr-3 text-sm md:text-base" />
                  <span>info@theplotify.com</span>
                </div>
                <div className="flex items-center">
                  <FaPhone className="text-blue-200 mr-2 md:mr-3 text-sm md:text-base" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-start">
                  <FaMapMarkerAlt className="text-blue-200 mr-2 md:mr-3 mt-0.5 md:mt-1 text-sm md:text-base" />
                  <span>
                    Defence Ave, Defence Colony, Jajmau, <br /> Kanpur, Uttar Pradesh
                  </span>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -bottom-20 -right-20 w-40 md:w-64 h-40 md:h-64 bg-blue-300 rounded-full opacity-10"></div>
            <div className="absolute -top-10 -left-10 w-24 md:w-40 h-24 md:h-40 bg-indigo-300 rounded-full opacity-10"></div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ContactUs;