"use client";
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

// Initialize Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function SubscriptionPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    userType: 'individual',
    plan: 'basic',
    paymentMethod: 'upi'
  });

  const plans = {
    basic: {
      name: 'Basic',
      price: '₹499',
      features: [
        '1 Property Listing',
        '30 Days Visibility',
        'Basic Support'
      ],
      recommended: false
    },
    standard: {
      name: 'Standard',
      price: '₹999',
      features: [
        '5 Property Listings',
        '60 Days Visibility',
        'Priority Support',
        'Featured Listing'
      ],
      recommended: true
    },
    premium: {
      name: 'Premium',
      price: '₹1999',
      features: [
        'Unlimited Listings',
        '90 Days Visibility',
        '24/7 Support',
        'Featured Listing',
        'Top Search Ranking'
      ],
      recommended: false
    }
  };

  // Handle redirection after successful payment
  useEffect(() => {
    if (paymentSuccess) {
      console.log("✅ Redirecting to /addhome...");
      const timer = setTimeout(() => {
        router.push('/addhome');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [paymentSuccess, router]);
  

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (step === 4) {
      setIsProcessing(true);
  
      try {
        const { error } = await supabase
          .from('subscriptions')
          .insert([
            {
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              user_type: formData.userType,
              plan: formData.plan,
              payment_method: formData.paymentMethod,
              status: 'active',
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            }
          ]);
  
        if (error) throw error;
  
        // If insertion succeeds, simulate payment processing delay
        setTimeout(() => {
          setIsProcessing(false);
          setPaymentSuccess(true);
        }, 3000);
      } catch (error) {
        console.error('Error saving subscription:', error);
        setIsProcessing(false);
        alert('There was an error processing your subscription. Please try again.');
      }
    } else {
      setStep(prev => prev + 1);
    }
  };
  
  const goBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Premium Subscription</h2>
            <span className="text-sm font-medium text-gray-500">Step {step} of 4</span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-8">
            <div 
              className="bg-blue-600 h-2.5 rounded-full" 
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Information */}
            {step === 1 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Step 2: User Type */}
            {step === 2 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Are you a broker or individual?</h3>
                <div className="grid grid-cols-1 gap-4">
                  <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:border-blue-500">
                    <input
                      type="radio"
                      name="userType"
                      value="individual"
                      checked={formData.userType === 'individual'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="block text-sm font-medium text-gray-900">Individual</span>
                      <span className="block text-sm text-gray-500">I want to list my own property</span>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:border-blue-500">
                    <input
                      type="radio"
                      name="userType"
                      value="broker"
                      checked={formData.userType === 'broker'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="block text-sm font-medium text-gray-900">Broker/Agent</span>
                      <span className="block text-sm text-gray-500">I manage multiple properties</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Step 3: Plan Selection */}
            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Choose Your Plan</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {Object.entries(plans).map(([key, plan]) => (
                    <div 
                      key={key}
                      className={`relative p-6 border rounded-lg ${plan.recommended ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'} ${formData.plan === key ? 'bg-blue-50' : 'bg-white'}`}
                    >
                      {plan.recommended && (
                        <span className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg">
                          RECOMMENDED
                        </span>
                      )}
                      <label className="block">
                        <input
                          type="radio"
                          name="plan"
                          value={key}
                          checked={formData.plan === key}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className="text-center">
                          <h4 className="text-lg font-bold">{plan.name}</h4>
                          <p className="my-3 text-3xl font-bold">{plan.price}</p>
                          <ul className="text-sm text-gray-600 space-y-2">
                            {plan.features.map((feature, index) => (
                              <li key={index} className="flex items-center">
                                <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Payment */}
            {step === 4 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Complete Payment</h3>
                
                {!isProcessing && !paymentSuccess ? (
                  <>
                    <div className="p-6 bg-gray-50 rounded-lg">
                      <div className="text-center mb-4">
                        <p className="text-lg font-medium">Amount to Pay</p>
                        <p className="text-3xl font-bold">{plans[formData.plan as keyof typeof plans].price}</p>
                      </div>

                      <div className="flex justify-center mb-6">
                        <div className="p-4 bg-white rounded-lg border border-gray-200">
                          <img 
                            src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=yourbusiness@upi&pn=YourRealEstate&am=499&tn=PremiumSubscription" 
                            alt="UPI QR Code" 
                            className="w-48 h-48"
                          />
                        </div>
                      </div>

                      <div className="text-center text-sm text-gray-500">
                        <p>Scan this QR code with any UPI app to complete payment</p>
                        <p className="mt-2">Or use UPI ID: <span className="font-medium">yourbusiness@upi</span></p>
                      </div>
                    </div>
                  </>
                ) : isProcessing ? (
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                    <p className="mt-2 text-sm text-gray-600">Processing your payment...</p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                      <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                    <h3 className="mt-3 text-lg font-medium text-gray-900">Payment Completed!</h3>
                    <p className="mt-2 text-sm text-gray-500">You're being redirected to add your property...</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex justify-between">
              {step > 1 && step < 4 && (
                <button
                  type="button"
                  onClick={goBack}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Back
                </button>
              )}

              {step < 4 ? (
                <button
                  type="submit"
                  className="ml-auto px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Continue
                </button>
              ) : !paymentSuccess && !isProcessing && (
                <button
                  type="submit"
                  className="ml-auto px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  I've Made the Payment
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}