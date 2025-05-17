'use client'

import { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Home, User, CreditCard, ChevronDown, Search, Filter, Sun, Moon, Trash2, Plus, Lock, Mail, Image as ImageIcon, Check, X, ArrowLeft } from 'lucide-react';
import { Database } from '@/lib/supabase';
import { toast } from 'react-toastify';
import Image from 'next/image';

type Home = Database['public']['Tables']['homes']['Row'];
type Subscription = Database['public']['Tables']['subscriptions']['Row'];
type UserProfile = Database['public']['Tables']['users']['Row'];
type Contact = Database['public']['Tables']['contacts']['Row'];
type PendingHome = Database['public']['Tables']['pending_homes']['Row'] & {
  images?: { url: string }[];
};

function PasswordProtection({ onAuthenticate }: { onAuthenticate: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const correctPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === correctPassword) {
      onAuthenticate();
    } else {
      setError('Incorrect password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700">
        <div className="text-center mb-6">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/50 mb-4">
            <Lock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Admin Portal</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Enter your credentials to access the dashboard
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-blue-500 transition-all"
                placeholder="Enter admin password"
              />
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-3 px-4 rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
            >
              Access Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const supabase = createClientComponentClient<Database>();
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'homes' | 'subscriptions' | 'users' | 'contacts' | 'pending'>('homes');
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Data states
  const [homes, setHomes] = useState<Home[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [pendingHomes, setPendingHomes] = useState<PendingHome[]>([]);
  
  // Image preview state
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [currentImages, setCurrentImages] = useState<string[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');
  
  // User management states
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'user',
    status: 'active'
  });

  // Set dark mode class on body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch data based on active tab
  useEffect(() => {
    if (!authenticated) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        switch (activeTab) {
          case 'homes':
            const { data: homesData } = await supabase
              .from('homes')
              .select('*')
              .ilike('title', `%${searchQuery}%`);
            setHomes(homesData || []);
            break;
          case 'pending':
            const { data: pendingHomesData } = await supabase
              .from('pending_homes')
              .select('*')
              .eq('status', 'pending')
              .ilike('title', `%${searchQuery}%`);
            
            // Fetch images for each pending home
            if (pendingHomesData) {
              const homesWithImages = await Promise.all(
                pendingHomesData.map(async (home) => {
                  const { data: imageData } = await supabase
                    .from('pending_home_images')
                    .select('url')
                    .eq('home_id', home.id);
                  return {
                    ...home,
                    images: imageData || []
                  };
                })
              );
              setPendingHomes(homesWithImages);
            } else {
              setPendingHomes([]);
            }
            break;
          case 'subscriptions':
            let subscriptionsQuery = supabase
              .from('subscriptions')
              .select('*');
            
            if (searchQuery) {
              subscriptionsQuery = subscriptionsQuery.ilike('email', `%${searchQuery}%`);
            }
            
            if (statusFilter !== 'all') {
              subscriptionsQuery = subscriptionsQuery.eq('status', statusFilter);
            }
            
            if (dateRange !== 'all') {
              const now = new Date();
              let startDate = new Date();
              
              if (dateRange === 'week') {
                startDate.setDate(now.getDate() - 7);
              } else if (dateRange === 'month') {
                startDate.setMonth(now.getMonth() - 1);
              } else if (dateRange === 'year') {
                startDate.setFullYear(now.getFullYear() - 1);
              }
              
              subscriptionsQuery = subscriptionsQuery.gte('created_at', startDate.toISOString());
            }
            
            const { data: subscriptionsData } = await subscriptionsQuery;
            setSubscriptions(subscriptionsData || []);
            break;
          case 'users':
            const { data: usersData } = await supabase
              .from('users')
              .select('*')
              .ilike('email', `%${searchQuery}%`);
            setUsers(usersData || []);
            break;
          case 'contacts':
            const { data: contactsData } = await supabase
              .from('contacts')
              .select('*')
              .ilike('email', `%${searchQuery}%`);
            setContacts(contactsData || []);
            break;
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [authenticated, activeTab, searchQuery, statusFilter, dateRange]);

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Format currency for display
 const formatCurrency = (amount: number | null | undefined) => {
  if (amount === null || amount === undefined) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

  // Get status badge styling
  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      canceled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      expired: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
      approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    };
    
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || 'bg-blue-100 text-blue-800'}`}>
        {status}
      </span>
    );
  };

  // Delete a home from the homes table
  const handleDeleteHome = async (homeId: number) => {
    toast.info(
      <div className="p-4">
        <h3 className="font-medium text-gray-900 dark:text-white mb-2">Confirm Deletion</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">Are you sure you want to delete this property? This action cannot be undone.</p>
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={() => toast.dismiss()}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss();
              try {
                setLoading(true);
                
                // First delete the images associated with the home
                const { error: deleteImagesError } = await supabase
                  .from('home_images')
                  .delete()
                  .eq('home_id', homeId);

                if (deleteImagesError) throw deleteImagesError;

                // Then delete the home itself
                const { error } = await supabase
                  .from('homes')
                  .delete()
                  .eq('id', homeId);

                if (error) throw error;

                // Refresh homes list
                const { data: homesData } = await supabase
                  .from('homes')
                  .select('*');
                setHomes(homesData || []);
                
                toast.success("Property deleted successfully!");
              } catch (error) {
                console.error('Error deleting home:', error);
                toast.error("Failed to delete property");
              } finally {
                setLoading(false);
              }
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeButton: false,
      }
    );
  };

  // Approve a pending home
  const handleApproveHome = async (homeId: number) => {
  toast.info(
    <div className="p-4">
      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Confirm Approval</h3>
      <p className="text-sm text-gray-600 dark:text-gray-300">Are you sure you want to approve this property? It will be published to the site.</p>
      <div className="flex justify-end gap-3 mt-4">
        <button
          onClick={() => toast.dismiss()}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={async () => {
            toast.dismiss();
            try {
              setLoading(true);
              
              // 1. Get the pending home with all necessary fields
              const { data: pendingHome, error: fetchError } = await supabase
                .from('pending_homes')
                .select('*')
                .eq('id', homeId)
                .single();

              if (fetchError) throw fetchError;
              if (!pendingHome) throw new Error('Pending home not found');

              // 2. Prepare the home data for insertion, excluding any fields that shouldn't be copied
              const { id: pendingId, status: pendingStatus, ...homeData } = pendingHome;

              // 3. Insert into homes table
              const { data: insertedHome, error: insertError } = await supabase
                .from('homes')
                .insert({
                  ...homeData,
                  approved_at: new Date().toISOString()
                })
                .select()
                .single();

              if (insertError) throw insertError;

              // 4. Copy images if they exist
              if (insertedHome.id) {
                // Get images from pending_home_images
                const { data: existingImages, error: imagesError } = await supabase
                  .from('pending_home_images')
                  .select('url')
                  .eq('home_id', homeId);

                if (imagesError) throw imagesError;

                if (existingImages && existingImages.length > 0) {
                  // Insert into home_images
                  const { error: insertImagesError } = await supabase
                    .from('home_images')
                    .insert(
                      existingImages.map(image => ({
                        home_id: insertedHome.id,
                        url: image.url
                      }))
                    );

                  if (insertImagesError) throw insertImagesError;

                  // Delete from pending_home_images
                  const { error: deleteImagesError } = await supabase
                    .from('pending_home_images')
                    .delete()
                    .eq('home_id', homeId);

                  if (deleteImagesError) throw deleteImagesError;
                }
              }

              // 5. Update status in pending table
              const { error: updateError } = await supabase
                .from('pending_homes')
                .update({ 
                  status: 'approved',
                  approved_at: new Date().toISOString()
                })
                .eq('id', homeId);

              if (updateError) throw updateError;

              // 6. Refresh data
              const [{ data: homesData }, { data: pendingHomesData }] = await Promise.all([
                supabase.from('homes').select('*'),
                supabase.from('pending_homes').select('*').eq('status', 'pending')
              ]);

              setHomes(homesData || []);
              setPendingHomes(pendingHomesData || []);
              
              toast.success("Property approved and published!");
            } catch (error) {
              console.error('Error approving home:', error);
              toast.error(`Failed to approve property: ${error instanceof Error ? error.message : 'Unknown error'}`);
            } finally {
              setLoading(false);
            }
          }}
          className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
        >
          Approve
        </button>
      </div>
    </div>,
    {
      autoClose: false,
      closeButton: false,
    }
  );
};

  // Reject a pending home
  const handleRejectHome = async (homeId: number) => {
    toast.info(
      <div className="p-4">
        <h3 className="font-medium text-gray-900 dark:text-white mb-2">Confirm Rejection</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">Are you sure you want to reject this property? The submitter will be notified.</p>
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={() => toast.dismiss()}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss();
              try {
                setLoading(true);
                
                const { error } = await supabase
                  .from('pending_homes')
                  .update({ 
                    status: 'rejected',
                    rejected_at: new Date().toISOString()
                  })
                  .eq('id', homeId);

                if (error) throw error;

                // Refresh pending homes
                const { data: pendingHomesData } = await supabase
                  .from('pending_homes')
                  .select('*')
                  .eq('status', 'pending');

                setPendingHomes(pendingHomesData || []);
                
                toast.success("Property rejected successfully");
              } catch (error) {
                console.error('Error rejecting home:', error);
                toast.error("Failed to reject property");
              } finally {
                setLoading(false);
              }
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
          >
            Reject
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeButton: false,
      }
    );
  };

  // View images in modal
  const handleViewImages = (images: { url: string }[]) => {
    setCurrentImages(images.map(img => img.url));
    setCurrentImageIndex(0);
    setShowImagePreview(true);
  };

  // Delete a user
  const handleDeleteUser = async (userId: string) => {
    toast.info(
      <div className="p-4">
        <h3 className="font-medium text-gray-900 dark:text-white mb-2">Confirm User Deletion</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">Are you sure you want to delete this user? This action cannot be undone.</p>
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={() => toast.dismiss()}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss();
              try {
                const { error } = await supabase
                  .from('users')
                  .delete()
                  .eq('id', userId);
                
                if (error) throw error;
                
                // Refresh users list
                const { data: usersData } = await supabase
                  .from('users')
                  .select('*');
                setUsers(usersData || []);
                toast.success("User deleted successfully!");
              } catch (error) {
                console.error('Error deleting user:', error);
                toast.error("Failed to delete user");
              }
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeButton: false,
      }
    );
  };

  // Add a new user
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // First sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newUser.email,
        password: newUser.password,
      });
      
      if (authError) throw authError;
      
      // Then add user metadata
      const { error } = await supabase
        .from('users')
        .insert([{
          id: authData.user?.id,
          email: newUser.email,
          full_name: newUser.full_name,
          role: newUser.role,
          status: newUser.status,
          created_at: new Date().toISOString(),
        }]);
      
      if (error) throw error;
      
      // Refresh users list
      const { data: usersData } = await supabase
        .from('users')
        .select('*');
      setUsers(usersData || []);
      
      // Reset form and close modal
      setNewUser({
        email: '',
        password: '',
        full_name: '',
        role: 'user',
        status: 'active'
      });
      setShowAddUserModal(false);
      toast.success("User added successfully!");
    } catch (error) {
      console.error('Error adding user:', error);
      toast.error("Failed to add user");
    }
  };

  // Navigate between images in preview
  const navigateImage = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentImageIndex(prev => (prev > 0 ? prev - 1 : currentImages.length - 1));
    } else {
      setCurrentImageIndex(prev => (prev < currentImages.length - 1 ? prev + 1 : 0));
    }
  };

  if (!authenticated) {
    return <PasswordProtection onAuthenticate={() => setAuthenticated(true)} />;
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      {/* Image Preview Modal */}
      {showImagePreview && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="relative w-full h-full max-w-6xl max-h-[90vh]">
            <button
              onClick={() => setShowImagePreview(false)}
              className="absolute top-4 right-4 z-50 p-2 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition-colors"
            >
              <X size={24} />
            </button>
            
            <button
              onClick={() => navigateImage('prev')}
              className="absolute left-4 top-1/2 z-50 p-3 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition-colors -translate-y-1/2"
            >
              <ChevronDown size={24} className="rotate-90" />
            </button>
            
            <div className="relative w-full h-full flex items-center justify-center">
              <Image
                src={currentImages[currentImageIndex]}
                alt={`Property image ${currentImageIndex + 1}`}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
            
            <button
              onClick={() => navigateImage('next')}
              className="absolute right-4 top-1/2 z-50 p-3 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition-colors -translate-y-1/2"
            >
              <ChevronDown size={24} className="-rotate-90" />
            </button>
            
            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
              <div className="bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1} / {currentImages.length}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage your platform's content and users
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {activeTab === 'users' && (
              <button
                onClick={() => setShowAddUserModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors shadow-sm"
              >
                <Plus size={18} />
                <span>Add User</span>
              </button>
            )}
          </div>
        </div>

        {/* Add User Modal */}
        {showAddUserModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New User</h2>
                <button
                  onClick={() => setShowAddUserModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="user@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newUser.password}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({...newUser, full_name: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Role
                    </label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Status
                    </label>
                    <select
                      value={newUser.status}
                      onChange={(e) => setNewUser({...newUser, status: e.target.value})}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors"
                  >
                    Add User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
          <nav className="-mb-px flex space-x-8 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab('homes')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'homes' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <Home className="mr-2 h-4 w-4" />
              Published Homes
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'pending' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <Home className="mr-2 h-4 w-4" />
              Pending Approval
              {pendingHomes.length > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                  {pendingHomes.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('subscriptions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'subscriptions' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Subscriptions
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'users' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <User className="mr-2 h-4 w-4" />
              Users
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'contacts' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <Mail className="mr-2 h-4 w-4" />
              Contact Messages
            </button>
          </nav>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder={`Search ${activeTab === 'pending' ? 'pending homes' : activeTab}...`}
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          {activeTab === 'subscriptions' && (
            <div className="flex gap-2">
              <div className="relative">
          <select
    className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg pl-3 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="all">All Statuses</option>
    <option value="active">Active</option>
    <option value="canceled">Canceled</option>
    <option value="pending">Pending</option>
    <option value="expired">Expired</option>
  </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                </div>
              </div>
              
              <div className="relative">
              <select
  className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg pl-3 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
  value={dateRange}
  onChange={(e) => setDateRange(e.target.value)}
>
  <option value="all">All Time</option>
  <option value="week">Last 7 Days</option>
  <option value="month">Last 30 Days</option>
  <option value="year">Last Year</option>
</select>

                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Data Table */}
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
          {loading ? (
            <div className="p-8 flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              {activeTab === 'homes' && (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Title
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Location
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Price
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Created
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {homes.length > 0 ? (
                      homes.map((home) => (
                        <tr key={home.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{home.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {home.city}, {home.state}, {home.country}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {formatCurrency(home.price || 0)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(home.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleDeleteHome(home.id)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                              title="Delete property"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <Home className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No published homes found</p>
                            <p className="text-xs mt-1">Properties will appear here once published</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'subscriptions' && (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        User
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Plan
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Expires At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {subscriptions.length > 0 ? (
                      subscriptions.map((subscription) => (
                        <tr key={subscription.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{subscription.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {subscription.plan}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(subscription.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(subscription.expires_at)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <CreditCard className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No subscriptions found</p>
                            <p className="text-xs mt-1">User subscriptions will appear here</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'users' && (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        User
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Role
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Created
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {users.length > 0 ? (
                      users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                <span className="text-gray-700 dark:text-gray-200 font-medium">
                                  {user.email?.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">{user.email}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">{user.full_name || 'No name provided'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.role === 'admin' 
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' 
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}>
                              {user.role || 'user'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(user.status || 'active')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(user.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                              title="Delete user"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <User className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No users found</p>
                            <p className="text-xs mt-1">Add a new user using the button above</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'contacts' && (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Name
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Email
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Message
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {contacts.length > 0 ? (
                      contacts.map((contact) => (
                        <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{contact.first_name} {contact.last_name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500 dark:text-gray-400">{contact.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 dark:text-white line-clamp-2">{contact.message}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(contact.created_at)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <Mail className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No contact messages found</p>
                            <p className="text-xs mt-1">Messages from the contact form will appear here</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'pending' && (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Title
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Submitted By
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Images
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Submitted At
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {pendingHomes.length > 0 ? (
                      pendingHomes.map((home) => (
                        <tr key={home.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{home.title}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {home.city}, {home.state}, {home.country}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 dark:text-white">{home.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => handleViewImages(home.images || [])}
                                className="flex items-center text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                              >
                                <ImageIcon className="mr-1 h-4 w-4" />
                                {home.images?.length || 0} images
                              </button>
                              {home.images && home.images.length > 0 ? (
  <div className="flex gap-1">
    {home.images.slice(0, 3).map((image, index) => (
      <div key={index} className="relative h-8 w-8 rounded-md overflow-hidden border border-gray-200 dark:border-gray-700">
        <Image
          src={image.url}
          alt={`Preview ${index + 1}`}
          fill
          className="object-cover"
          unoptimized
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = '/placeholder-image.jpg'; // Add a fallback image
          }}
        />
      </div>
    ))}
    {home.images.length > 3 && (
      <div className="flex items-center justify-center h-8 w-8 rounded-md bg-gray-100 dark:bg-gray-700 text-xs text-gray-500 dark:text-gray-400">
        +{home.images.length - 3}
      </div>
    )}
  </div>
) : (
  <div className="text-sm text-gray-400 dark:text-gray-500">No images</div>
)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(home.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button
                              onClick={() => handleApproveHome(home.id)}
                              className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                              <Check className="mr-1 h-3 w-3" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectHome(home.id)}
                              className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                            >
                              <X className="mr-1 h-3 w-3" />
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <Home className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No pending homes for approval</p>
                            <p className="text-xs mt-1">Properties submitted by users will appear here</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}