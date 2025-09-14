"use client";

import React, { useState, useEffect, useRef } from 'react';
import { FiCreditCard, FiDollarSign, FiAward, FiLock, FiChevronDown, FiCheck, FiX } from 'react-icons/fi';
import { FaCcMastercard, FaCcVisa, FaCcAmex, FaCcDiscover } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAutoAnimate } from '@formkit/auto-animate/react';

interface Country {
  code: string;
  name: string;
  flag: string;
}

const countries: Country[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
];

const cardTypes = [
  { type: 'mastercard', pattern: /^5[1-5]/, icon: <FaCcMastercard className="text-[#0061A8]" /> },
  { type: 'visa', pattern: /^4/, icon: <FaCcVisa className="text-[#1A1F71]" /> },
  { type: 'amex', pattern: /^3[47]/, icon: <FaCcAmex className="text-[#002663]" /> },
  { type: 'discover', pattern: /^6(?:011|5)/, icon: <FaCcDiscover className="text-[#FF6000]" /> },
];

export default function UpgradePage() {
  const [name, setName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'bank' | 'points'>('credit');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [country, setCountry] = useState<Country>(countries[0]);
  const [zipCode, setZipCode] = useState('');
  const [billingPlan, setBillingPlan] = useState<'monthly' | 'annual'>('annual');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cardType, setCardType] = useState<{type: string, icon: React.JSX.Element} | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const [parent] = useAutoAnimate();

  // Detect card type
  useEffect(() => {
    if (cardNumber.length > 0) {
      const matchedCard = cardTypes.find(card => card.pattern.test(cardNumber));
      setCardType(matchedCard || null);
    } else {
      setCardType(null);
    }
  }, [cardNumber]);

  // Close country dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) {
      setExpiry(value.match(/.{1,2}/g)?.join('/') || '');
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 16) {
      setCardNumber(value.match(/.{1,4}/g)?.join(' ') || '');
    }
  };

  const calculateTotal = () => {
    if (billingPlan === 'monthly') {
      return 20;
    } else {
      return 16 * 12; // Annual total
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setSuccess(true);
    }, 2000);
  };

  const resetForm = () => {
    setSuccess(false);
    setName('');
    setCardNumber('');
    setExpiry('');
    setCvc('');
    setZipCode('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <AnimatePresence>
          {success ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-md mx-auto text-center p-10"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
              <p className="text-gray-600 mb-6">Your Cosmic Plus subscription is now active.</p>
              <button
                onClick={resetForm}
                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium text-white transition-colors shadow-sm"
              >
                Back to Dashboard
              </button>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="flex flex-col md:flex-row">
                {/* Left Section - Billing & Payment Form */}
                <div className="w-full md:w-1/2 p-8 md:p-10 border-r border-gray-100">
                  <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Upgrade to Plus</h1>
                    <p className="text-gray-600 mt-2">
                      Do more with unlimited blocks, files, automations & integrations.
                    </p>
                  </div>

                  <form className="space-y-6" onSubmit={handleSubmit} ref={parent}>
                    {/* Billed To */}
                    <motion.div layout>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        Billed To
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all hover:border-gray-400"
                        placeholder="Jane Smith"
                        required
                      />
                    </motion.div>

                    {/* Payment Method Tabs */}
                    <motion.div layout>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Details
                      </label>
                      <div className="flex border-b border-gray-200">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('credit')}
                          className={`flex items-center justify-center px-4 py-3 text-sm font-medium flex-1 border-b-2 transition-colors ${paymentMethod === 'credit' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                          <FiCreditCard className="mr-2" />
                          Credit Card
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('bank')}
                          className={`flex items-center justify-center px-4 py-3 text-sm font-medium flex-1 border-b-2 transition-colors ${paymentMethod === 'bank' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                          <FiDollarSign className="mr-2" />
                          Bank Transfer
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('points')}
                          className={`flex items-center justify-center px-4 py-3 text-sm font-medium flex-1 border-b-2 transition-colors ${paymentMethod === 'points' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                          <FiAward className="mr-2" />
                          Cosmic Points
                        </button>
                      </div>
                    </motion.div>

                    {/* Payment Details */}
                    <AnimatePresence mode="wait">
                      {paymentMethod === 'credit' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="space-y-4 overflow-hidden"
                        >
                          <div className="relative">
                            <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
                              Card Number
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                id="cardNumber"
                                value={cardNumber}
                                onChange={handleCardNumberChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all hover:border-gray-400 pr-12"
                                placeholder="1234 5678 9012 3456"
                                maxLength={19}
                                required
                              />
                              {cardType && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                  {cardType.icon}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 mb-1">
                                Expiry Date
                              </label>
                              <input
                                type="text"
                                id="expiry"
                                value={expiry}
                                onChange={handleExpiryChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all hover:border-gray-400"
                                placeholder="MM/YY"
                                maxLength={5}
                                required
                              />
                            </div>
                            <div>
                              <label htmlFor="cvc" className="block text-sm font-medium text-gray-700 mb-1">
                                CVC
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  id="cvc"
                                  value={cvc}
                                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all hover:border-gray-400 pr-10"
                                  placeholder="123"
                                  maxLength={3}
                                  required
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                  <FiLock className="text-gray-400" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === 'bank' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                            <p className="text-blue-800 text-sm">
                              You'll be redirected to your bank to complete the payment securely.
                            </p>
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === 'points' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                            <div className="flex items-start">
                              <div className="flex-1">
                                <p className="text-purple-800 text-sm font-medium">
                                  You currently have 12,450 Cosmic Points.
                                </p>
                                <p className="text-purple-800 text-sm">
                                  15,000 points are required for this upgrade.
                                </p>
                              </div>
                              <button 
                                type="button"
                                className="text-purple-600 hover:text-purple-800"
                                onClick={() => setPaymentMethod('credit')}
                              >
                                <FiX />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Country & ZIP Code */}
                    <motion.div layout className="grid grid-cols-2 gap-4">
                      <div className="relative" ref={countryDropdownRef}>
                        <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                          Country
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-left flex items-center justify-between hover:border-gray-400"
                        >
                          <span>{country.flag} {country.name}</span>
                          <FiChevronDown className={`transition-transform ${isCountryDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {isCountryDropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto"
                            >
                              <div className="p-2 border-b sticky top-0 bg-white z-10">
                                <input
                                  type="text"
                                  placeholder="Search countries..."
                                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                                  value={searchTerm}
                                  onChange={(e) => setSearchTerm(e.target.value)}
                                  autoFocus
                                />
                              </div>
                              <div className="py-1">
                                {filteredCountries.map((c) => (
                                  <button
                                    key={c.code}
                                    type="button"
                                    className={`w-full text-left px-4 py-2 hover:bg-purple-50 flex items-center transition-colors ${country.code === c.code ? 'bg-purple-50 text-purple-600' : ''}`}
                                    onClick={() => {
                                      setCountry(c);
                                      setIsCountryDropdownOpen(false);
                                      setSearchTerm('');
                                    }}
                                  >
                                    <span className="mr-2">{c.flag}</span>
                                    <span>{c.name}</span>
                                    {country.code === c.code && <FiCheck className="ml-auto text-purple-600" />}
                                  </button>
                                ))}
                                {filteredCountries.length === 0 && (
                                  <div className="px-4 py-2 text-sm text-gray-500">No countries found</div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <div>
                        <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 mb-1">
                          ZIP Code
                        </label>
                        <input
                          type="text"
                          id="zipCode"
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all hover:border-gray-400"
                          placeholder="12345"
                          required
                        />
                      </div>
                    </motion.div>

                    {/* Action Buttons */}
                    <motion.div layout className="flex space-x-4 pt-4">
                      <button
                        type="button"
                        className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium text-white transition-colors shadow-sm focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        {isProcessing ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                          </>
                        ) : (
                          'Upgrade'
                        )}
                      </button>
                    </motion.div>

                    <motion.p layout className="text-xs text-gray-500 text-center">
                      By providing your card information, you allow Cosmic to charge your card in accordance with their terms.
                    </motion.p>
                  </form>
                </div>

                {/* Right Section - Plan Summary */}
                <div className="w-full md:w-1/2 p-8 md:p-10 bg-gradient-to-b from-purple-50 to-white">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-xl shadow-sm p-6 h-full flex flex-col border border-gray-100"
                  >
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">Plan Summary</h2>

                    <div className="space-y-4 mb-6">
                      <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-100">
                        <div>
                          <h3 className="font-medium text-gray-900">Starter Plan</h3>
                          <p className="text-sm text-gray-600">Unlimited blocks, files, and automations</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg shadow-xs">
                          <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"></path>
                          </svg>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <motion.div 
                          whileHover={{ scale: 1.01 }}
                          className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${billingPlan === 'monthly' ? 'bg-purple-50 border border-purple-200' : 'hover:bg-gray-50'}`}
                          onClick={() => setBillingPlan('monthly')}
                        >
                          <input
                            id="monthly"
                            name="billing"
                            type="radio"
                            checked={billingPlan === 'monthly'}
                            onChange={() => setBillingPlan('monthly')}
                            className="h-4 w-4 text-purple-600 focus:ring-purple-500"
                          />
                          <label htmlFor="monthly" className="ml-3 flex-1">
                            <span className="block text-sm font-medium text-gray-900">Pay Monthly</span>
                            <span className="block text-sm text-gray-500">$20 / Month / Member</span>
                          </label>
                        </motion.div>

                        <motion.div 
                          whileHover={{ scale: 1.01 }}
                          className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${billingPlan === 'annual' ? 'bg-purple-50 border border-purple-200' : 'hover:bg-gray-50'}`}
                          onClick={() => setBillingPlan('annual')}
                        >
                          <input
                            id="annual"
                            name="billing"
                            type="radio"
                            checked={billingPlan === 'annual'}
                            onChange={() => setBillingPlan('annual')}
                            className="h-4 w-4 text-purple-600 focus:ring-purple-500"
                          />
                          <label htmlFor="annual" className="ml-3 flex-1">
                            <div className="flex items-center">
                              <span className="block text-sm font-medium text-gray-900">Pay Annually</span>
                              <motion.span 
                                initial={{ scale: 0.9 }}
                                animate={{ scale: 1 }}
                                className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full"
                              >
                                Save 15%
                              </motion.span>
                            </div>
                            <span className="block text-sm text-gray-500">$16 / Month / Member</span>
                          </label>
                        </motion.div>
                      </div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-sm font-medium text-gray-600">Total</span>
                        <motion.span 
                          key={billingPlan}
                          initial={{ scale: 1.1 }}
                          animate={{ scale: 1 }}
                          className="text-xl font-bold text-gray-900"
                        >
                          ${billingPlan === 'monthly' ? '20' : (16 * 12).toLocaleString()}
                          <span className="text-sm font-normal text-gray-500 ml-1">
                            {billingPlan === 'monthly' ? '/month' : '/year'}
                          </span>
                        </motion.span>
                      </div>

                      <div className="flex items-center text-sm text-gray-500 mt-6">
                        <div className="mr-2 p-1.5 bg-gray-100 rounded-full">
                          <FiLock className="text-gray-500" />
                        </div>
                        <span>Guaranteed to be safe & secure, ensuring that all transactions are protected with the highest level of security.</span>
                      </div>

                      <div className="mt-8 flex justify-center">
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 }}
                          className="relative w-48 h-32"
                        >
                          <motion.div 
                            animate={{ 
                              rotate: [12, 15, 12],
                              y: [0, -5, 0]
                            }}
                            transition={{ 
                              repeat: Infinity,
                              duration: 4,
                              ease: "easeInOut"
                            }}
                            className="absolute -bottom-2 -right-2 w-24 h-24 bg-purple-200 rounded-lg transform"
                          ></motion.div>
                          <motion.div 
                            animate={{ 
                              rotate: [-6, -3, -6],
                              y: [0, 5, 0]
                            }}
                            transition={{ 
                              repeat: Infinity,
                              duration: 5,
                              ease: "easeInOut",
                              delay: 0.5
                            }}
                            className="absolute -top-2 -left-2 w-20 h-20 bg-purple-100 rounded-lg transform"
                          ></motion.div>
                          <motion.div 
                            animate={{ 
                              rotate: [3, 6, 3],
                              y: [0, -3, 0]
                            }}
                            transition={{ 
                              repeat: Infinity,
                              duration: 3,
                              ease: "easeInOut",
                              delay: 1
                            }}
                            className="absolute top-1/2 left-1/2 w-16 h-16 bg-purple-300 rounded-lg transform -translate-x-1/2 -translate-y-1/2"
                          ></motion.div>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}