"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
  FaHeart,
  FaStar,
  FaChartLine,
  FaBuilding,
  FaGem,
  FaTrash,
  FaExclamationTriangle
} from 'react-icons/fa';
import { MdVerified, MdDashboard, MdTrendingUp } from 'react-icons/md';
import { HiSparkles, HiLocationMarker } from 'react-icons/hi';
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
  user_id: string;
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
  const [activeSection, setActiveSection] = useState<'profile' | 'homes' | 'favorites' | 'removal-requests'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showRemovalModal, setShowRemovalModal] = useState(false);
  const [selectedPropertyForRemoval, setSelectedPropertyForRemoval] = useState<Property | null>(null);
  const [removalReason, setRemovalReason] = useState('');
  const [isSubmittingRemoval, setIsSubmittingRemoval] = useState(false);
  const [userRemovalRequests, setUserRemovalRequests] = useState<any[]>([]);
  const [removalRequestsLoading, setRemovalRequestsLoading] = useState(false);
  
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
      await loadUserRemovalRequests();
      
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

  const loadUserRemovalRequests = async () => {
    if (!user?.id) return;
    
    try {
      setRemovalRequestsLoading(true);
      console.log('Loading removal requests for user:', user.id);
      
      const { data: removalData, error } = await supabase
        .from('property_removal_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error loading removal requests:', error);
        // Don't show error if table doesn't exist yet
        if (error.code !== '42P01') {
          toast.error('Failed to load removal requests');
        }
        setUserRemovalRequests([]);
        return;
      }
      
      console.log('Removal requests loaded:', removalData);
      setUserRemovalRequests(removalData || []);
      
    } catch (error) {
      console.error('Error loading removal requests:', error);
      setUserRemovalRequests([]);
    } finally {
      setRemovalRequestsLoading(false);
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

  const handleRemovalRequest = (property: Property) => {
    setSelectedPropertyForRemoval(property);
    setShowRemovalModal(true);
    setRemovalReason('');
  };

  const handleCloseRemovalModal = () => {
    setShowRemovalModal(false);
    setSelectedPropertyForRemoval(null);
    setRemovalReason('');
    setIsSubmittingRemoval(false);
  };

  const handleSubmitRemovalRequest = async () => {
    if (!selectedPropertyForRemoval || !removalReason.trim()) {
      toast.error('Please provide a reason for removal');
      return;
    }

    if (!user?.id) {
      toast.error('User not authenticated. Please refresh and try again.');
      return;
    }

    try {
      setIsSubmittingRemoval(true);
      
      // Debug: Check current user session
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Current session:', session?.user?.id);
      console.log('User from state:', user.id);
      console.log('Property details:', {
        id: selectedPropertyForRemoval.id,
        title: selectedPropertyForRemoval.title,
        user_id: selectedPropertyForRemoval.user_id || 'not available'
      });
      
      // Use session user ID if available, fallback to state user ID
      const userId = session?.user?.id || user.id;
      
      // Create removal request with minimal required fields
      const insertData = {
        property_id: selectedPropertyForRemoval.id,
        user_id: userId,
        property_title: selectedPropertyForRemoval.title,
        removal_reason: removalReason.trim(),
        request_status: 'pending'
      };
      
      console.log('Inserting data:', insertData);
      
      const { data, error } = await supabase
        .from('property_removal_requests')
        .insert(insertData)
        .select();

      if (error) {
        console.error('Supabase error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        
        // Handle specific error cases
        if (error.code === '42501') {
          toast.error('Permission denied. The database table may need to be set up. Please contact support.');
        } else if (error.code === '23503') {
          toast.error('Database reference error. Please contact support to set up the removal requests table.');
        } else if (error.code === '42P01') {
          toast.error('The removal requests table does not exist. Please contact support to set it up.');
        } else {
          toast.error(`Database error: ${error.message}. Please contact support.`);
        }
        return;
      }

      console.log('Removal request submitted successfully:', data);
      toast.success('Removal request submitted successfully! Your property will be reviewed and removed within 2-3 days.');
      
      // Refresh removal requests to show the new one
      await loadUserRemovalRequests();
      
      handleCloseRemovalModal();
      
    } catch (error) {
      console.error('Error submitting removal request:', error);
      toast.error('An unexpected error occurred. Please try again or contact support.');
    } finally {
      setIsSubmittingRemoval(false);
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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="mx-auto mb-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-cyan-500/20 border-b-cyan-500 rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-2">
              The Plotify
            </h3>
            <p className="text-purple-200">Initializing your dashboard...</p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="mb-6">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-20 h-20 border-4 border-cyan-500/20 border-b-cyan-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
              <div className="absolute inset-2 w-16 h-16 border-2 border-blue-500/10 border-r-blue-400 rounded-full animate-spin" style={{ animationDuration: '3s' }}></div>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-2xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent mb-2">
              Welcome to The Plotify
            </h3>
            <p className="text-purple-200 mb-4">Loading your personalized dashboard...</p>
            <div className="w-64 h-1 bg-white/10 rounded-full mx-auto overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full animate-pulse"></div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer 
        position="top-center" 
        autoClose={3000}
        toastClassName="rounded-xl shadow-2xl backdrop-blur-sm"
        progressClassName="bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-white/10 backdrop-blur-md border-b border-white/20 shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <div className="relative p-4 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl shadow-lg hover:scale-110 transition-transform duration-300">
                  <FaGem className="text-2xl text-white" />
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl blur opacity-75"></div>
                </div>
                <div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent">
                      The Plotify Dashboard
                    </h1>
                    <div className="flex items-center space-x-2 mt-1">
                      <HiSparkles className="text-yellow-400 text-lg" />
                      <p className="text-purple-200">Welcome back, {user?.name || 'User'}!</p>
                      <HiSparkles className="text-yellow-400 text-lg" />
                    </div>
                  </motion.div>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSignOut}
                className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl font-medium shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/20 backdrop-blur-sm"
              >
                <FaSignOutAlt className="text-lg" />
                <span>Sign Out</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Navigation Sidebar */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-4 sm:p-6 sticky top-4 sm:top-8 border border-white/20"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-lg">
                    <MdDashboard className="text-white text-lg" />
                  </div>
                  <h3 className="text-lg font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                    Navigation
                  </h3>
                </div>
                
                <nav className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveSection('profile')}
                    className={`w-full text-left px-4 py-4 rounded-xl transition-all duration-300 flex items-center space-x-3 text-sm sm:text-base relative overflow-hidden group ${
                      activeSection === 'profile'
                        ? 'bg-gradient-to-r from-purple-500/20 to-cyan-500/20 text-white border-l-4 border-purple-400 shadow-lg'
                        : 'text-purple-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className={`p-2 rounded-lg transition-all duration-300 ${
                      activeSection === 'profile' 
                        ? 'bg-gradient-to-r from-purple-500 to-cyan-500 shadow-lg' 
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <FaUser className="h-4 w-4" />
                    </div>
                    <span className="font-medium">Profile</span>
                    {activeSection === 'profile' && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute right-3 w-2 h-2 bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full"
                      />
                    )}
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveSection('homes')}
                    className={`w-full text-left px-4 py-4 rounded-xl transition-all duration-300 flex items-center space-x-3 text-sm sm:text-base relative overflow-hidden group ${
                      activeSection === 'homes'
                        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-white border-l-4 border-emerald-400 shadow-lg'
                        : 'text-purple-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className={`p-2 rounded-lg transition-all duration-300 ${
                      activeSection === 'homes' 
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg' 
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <FaBuilding className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <span className="font-medium">My Properties</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full text-xs font-medium">
                          {properties.length}
                        </div>
                      </div>
                    </div>
                    {activeSection === 'homes' && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute right-3 w-2 h-2 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full"
                      />
                    )}
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveSection('favorites')}
                    className={`w-full text-left px-4 py-4 rounded-xl transition-all duration-300 flex items-center space-x-3 text-sm sm:text-base relative overflow-hidden group ${
                      activeSection === 'favorites'
                        ? 'bg-gradient-to-r from-rose-500/20 to-pink-500/20 text-white border-l-4 border-rose-400 shadow-lg'
                        : 'text-purple-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className={`p-2 rounded-lg transition-all duration-300 ${
                      activeSection === 'favorites' 
                        ? 'bg-gradient-to-r from-rose-500 to-pink-500 shadow-lg' 
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <FaHeart className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <span className="font-medium">Favorites</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full text-xs font-medium">
                          {favorites.length}
                        </div>
                      </div>
                    </div>
                    {activeSection === 'favorites' && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute right-3 w-2 h-2 bg-gradient-to-r from-rose-400 to-pink-400 rounded-full"
                      />
                    )}
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveSection('removal-requests')}
                    className={`w-full text-left px-4 py-4 rounded-xl transition-all duration-300 flex items-center space-x-3 text-sm sm:text-base relative overflow-hidden group ${
                      activeSection === 'removal-requests'
                        ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border-l-4 border-orange-400 shadow-lg'
                        : 'text-purple-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className={`p-2 rounded-lg transition-all duration-300 ${
                      activeSection === 'removal-requests' 
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 shadow-lg' 
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <FaTrash className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <span className="font-medium">Removal Requests</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded-full text-xs font-medium">
                          {userRemovalRequests.length}
                        </div>
                      </div>
                    </div>
                    {activeSection === 'removal-requests' && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute right-3 w-2 h-2 bg-gradient-to-r from-orange-400 to-red-400 rounded-full"
                      />
                    )}
                  </motion.button>
                </nav>
                
                {/* Stats Cards */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gradient-to-br from-purple-500/10 to-cyan-500/10 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center space-x-2">
                        <FaChartLine className="text-purple-400 text-sm" />
                        <span className="text-purple-200 text-xs">Total</span>
                      </div>
                      <div className="text-white font-bold text-lg mt-1">{properties.length}</div>
                    </div>
                    <div className="bg-gradient-to-br from-rose-500/10 to-pink-500/10 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center space-x-2">
                        <FaStar className="text-rose-400 text-sm" />
                        <span className="text-rose-200 text-xs">Liked</span>
                      </div>
                      <div className="text-white font-bold text-lg mt-1">{favorites.length}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 mt-3">
                    <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center space-x-2">
                        <FaTrash className="text-orange-400 text-sm" />
                        <span className="text-orange-200 text-xs">Removal Requests</span>
                      </div>
                      <div className="text-white font-bold text-lg mt-1">{userRemovalRequests.length}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Section Content */}
              {activeSection === 'profile' && (
                <div className="space-y-6">
                  {/* Welcome Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 rounded-3xl p-8 text-white overflow-hidden shadow-2xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-cyan-600/20 backdrop-blur-sm"></div>
                    <div className="relative z-10">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="text-4xl animate-bounce">
                          👋
                    </div>
                        <div>
                          <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-yellow-200 to-white bg-clip-text text-transparent">
                            Welcome back to The Plotify!
                          </h2>
                          <p className="text-purple-100 text-lg mt-2">
                            Hello {user?.name || 'User'}, ready to manage your real estate journey?
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6 mt-6">
                        <div className="flex items-center space-x-2">
                          <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <FaBuilding className="text-white" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-white">{properties.length}</div>
                            <div className="text-purple-200 text-sm">Properties</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <FaHeart className="text-white" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-white">{favorites.length}</div>
                            <div className="text-purple-200 text-sm">Favorites</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <MdTrendingUp className="text-white" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-white">Active</div>
                            <div className="text-purple-200 text-sm">Status</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Floating Elements */}
                    <div className="absolute top-4 right-4 w-32 h-32 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 rounded-full blur-xl"></div>
                    <div className="absolute bottom-4 left-4 w-24 h-24 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-xl"></div>
                    <div className="absolute top-1/2 right-8 w-16 h-16 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-full blur-lg"></div>
                  </motion.div>

                  {/* Profile Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl shadow-lg">
                          <FaUser className="text-white text-xl" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                        Profile Information
                      </h2>
                          <p className="text-purple-200 text-sm">Manage your personal details</p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsEditing(!isEditing)}
                        className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-medium transition-all duration-300 border ${
                          isEditing 
                            ? 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white border-gray-400/20' 
                            : 'bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white border-purple-400/20'
                        } shadow-lg`}
                      >
                        {isEditing ? <FaTimes className="h-4 w-4" /> : <FaEdit className="h-4 w-4" />}
                        <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
                      </motion.button>
                    </div>

                    <div className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-medium text-purple-200 mb-2 flex items-center space-x-2">
                            <FaUser className="h-4 w-4 text-purple-400" />
                            <span>Full Name</span>
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={formData.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:ring-2 focus:ring-purple-400 focus:border-transparent backdrop-blur-sm transition-all duration-300"
                              placeholder="Enter your full name"
                            />
                          ) : (
                            <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white backdrop-blur-sm">
                              {user?.name || 'Not provided'}
                        </div>
                          )}
                        </motion.div>

                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-medium text-purple-200 mb-2 flex items-center space-x-2">
                            <FaEnvelope className="h-4 w-4 text-purple-400" />
                            <span>Email Address</span>
                          </label>
                          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white flex items-center backdrop-blur-sm">
                            <span className="truncate flex-1">{user?.email || 'Not provided'}</span>
                            <div className="flex items-center space-x-2 ml-3">
                              <MdVerified className="text-emerald-400 h-5 w-5" />
                              <span className="text-emerald-400 text-xs font-medium">Verified</span>
                          </div>
                        </div>
                        </motion.div>

                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-medium text-purple-200 mb-2 flex items-center space-x-2">
                            <FaPhone className="h-4 w-4 text-purple-400" />
                            <span>Phone Number</span>
                          </label>
                          {isEditing ? (
                            <input
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => setFormData({...formData, phone: e.target.value})}
                              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:ring-2 focus:ring-purple-400 focus:border-transparent backdrop-blur-sm transition-all duration-300"
                              placeholder="Enter your phone number"
                            />
                          ) : (
                            <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white backdrop-blur-sm">
                              {user?.phone || 'Not provided'}
                        </div>
                          )}
                        </motion.div>

                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-medium text-purple-200 mb-2 flex items-center space-x-2">
                            <FaCalendar className="h-4 w-4 text-purple-400" />
                            <span>Member Since</span>
                          </label>
                          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white backdrop-blur-sm">
                            {user?.created_at ? formatDate(user.created_at) : 'Not available'}
                          </div>
                        </motion.div>
                      </div>

                      {isEditing && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-white/10"
                        >
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsEditing(false)}
                            className="px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 backdrop-blur-sm"
                          >
                            Cancel
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleProfileUpdate}
                            disabled={loading}
                            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 disabled:opacity-50 shadow-lg font-medium"
                          >
                            {loading ? (
                              <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Saving...</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <FaSave className="h-4 w-4" />
                                <span>Save Changes</span>
                        </div>
                            )}
                          </motion.button>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}

              {activeSection === 'homes' && (
                <div className="space-y-6">
                  {/* My Properties Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl shadow-lg">
                          <FaBuilding className="text-white text-xl" />
                        </div>
                      <div>
                          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                            My Properties Portfolio
                        </h2>
                          <p className="text-emerald-200 text-sm mt-1">Track and manage your real estate listings</p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ 
                          scale: 1.05, 
                          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                          y: -2
                        }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => router.push('/addhome')}
                        className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center space-x-3 border border-emerald-400/20"
                      >
                        <FaPlus className="h-5 w-5" />
                        <span>Add New Property</span>
                        <HiSparkles className="h-4 w-4 text-yellow-300" />
                      </motion.button>
                    </div>

                    {propertiesLoading ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <div className="relative">
                          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500/30 border-t-emerald-500"></div>
                          <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-4 border-emerald-500/20"></div>
                        </div>
                        <span className="mt-4 text-emerald-200 font-medium">Loading your properties...</span>
                      </div>
                    ) : properties.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="mb-6">
                          <div className="mx-auto w-24 h-24 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-emerald-400/20 animate-pulse">
                            <FaBuilding className="h-10 w-10 text-emerald-400" />
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Ready to start your property journey?</h3>
                        <p className="text-emerald-200 mb-6 max-w-md mx-auto">
                          List your first property on The Plotify and reach thousands of potential buyers and renters!
                        </p>
                        <motion.button
                          whileHover={{ 
                            scale: 1.05, 
                            boxShadow: "0 20px 40px rgba(0,0,0,0.3)" 
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => router.push('/addhome')}
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-8 py-4 rounded-xl font-medium transition-all duration-300 shadow-lg flex items-center space-x-3 mx-auto"
                        >
                          <FaPlus className="h-5 w-5" />
                          <span>List Your First Property</span>
                          <HiSparkles className="h-4 w-4 text-yellow-300" />
                        </motion.button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map((property, index) => (
                          <motion.div
                            key={property.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ 
                              y: -8,
                              scale: 1.02
                            }}
                            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-500 group hover:border-emerald-400/50 relative overflow-hidden"
                          >
                            {/* Gradient overlay on hover */}
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                            
                            <div className="relative h-56 w-full mb-6 rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 group-hover:scale-105 transition-all duration-500 shadow-lg">
                              {property.images && property.images.length > 0 ? (
                      <Image
                                  src={property.images[0]}
                                  alt={property.title}
                                  fill
                                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                                  unoptimized
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNiAxMkMxOC4yMDkxIDEyIDIwIDEzLjc5MDkgMjAgMTZDMjAgMTguMjA5MSAxOC4yMDkxIDIwIDE2IDIwQzEzLjc5MDkgMjAgMTIgMTguMjA5MSAxMiAxNkMxMiAxMy43OTA5IDEzLjc5MDkgMTIgMTYgMTJaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik04IDI0QzggMjIuODk1NCA4Ljg5NTQzIDIyIDEwIDIySDIyQzIzLjEwNDYgMjIgMjQgMjIuODk1NCAyNCAyNFYyNkgyNFYyNEMyNCAyMS43OTA5IDIyLjIwOTEgMjAgMjAgMjBIMTJDMTAuODk1NCAyMCAxMCAyMC44OTU0IDEwIDIyVjI0SDhWMTJaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=';
                                  }}
                      />
                    ) : (
                                <div className="flex items-center justify-center h-full">
                                  <FaBuilding className="text-6xl text-slate-500" />
                                </div>
                              )}
                              
                              {/* Status Badge */}
                              <div className="absolute top-3 right-3">
                                {getStatusBadge(property.status)}
                              </div>
                              
                              {/* Image Count */}
                              {property.images && property.images.length > 1 && (
                                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                                  <div className="w-1 h-1 bg-white rounded-full"></div>
                                  <span>+{property.images.length - 1} more</span>
                                </div>
                              )}
                              
                              {/* Hover overlay */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>

                            <div className="relative space-y-4 z-10">
                              <div>
                                <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-emerald-300 transition-colors duration-300">
                                  {property.title}
                                </h3>
                                <div className="flex items-center text-emerald-200 text-sm">
                                  <HiLocationMarker className="mr-1 h-4 w-4 text-emerald-400" />
                                  <span>{property.city}, {property.country}</span>
                                </div>
                              </div>

                              <div className="flex justify-between items-center">
                                <div className="flex items-center">
                                  <div className="p-2 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-lg backdrop-blur-sm border border-emerald-400/20">
                                    <FaDollarSign className="h-4 w-4 text-emerald-400" />
                                  </div>
                                  <span className="ml-2 font-bold text-white text-lg">{formatCurrency(property.price)}</span>
                                </div>
                                {property.sqft && (
                                  <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                                    <span className="text-white text-sm font-medium">{property.sqft} sqft</span>
                                  </div>
                                )}
                              </div>

                              {property.status === 'approved' && property.approved_at && (
                                <div className="bg-gradient-to-r from-emerald-500/20 to-green-500/20 border border-emerald-400/30 rounded-xl p-3 backdrop-blur-sm">
                                  <div className="flex items-center text-emerald-300">
                                    <div className="p-1 bg-emerald-500 rounded-full mr-2">
                                      <FaCheck className="h-3 w-3 text-white" />
                                    </div>
                                    <span className="text-sm font-medium">Approved {formatDate(property.approved_at)}</span>
                                  </div>
                                </div>
                              )}

                              {property.status === 'rejected' && property.rejected_at && (
                                <div className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-400/30 rounded-xl p-3 backdrop-blur-sm">
                                  <div className="flex items-center text-red-300">
                                    <div className="p-1 bg-red-500 rounded-full mr-2">
                                      <FaTimes className="h-3 w-3 text-white" />
                                    </div>
                                    <span className="text-sm font-medium">Rejected {formatDate(property.rejected_at)}</span>
                                  </div>
                                </div>
                              )}

                              {property.status === 'pending' && (
                                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-xl p-3 backdrop-blur-sm">
                                  <div className="flex items-center text-yellow-300">
                                    <div className="p-1 bg-yellow-500 rounded-full mr-2 animate-pulse">
                                      <FaClock className="h-3 w-3 text-white" />
                                    </div>
                                    <span className="text-sm font-medium">Under review by our team</span>
                                  </div>
                      </div>
                    )}

                              {/* Remove Property Button */}
                              <div className="mt-4 pt-4 border-t border-white/10">
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleRemovalRequest(property)}
                                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-400/30 text-red-300 rounded-lg hover:bg-red-500/30 transition-all duration-300 backdrop-blur-sm"
                                >
                                  <FaTrash className="h-3 w-3" />
                                  <span className="text-sm font-medium">Request Removal</span>
                                </motion.button>
                              </div>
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
                    className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl shadow-lg animate-pulse">
                          <FaHeart className="text-white text-xl" />
                        </div>
                      <div>
                          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-rose-200 bg-clip-text text-transparent">
                            My Favorite Properties
                        </h2>
                          <p className="text-rose-200 text-sm mt-1">Your curated collection of dream properties</p>
                      </div>
                      </div>
                      <div className="bg-gradient-to-r from-rose-500/20 to-pink-500/20 border border-rose-400/30 rounded-xl p-4 backdrop-blur-sm">
                        <div className="flex items-center text-rose-300">
                          <FaHeart className="mr-2 h-5 w-5 text-rose-400 animate-pulse" />
                          <div>
                            <div className="text-2xl font-bold text-white">{favorites.length}</div>
                            <div className="text-rose-200 text-sm">Favorites</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {favoritesLoading ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <div className="relative">
                          <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-500/30 border-t-rose-500"></div>
                          <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-4 border-rose-500/20"></div>
                        </div>
                        <span className="mt-4 text-rose-200 font-medium">Loading your favorites...</span>
                      </div>
                    ) : favorites.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="mb-6">
                          <div className="mx-auto w-24 h-24 bg-gradient-to-r from-rose-500/20 to-pink-500/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-rose-400/20 animate-pulse">
                            <FaHeart className="h-10 w-10 text-rose-400" />
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Start building your wishlist!</h3>
                        <p className="text-rose-200 mb-6 max-w-md mx-auto">
                          Discover amazing properties on The Plotify and save your favorites for later viewing.
                        </p>
                        <motion.button
                          whileHover={{ 
                            scale: 1.05, 
                            boxShadow: "0 20px 40px rgba(0,0,0,0.3)" 
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => router.push('/')}
                          className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white px-8 py-4 rounded-xl font-medium transition-all duration-300 shadow-lg flex items-center space-x-3 mx-auto"
                        >
                          <FaHeart className="h-5 w-5" />
                          <span>Explore Properties</span>
                          <HiSparkles className="h-4 w-4 text-yellow-300" />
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
                            whileHover={{ 
                              y: -8,
                              scale: 1.02
                            }}
                            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-500 group hover:border-rose-400/50 relative overflow-hidden"
                          >
                            {/* Gradient overlay on hover */}
                            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                            
                            <div className="relative h-56 w-full mb-6 rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 group-hover:scale-105 transition-all duration-500 shadow-lg">
                              {property.images && property.images.length > 0 ? (
                                <Image
                                  src={property.images[0]}
                                  alt={property.title}
                                  fill
                                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                                  unoptimized
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNiAxMkMxOC4yMDkxIDEyIDIwIDEzLjc5MDkgMjAgMTZDMjAgMTguMjA5MSAxOC4yMDkxIDIwIDE2IDIwQzEzLjc5MDkgMjAgMTIgMTguMjA5MSAxMiAxNkMxMiAxMy43OTA5IDEzLjc5MDkgMTIgMTYgMTJaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik04IDI0QzggMjIuODk1NCA4Ljg5NTQzIDIyIDEwIDIySDIyQzIzLjEwNDYgMjIgMjQgMjIuODk1NCAyNCAyNFYyNkgyNFYyNEMyNCAyMS43OTA5IDIyLjIwOTEgMjAgMjAgMjBIMTJDMTAuODk1NCAyMCAxMCAyMC44OTU0IDEwIDIyVjI0SDhWMTJaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=';
                                  }}
                                />
                              ) : (
                                <div className="flex items-center justify-center h-full">
                                  <FaBuilding className="text-6xl text-slate-500" />
                                </div>
                              )}
                              
                              {/* Favorite Badge */}
                              <div className="absolute top-3 right-3">
                                <div className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center shadow-lg backdrop-blur-sm animate-pulse">
                                  <FaHeart className="mr-1 h-3 w-3 fill-current" />
                                  Favorited
                                </div>
                              </div>
                              
                              {/* Image Count */}
                              {property.images && property.images.length > 1 && (
                                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                                  <div className="w-1 h-1 bg-white rounded-full"></div>
                                  <span>+{property.images.length - 1} more</span>
                                </div>
                              )}
                              
                              {/* Hover overlay */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>

                            <div className="relative space-y-4 z-10">
                              <div>
                                <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-rose-300 transition-colors duration-300">
                                  {property.title}
                                </h3>
                                <div className="flex items-center text-rose-200 text-sm">
                                  <HiLocationMarker className="mr-1 h-4 w-4 text-rose-400" />
                                  <span>{property.city}, {property.country}</span>
                                </div>
                              </div>

                              <div className="flex justify-between items-center">
                                <div className="flex items-center">
                                  <div className="p-2 bg-gradient-to-r from-rose-500/20 to-pink-500/20 rounded-lg backdrop-blur-sm border border-rose-400/20">
                                    <FaDollarSign className="h-4 w-4 text-rose-400" />
                                  </div>
                                  <span className="ml-2 font-bold text-white text-lg">{formatCurrency(property.price)}</span>
                                </div>
                                {property.sqft && (
                                  <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                                    <span className="text-white text-sm font-medium">{property.sqft} sqft</span>
                                  </div>
                                )}
                              </div>

                              <div className="bg-gradient-to-r from-rose-500/20 to-pink-500/20 border border-rose-400/30 rounded-xl p-3 backdrop-blur-sm">
                                <div className="flex items-center text-rose-300">
                                  <div className="p-1 bg-rose-500 rounded-full mr-2 animate-pulse">
                                    <FaHeart className="h-3 w-3 text-white" />
                                  </div>
                                  <span className="text-sm font-medium">
                                    Added to favorites {property.favorited_at ? formatDate(property.favorited_at) : ''}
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

              {activeSection === 'removal-requests' && (
                <div className="space-y-6">
                  {/* Removal Requests Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl shadow-lg animate-pulse">
                          <FaTrash className="text-white text-xl" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-orange-200 bg-clip-text text-transparent">
                            My Removal Requests
                          </h2>
                          <p className="text-orange-200 text-sm mt-1">Track your property removal requests</p>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-400/30 rounded-xl p-4 backdrop-blur-sm">
                        <div className="flex items-center text-orange-300">
                          <FaExclamationTriangle className="mr-2 h-5 w-5 text-orange-400 animate-pulse" />
                          <div>
                            <div className="text-2xl font-bold text-white">{userRemovalRequests.length}</div>
                            <div className="text-orange-200 text-sm">Total Requests</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {removalRequestsLoading ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <div className="relative">
                          <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500/30 border-t-orange-500"></div>
                          <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-4 border-orange-500/20"></div>
                        </div>
                        <span className="mt-4 text-orange-200 font-medium">Loading removal requests...</span>
                      </div>
                    ) : userRemovalRequests.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="mb-6">
                          <div className="mx-auto w-24 h-24 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-orange-400/20 animate-pulse">
                            <FaTrash className="h-10 w-10 text-orange-400" />
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No removal requests yet</h3>
                        <p className="text-orange-200 mb-6 max-w-md mx-auto">
                          When you request property removal, they will appear here with their status.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {userRemovalRequests.map((request, index) => (
                          <motion.div
                            key={request.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 hover:border-orange-400/30 transition-all duration-300"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-start justify-between mb-3">
                                  <div>
                                    <h3 className="text-lg font-bold text-white mb-1">
                                      {request.property_title}
                                    </h3>
                                    <div className="flex items-center space-x-4 text-sm text-orange-200">
                                      <span>Request ID: #{request.id}</span>
                                      <span>•</span>
                                      <span>
                                        Submitted: {formatDate(request.created_at)}
                                      </span>
                                    </div>
                                  </div>
                                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    request.request_status === 'pending' 
                                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/30'
                                      : request.request_status === 'approved'
                                      ? 'bg-green-500/20 text-green-300 border border-green-400/30'
                                      : 'bg-red-500/20 text-red-300 border border-red-400/30'
                                  }`}>
                                    {request.request_status.charAt(0).toUpperCase() + request.request_status.slice(1)}
                                  </div>
                                </div>
                                
                                <div className="mb-4">
                                  <h4 className="text-sm font-medium text-orange-300 mb-2">Removal Reason:</h4>
                                  <p className="text-white text-sm bg-white/5 p-3 rounded-lg border border-white/10">
                                    {request.removal_reason}
                                  </p>
                                </div>

                                {request.admin_notes && (
                                  <div className="mb-4">
                                    <h4 className="text-sm font-medium text-orange-300 mb-2">Admin Notes:</h4>
                                    <p className="text-white text-sm bg-orange-500/10 p-3 rounded-lg border border-orange-400/20">
                                      {request.admin_notes}
                                    </p>
                                  </div>
                                )}

                                <div className="flex items-center justify-between text-xs text-orange-200">
                                  {request.processed_at && (
                                    <span>
                                      Processed: {formatDate(request.processed_at)}
                                    </span>
                                  )}
                                  {request.request_status === 'pending' && (
                                    <span className="bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full">
                                      Review in progress (2-3 days)
                                    </span>
                                  )}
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

      {/* Property Removal Modal */}
      {showRemovalModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 w-full max-w-md border border-white/20"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl">
                <FaExclamationTriangle className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Remove Property</h3>
                <p className="text-red-200 text-sm">This action requires admin approval</p>
              </div>
            </div>

            {selectedPropertyForRemoval && (
              <div className="mb-6">
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <h4 className="text-white font-medium mb-1">{selectedPropertyForRemoval.title}</h4>
                  <p className="text-gray-300 text-sm">{selectedPropertyForRemoval.city}, {selectedPropertyForRemoval.country}</p>
                </div>
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-red-200 mb-2">
                Why do you want to remove this property? *
              </label>
              <textarea
                value={removalReason}
                onChange={(e) => setRemovalReason(e.target.value)}
                placeholder="Please provide a detailed reason for removal..."
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-red-400 focus:border-transparent backdrop-blur-sm resize-none"
                rows={4}
                maxLength={500}
              />
              <div className="flex justify-between items-center mt-2">
                <p className="text-gray-400 text-xs">
                  Your property will be reviewed and removed within 2-3 days
                </p>
                <span className="text-gray-400 text-xs">
                  {removalReason.length}/500
                </span>
              </div>
            </div>

            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCloseRemovalModal}
                disabled={isSubmittingRemoval}
                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 backdrop-blur-sm disabled:opacity-50"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmitRemovalRequest}
                disabled={isSubmittingRemoval || !removalReason.trim()}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl hover:from-red-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 shadow-lg font-medium"
              >
                {isSubmittingRemoval ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </div>
                ) : (
                  'Submit Request'
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

export default DashboardPage;
