"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaCalendar, 
  FaSignOutAlt, 
  FaEdit, 
  FaSave, 
  FaTimes, 
  FaEye, 
  FaEyeSlash, 
  FaCheckCircle,
  FaHome,
  FaCog,
  FaPlus,
  FaClock,
  FaCheck,
  FaDollarSign,
  FaMapMarkerAlt,
  FaHeart
} from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import { getCurrentUser, getUserProfile, updateUserProfile, changePassword, logoutUser, getUserFavorites } from '@/lib/auth';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import Image from 'next/image';

interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  avatar_url?: string;
  is_verified?: boolean;
  is_active?: boolean;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
  metadata?: any;
}

interface Property {
  id: number;
  title: string;
  country: string;
  state: string;
  city: string;
  price: number;
  sqft: number;
  description: string;
  categories: string[];
  images: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  approved_at?: string;
  rejected_at?: string;
  favorited_at?: string;
}

const DashboardPage: React.FC = () => {
  const router = useRouter();
  const supabase = createClientComponentClient();
  const [user, setUser] = useState<User | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'profile' | 'homes' | 'favorites'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    setIsMounted(true);
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      console.log('Dashboard - Loading user data...');
      
      // First try to get current user from session
      const currentUser = await getCurrentUser();
      console.log('Dashboard - Current user from session:', currentUser);
      
      if (!currentUser) {
        console.log('Dashboard - No current user found, redirecting to login');
        router.push('/?login=true');
        return;
      }
      
      // Always use the session user data since it's already complete
      console.log('Dashboard - Using session user data:', currentUser);
      setUser(currentUser);
      setFormData({
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        email: currentUser.email || ''
      });
      
      // Load user's properties
      await loadUserProperties(currentUser.id);
      await loadUserFavorites();
      
      console.log('Dashboard - User data set successfully');
      
    } catch (error) {
      console.error('Dashboard - Error loading user data:', error);
      toast.error('Failed to load user data');
      router.push('/?login=true');
    } finally {
      setLoading(false);
    }
  };

  const loadUserProperties = async (userId: string) => {
    try {
      setPropertiesLoading(true);
      console.log('Dashboard - Loading properties for user:', userId);
      
      const { data: propertiesData, error } = await supabase
        .from('pending_homes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error loading properties:', error);
        toast.error('Failed to load properties');
        return;
      }
      
      // Process images to get full Supabase URLs
      const processedProperties = (propertiesData || []).map((property: any) => {
        const processedImages = (property.images || []).map((url: string) => {
          // If it's already a full URL, return as is, otherwise construct Supabase URL
          if (url.startsWith('http')) {
            return url;
          }
          // Construct Supabase storage URL
          const { data: { publicUrl } } = supabase.storage
            .from('KanpurRealty')
            .getPublicUrl(url);
          return publicUrl;
        });
        
        return {
          ...property,
          images: processedImages
        };
      });
      
      console.log('Dashboard - Properties loaded:', processedProperties);
      setProperties(processedProperties);
      
    } catch (error) {
      console.error('Error loading properties:', error);
      toast.error('Failed to load properties');
    } finally {
      setPropertiesLoading(false);
    }
  };

  const loadUserFavorites = async () => {
    try {
      setFavoritesLoading(true);
      const result = await getUserFavorites();
      
      if (result.success) {
        // Process images for favorites
        const processedFavorites = result.data.map((property: any) => {
          const processedImages = (property.images || []).map((url: string) => {
            if (url.startsWith('http')) {
              return url;
            }
            const { data: { publicUrl } } = supabase.storage
              .from('KanpurRealty')
              .getPublicUrl(url);
            return publicUrl;
          });
          return {
            ...property,
            images: processedImages
          };
        });
        setFavorites(processedFavorites);
      } else {
        console.error('Error loading favorites:', result.error);
        toast.error('Failed to load favorites');
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      toast.error('Failed to load favorites');
    } finally {
      setFavoritesLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      setLoading(true);
      await updateUserProfile({
        name: formData.name,
        phone: formData.phone
      });
      
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      // Reload user data to get updated information
      await loadUserData();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    try {
      setLoading(true);
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      
      toast.success('Password changed successfully!');
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
      toast.success('Signed out successfully!');
      router.push('/');
      // Remove the reload to prevent showing "New Customer?" button
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number | string | null | undefined) => {
    // Handle null, undefined, NaN, or invalid values
    if (!amount || amount === 'NaN' || amount === null || amount === undefined) {
      return 'Price not available';
    }
    
    // If it's already a formatted string (like "₹25L", "₹1.5Cr"), return as is
    if (typeof amount === 'string') {
      // Check if it contains currency symbols or Indian real estate patterns
      if (amount.includes('₹') || amount.includes('L') || amount.includes('Cr') || amount.includes('Lakh') || amount.includes('Crore')) {
        return amount;
      }
      
      // Try to parse as number
      const numericAmount = parseFloat(amount);
      if (!isNaN(numericAmount) && numericAmount > 0) {
        // Convert to Indian currency format
        if (numericAmount >= 10000000) {
          // Convert to Crores
          const crores = numericAmount / 10000000;
          return `₹${crores.toFixed(1)}Cr`;
        } else if (numericAmount >= 100000) {
          // Convert to Lakhs
          const lakhs = numericAmount / 100000;
          return `₹${lakhs.toFixed(1)}L`;
        } else {
          // For smaller amounts, show in thousands
          const thousands = numericAmount / 1000;
          return `₹${thousands.toFixed(0)}K`;
        }
      }
    }
    
    // If it's a number
    if (typeof amount === 'number' && amount > 0) {
      if (amount >= 10000000) {
        // Convert to Crores
        const crores = amount / 10000000;
        return `₹${crores.toFixed(1)}Cr`;
      } else if (amount >= 100000) {
        // Convert to Lakhs
        const lakhs = amount / 100000;
        return `₹${lakhs.toFixed(1)}L`;
      } else {
        // For smaller amounts, show in thousands
        const thousands = amount / 1000;
        return `₹${thousands.toFixed(0)}K`;
      }
    }
    
    return 'Price not available';
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { 
        icon: FaClock, 
        color: 'bg-yellow-100 text-yellow-800', 
        text: 'Under Review' 
      },
      approved: { 
        icon: FaCheck, 
        color: 'bg-green-100 text-green-800', 
        text: 'Approved' 
      },
      rejected: { 
        icon: FaTimes, 
        color: 'bg-red-100 text-red-800', 
        text: 'Rejected' 
      }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="mr-1 h-3 w-3" />
        {config.text}
      </span>
    );
  };

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer 
        position="top-center" 
        autoClose={3000}
        toastClassName="rounded-lg shadow-lg"
        progressClassName="bg-gradient-to-r from-blue-500 to-purple-500"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <FaHome className="text-2xl text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                  <p className="text-gray-600">Welcome back, {user?.name || 'User'}!</p>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <FaSignOutAlt />
                <span>Sign Out</span>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Navigation Sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 sticky top-4 sm:top-8">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Navigation</h3>
                <nav className="space-y-1 sm:space-y-2">
                  <button
                    onClick={() => setActiveSection('profile')}
                    className={`w-full text-left px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors flex items-center space-x-2 sm:space-x-3 text-sm sm:text-base ${
                      activeSection === 'profile'
                        ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-500'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <FaUser className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span>Profile</span>
                  </button>
                  
                  <button
                    onClick={() => setActiveSection('homes')}
                    className={`w-full text-left px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors flex items-center space-x-2 sm:space-x-3 text-sm sm:text-base ${
                      activeSection === 'homes'
                        ? 'bg-green-100 text-green-700 border-l-4 border-green-500'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <FaHome className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="truncate">My Homes ({properties.length})</span>
                  </button>
                  
                  <button
                    onClick={() => setActiveSection('favorites')}
                    className={`w-full text-left px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors flex items-center space-x-2 sm:space-x-3 text-sm sm:text-base ${
                      activeSection === 'favorites'
                        ? 'bg-red-100 text-red-700 border-l-4 border-red-500'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <FaHeart className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="truncate">Favorites ({favorites.length})</span>
                  </button>
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Section Content */}
              {activeSection === 'profile' && (
                <div className="space-y-4 sm:space-y-6">
                  {/* Welcome Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 text-white relative overflow-hidden"
                  >
                    <div className="relative z-10">
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">Welcome back, {user?.name || 'User'}! 👋</h2>
                      <p className="text-blue-100 text-sm sm:text-base lg:text-lg">Manage your profile and account settings</p>
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 sm:w-48 sm:h-48 lg:w-64 lg:h-64 bg-white opacity-10 rounded-full -translate-y-16 sm:-translate-y-24 lg:-translate-y-32 translate-x-16 sm:translate-x-24 lg:translate-x-32"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-36 sm:h-36 lg:w-48 lg:h-48 bg-white opacity-5 rounded-full translate-y-12 sm:translate-y-18 lg:translate-y-24 -translate-x-12 sm:-translate-x-18 lg:-translate-x-24"></div>
                  </motion.div>

                  {/* Profile Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:p-8"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
                      <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 flex items-center">
                        <FaUser className="mr-2 sm:mr-3 text-blue-600 h-5 w-5 sm:h-6 sm:w-6" />
                        Profile Information
                      </h2>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsEditing(!isEditing)}
                        className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm sm:text-base ${
                          isEditing 
                            ? 'bg-gray-500 hover:bg-gray-600 text-white' 
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {isEditing ? <FaTimes className="h-4 w-4" /> : <FaEdit className="h-4 w-4" />}
                        <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                      </motion.button>
                    </div>

                    <div className="space-y-4 sm:space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={formData.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                            />
                          ) : (
                            <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 rounded-lg text-gray-900 text-sm sm:text-base">{user?.name || 'Not provided'}</div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                          <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 rounded-lg text-gray-900 flex items-center text-sm sm:text-base">
                            <span className="truncate">{user?.email || 'Not provided'}</span>
                            <MdVerified className="ml-2 text-green-500 flex-shrink-0" />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                          {isEditing ? (
                            <input
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => setFormData({...formData, phone: e.target.value})}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                            />
                          ) : (
                            <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 rounded-lg text-gray-900 text-sm sm:text-base">{user?.phone || 'Not provided'}</div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
                          <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 rounded-lg text-gray-900 text-sm sm:text-base">
                            {user?.created_at ? formatDate(user.created_at) : 'Not available'}
                          </div>
                        </div>
                      </div>

                      {isEditing && (
                        <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4 pt-4 sm:pt-6 border-t">
                          <button
                            onClick={() => setIsEditing(false)}
                            className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleProfileUpdate}
                            disabled={loading}
                            className="px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm sm:text-base"
                          >
                            {loading ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}

              {activeSection === 'homes' && (
                <div className="space-y-4 sm:space-y-6">
                  {/* My Properties Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 border border-gray-100"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
                      <div>
                        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 flex items-center">
                          <FaHome className="mr-2 sm:mr-3 text-blue-600 h-5 w-5 sm:h-6 sm:w-6" />
                          My Properties
                        </h2>
                        <p className="text-gray-600 mt-1 text-sm sm:text-base">Track the status of your submitted properties</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => router.push('/addhome')}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 text-sm sm:text-base"
                      >
                        <FaPlus className="h-4 w-4" />
                        <span>Add New Property</span>
                      </motion.button>
                    </div>

                    {propertiesLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span className="ml-3 text-gray-600">Loading properties...</span>
                      </div>
                    ) : properties.length === 0 ? (
                      <div className="text-center py-12">
                        <FaHome className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No properties submitted yet</h3>
                        <p className="text-gray-600 mb-4">Start by adding your first property to get started!</p>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => router.push('/addhome')}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                        >
                          Add Your First Property
                        </motion.button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {properties.map((property, index) => (
                          <motion.div
                            key={property.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 sm:p-6 border border-gray-200 hover:shadow-xl transition-all duration-300 hover:border-blue-200 group"
                          >
                            <div className="relative h-48 sm:h-56 w-full mb-4 sm:mb-6 rounded-xl overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300 group-hover:scale-105 transition-transform duration-300">
                              {property.images && property.images.length > 0 ? (
                      <Image
                                  src={property.images[0]}
                                  alt={property.title}
                                  fill
                                  className="object-cover"
                                  unoptimized
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNiAxMkMxOC4yMDkxIDEyIDIwIDEzLjc5MDkgMjAgMTZDMjAgMTguMjA5MSAxOC4yMDkxIDIwIDE2IDIwQzEzLjc5MDkgMjAgMTIgMTguMjA5MSAxMiAxNkMxMiAxMy43OTA5IDEzLjc5MDkgMTIgMTYgMTJaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik04IDI0QzggMjIuODk1NCA4Ljg5NTQzIDIyIDEwIDIySDIyQzIzLjEwNDYgMjIgMjQgMjIuODk1NCAyNCAyNFYyNkgyNFYyNEMyNCAyMS43OTA5IDIyLjIwOTEgMjAgMjAgMjBIMTJDMTAuODk1NCAyMCAxMCAyMC44OTU0IDEwIDIyVjI0SDhWMTJaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=';
                                  }}
                      />
                    ) : (
                                <div className="flex items-center justify-center h-full">
                                  <FaHome className="text-5xl text-gray-400" />
                                </div>
                              )}
                              <div className="absolute top-3 right-3">
                                {getStatusBadge(property.status)}
                              </div>
                              {property.images && property.images.length > 1 && (
                                <div className="absolute bottom-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs">
                                  +{property.images.length - 1} more
                                </div>
                              )}
                            </div>

                            <div className="space-y-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                                  {property.title}
                                </h3>
                                <div className="flex items-center text-gray-600 text-sm">
                                  <FaMapMarkerAlt className="mr-1 h-4 w-4" />
                                  <span>{property.city}, {property.country}</span>
                                </div>
                              </div>

                              <div className="flex justify-between items-center">
                                <div className="flex items-center text-green-600">
                                  <FaDollarSign className="mr-1 h-4 w-4" />
                                  <span className="font-semibold">{formatCurrency(property.price)}</span>
                                </div>
                                {property.sqft && (
                                  <div className="text-gray-600 text-sm">
                                    {property.sqft} sqft
                                  </div>
                                )}
                              </div>

                              {property.status === 'approved' && property.approved_at && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                  <div className="flex items-center text-green-700">
                                    <FaCheck className="mr-2 h-4 w-4" />
                                    <span className="text-sm font-medium">Approved {formatDate(property.approved_at)}</span>
                                  </div>
                                </div>
                              )}

                              {property.status === 'rejected' && property.rejected_at && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                  <div className="flex items-center text-red-700">
                                    <FaTimes className="mr-2 h-4 w-4" />
                                    <span className="text-sm font-medium">Rejected {formatDate(property.rejected_at)}</span>
                                  </div>
                                </div>
                              )}

                              {property.status === 'pending' && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                  <div className="flex items-center text-yellow-700">
                                    <FaClock className="mr-2 h-4 w-4" />
                                    <span className="text-sm font-medium">Under review by our team</span>
                                  </div>
                      </div>
                    )}
                    </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </div>
              )}

              {activeSection === 'favorites' && (
                <div className="space-y-6">
                  {/* My Favorites Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg p-8 border border-gray-100"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                          <FaHeart className="mr-3 text-red-500" />
                          My Favorites
                        </h2>
                        <p className="text-gray-600 mt-2">Properties you've marked as favorites</p>
                      </div>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="flex items-center text-red-700">
                          <FaHeart className="mr-2 h-4 w-4" />
                          <span className="text-sm font-medium">{favorites.length} Favorites</span>
                        </div>
                      </div>
                    </div>

                    {favoritesLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                        <span className="ml-3 text-gray-600">Loading favorites...</span>
                      </div>
                    ) : favorites.length === 0 ? (
                      <div className="text-center py-12">
                        <FaHeart className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
                        <p className="text-gray-600 mb-4">Start exploring properties and add them to your favorites!</p>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => router.push('/')}
                          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                        >
                          Browse Properties
                        </motion.button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favorites.map((property, index) => (
                          <motion.div
                            key={property.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-gradient-to-br from-red-50 to-white rounded-xl p-6 border border-red-200 hover:shadow-xl transition-all duration-300 hover:border-red-300 group"
                          >
                            <div className="relative h-56 w-full mb-6 rounded-xl overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300 group-hover:scale-105 transition-transform duration-300">
                              {property.images && property.images.length > 0 ? (
                                <Image
                                  src={property.images[0]}
                                  alt={property.title}
                                  fill
                                  className="object-cover"
                                  unoptimized
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNiAxMkMxOC4yMDkxIDEyIDIwIDEzLjc5MDkgMjAgMTZDMjAgMTguMjA5MSAxOC4yMDkxIDIwIDE2IDIwQzEzLjc5MDkgMjAgMTIgMTguMjA5MSAxMiAxNkMxMiAxMy43OTA5IDEzLjc5MDkgMTIgMTYgMTJaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik04IDI0QzggMjIuODk1NCA4Ljg5NTQzIDIyIDEwIDIySDIyQzIzLjEwNDYgMjIgMjQgMjIuODk1NCAyNCAyNFYyNkgyNFYyNEMyNCAyMS43OTA5IDIyLjIwOTEgMjAgMjAgMjBIMTJDMTAuODk1NCAyMCAxMCAyMC44OTU0IDEwIDIyVjI0SDhWMTJaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=';
                                  }}
                                />
                              ) : (
                                <div className="flex items-center justify-center h-full">
                                  <FaHome className="text-5xl text-gray-400" />
                                </div>
                              )}
                              <div className="absolute top-3 right-3">
                                <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center">
                                  <FaHeart className="mr-1 h-3 w-3 fill-current" />
                                  Favorited
                                </div>
                              </div>
                              {property.images && property.images.length > 1 && (
                                <div className="absolute bottom-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs">
                                  +{property.images.length - 1} more
                                </div>
                              )}
                            </div>

                            <div className="space-y-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                                  {property.title}
                                </h3>
                                <div className="flex items-center text-gray-600 text-sm">
                                  <FaMapMarkerAlt className="mr-1 h-4 w-4" />
                                  <span>{property.city}, {property.country}</span>
                                </div>
                              </div>

                              <div className="flex justify-between items-center">
                                <div className="flex items-center text-green-600">
                                  <FaDollarSign className="mr-1 h-4 w-4" />
                                  <span className="font-semibold">{formatCurrency(property.price)}</span>
                                </div>
                                {property.sqft && (
                                  <div className="text-gray-600 text-sm">
                                    {property.sqft} sqft
                                  </div>
                                )}
                              </div>

                              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                <div className="flex items-center text-red-700">
                                  <FaHeart className="mr-2 h-4 w-4" />
                                  <span className="text-sm font-medium">
                                    Favorited {property.favorited_at ? formatDate(property.favorited_at) : ''}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </div>
        )}
      </div>
    </div>
        </div>
      </div>
    </>
  );
}

export default DashboardPage;
