'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { FaEnvelope, FaPhone } from 'react-icons/fa';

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
      // Validate form data
      if (!formData.email || !formData.message) {
        throw new Error('Email and message are required');
      }

      // Prepare submission data
      const submissionData = {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        services: formData.services,
        created_at: new Date().toISOString()
      };

      // Insert into Supabase
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert([submissionData])
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      if (!data) {
        throw new Error('No data returned from Supabase');
      }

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

            {submitSuccess && (
              <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-lg">
                Thank you for your message! We'll get back to you soon.
              </div>
            )}

            {submitError && (
              <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-4">
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                  required
                />
                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                  required
                />
              </div>

              <input
                type="email"
                name="email"
                placeholder="you@company.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                required
              />

              <input
                type="tel"
                name="phone"
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                required
              />

              <textarea
                name="message"
                placeholder="Leave us a message..."
                value={formData.message}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-sm h-28"
                required
              />

              {/* Services */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Interested in</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {['Buy', 'Sell', 'Rent', 'Residential', 'Commercial', 'Other'].map((service) => (
                    <label key={service} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.services.includes(service)}
                        onChange={() => handleServiceChange(service)}
                        className="accent-blue-500" 
                      /> 
                      {service}
                    </label>
                  ))}
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 transition transform duration-300 text-white font-semibold py-3 rounded-lg mt-4 disabled:opacity-70"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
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