'use client'

import { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Home, User, CreditCard, ChevronDown, Search, Filter, Sun, Moon, Trash2, Plus, Lock, Mail, Image as ImageIcon, Check, X, ArrowLeft, BarChart3, Archive, Pencil, ArrowUp, ArrowDown, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Database } from '@/lib/supabase';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Image from 'next/image';

type Home = Database['public']['Tables']['homes']['Row'] & {
  archived_at?: string | null;
};
type Subscription = Database['public']['Tables']['subscriptions']['Row'];
type UserProfile = Database['public']['Tables']['users']['Row'];
type Contact = Database['public']['Tables']['contacts']['Row'];
type PendingHome = Database['public']['Tables']['pending_homes']['Row'] & {
  images?: { url: string }[];
  sqft?: number;
  categories?: string[];
  email?: string;
  price?: number;
  description?: string;
  approved_at?: string;
  rejected_at?: string;
  userDetails?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
};

const isMissingTableError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false;
  const maybeError = error as { code?: string; message?: string; details?: string };
  const text = `${maybeError.message || ''} ${maybeError.details || ''}`.toLowerCase();
  return maybeError.code === '42P01' || maybeError.code === 'PGRST205' || text.includes('could not find the table');
};

const sortHomesForDisplay = (homesList: Home[]): Home[] => {
  return [...homesList].sort((a, b) => {
    const orderA = Number((a as any).display_order);
    const orderB = Number((b as any).display_order);
    const hasOrderA = Number.isFinite(orderA);
    const hasOrderB = Number.isFinite(orderB);

    if (hasOrderA && hasOrderB && orderA !== orderB) return orderA - orderB;
    if (hasOrderA && !hasOrderB) return -1;
    if (!hasOrderA && hasOrderB) return 1;

    const createdA = new Date(a.created_at).getTime();
    const createdB = new Date(b.created_at).getTime();
    return createdB - createdA;
  });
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
  const router = useRouter();
  const supabase = createClientComponentClient<Database>();
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'homes' | 'subscriptions' | 'users' | 'contacts' | 'pending' | 'removals' | 'archived'>('homes');
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Data states
  const [homes, setHomes] = useState<Home[]>([]);
  const [archivedHomes, setArchivedHomes] = useState<Home[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [removalRequests, setRemovalRequests] = useState<any[]>([]);
  const [pendingHomes, setPendingHomes] = useState<PendingHome[]>([]);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [isSavingHomeEdit, setIsSavingHomeEdit] = useState(false);
  const [showEditHomeModal, setShowEditHomeModal] = useState(false);
  const [editingHomeId, setEditingHomeId] = useState<number | null>(null);
  const [editHomeForm, setEditHomeForm] = useState({
    title: '',
    city: '',
    state: '',
    country: '',
    price: '',
    sqft: '',
    description: '',
    categories: '',
  });
  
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
    name: '',
    phone: '',
    role: 'user',
    is_active: true,
    is_verified: false
  });

  // Rejection reason state
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [currentRejectHome, setCurrentRejectHome] = useState<{id: number, title: string} | null>(null);
  
  // Approval confirmation state
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [currentApproveHome, setCurrentApproveHome] = useState<{id: number, title: string} | null>(null);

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
              .ilike('title', `%${searchQuery}%`)
              .is('archived_at', null); // Only show non-archived homes
            setHomes(sortHomesForDisplay(homesData || []));
            break;
          case 'archived':
            const { data: archivedHomesData } = await supabase
              .from('homes')
              .select('*')
              .ilike('title', `%${searchQuery}%`)
              .not('archived_at', 'is', null) // Only show archived homes
              .order('archived_at', { ascending: false });
            setArchivedHomes(archivedHomesData || []);
            break;
          case 'pending':
            // Get all pending homes (pending, approved, rejected) with user details
            const { data: pendingHomesData } = await supabase
              .from('pending_homes')
              .select(`
                *,
                users:user_id (
                  id,
                  name,
                  email,
                  phone
                )
              `)
              .ilike('title', `%${searchQuery}%`)
              .order('created_at', { ascending: false });
            
            // Fetch images for each pending home
            if (pendingHomesData) {
              const homesWithImages = await Promise.all(
                pendingHomesData.map(async (home) => {
                  // Try to get images from pending_home_images table first, but don't fail if it doesn't exist
                  let imageData = null;
                  try {
                    const { data } = await supabase
                      .from('pending_home_images')
                      .select('url')
                      .eq('home_id', home.id);
                    imageData = data;
                  } catch (error) {
                    console.log('pending_home_images table not found, using images from pending_homes table');
                  }
                  
                  // If no images in pending_home_images, use the images array from pending_homes
                  const images = imageData && imageData.length > 0 
                    ? imageData 
                    : (home.images || []).map((url: string) => ({ url }));
                  
                  // Convert image URLs to full Supabase URLs
                  const processedImages = images.map((img: any) => {
                    const url = typeof img === 'string' ? img : img.url;
                    // If it's already a full URL, return as is, otherwise construct Supabase URL
                    if (url.startsWith('http')) {
                      return { url };
                    }
                    // Construct Supabase storage URL
                    const { data: { publicUrl } } = supabase.storage
                      .from('KanpurRealty')
                      .getPublicUrl(url);
                    return { url: publicUrl };
                  });
                  
                  return {
                    ...home,
                    images: processedImages,
                    userDetails: home.users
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
          case 'removals':
            console.log('Loading removal requests...');
            // Try simple query first
            const { data: removalRequestsData, error: removalError } = await supabase
              .from('property_removal_requests')
              .select('*')
              .ilike('property_title', `%${searchQuery}%`)
              .order('created_at', { ascending: false });
            
            if (removalError) {
              console.error('Error loading removal requests:', removalError);
              toast.error(`Failed to load removal requests: ${removalError.message}`);
              setRemovalRequests([]);
            } else {
              console.log('Removal requests loaded:', removalRequestsData);
              setRemovalRequests(removalRequestsData || []);
              
              // If we have data, try to enrich it with user and property details
              if (removalRequestsData && removalRequestsData.length > 0) {
                try {
                  const enrichedData = await Promise.all(
                    removalRequestsData.map(async (request) => {
                      // Try to get user details
                      const { data: userData } = await supabase
                        .from('users')
                        .select('name, email, phone')
                        .eq('id', request.user_id)
                        .single();
                      
                      // Try to get property details
                      const { data: propertyData } = await supabase
                        .from('pending_homes')
                        .select('title, city, country, price')
                        .eq('id', request.property_id)
                        .single();
                      
                      return {
                        ...request,
                        users: userData,
                        pending_homes: propertyData
                      };
                    })
                  );
                  setRemovalRequests(enrichedData);
                } catch (enrichError) {
                  console.warn('Could not enrich removal request data:', enrichError);
                  // Keep the basic data if enrichment fails
                }
              }
            }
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

  const openEditHomeModal = (home: Home) => {
    setEditingHomeId(home.id);
    setEditHomeForm({
      title: home.title || '',
      city: home.city || '',
      state: home.state || '',
      country: home.country || '',
      price: home.price ? String(home.price) : '',
      sqft: (home as any).sqft ? String((home as any).sqft) : '',
      description: (home as any).description || '',
      categories: Array.isArray((home as any).categories) ? (home as any).categories.join(', ') : '',
    });
    setShowEditHomeModal(true);
  };

  const handleSaveHomeEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHomeId) return;

    try {
      setIsSavingHomeEdit(true);

      const parsedPrice = Number(editHomeForm.price);
      const parsedSqft = editHomeForm.sqft.trim() ? Number(editHomeForm.sqft) : null;
      const parsedCategories = editHomeForm.categories
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const { error } = await supabase
        .from('homes')
        .update({
          title: editHomeForm.title.trim(),
          city: editHomeForm.city.trim(),
          state: editHomeForm.state.trim(),
          country: editHomeForm.country.trim(),
          price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
          sqft: parsedSqft,
          description: editHomeForm.description.trim(),
          categories: parsedCategories,
        } as any)
        .eq('id', editingHomeId);

      if (error) throw error;

      const { data: homesData } = await supabase
        .from('homes')
        .select('*')
        .is('archived_at', null);
      setHomes(sortHomesForDisplay(homesData || []));

      setShowEditHomeModal(false);
      setEditingHomeId(null);
      toast.success('Property updated successfully!');
    } catch (error) {
      console.error('Error updating home:', error);
      toast.error('Failed to update property details');
    } finally {
      setIsSavingHomeEdit(false);
    }
  };

  const moveHome = (homeId: number, direction: 'up' | 'down') => {
    setHomes((prevHomes) => {
      const currentIndex = prevHomes.findIndex((h) => h.id === homeId);
      if (currentIndex === -1) return prevHomes;
      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= prevHomes.length) return prevHomes;

      const next = [...prevHomes];
      [next[currentIndex], next[targetIndex]] = [next[targetIndex], next[currentIndex]];
      return next;
    });
  };

  const saveHomesOrder = async () => {
    try {
      setIsSavingOrder(true);
      const updates = homes.map((home, index) =>
        supabase
          .from('homes')
          .update({ display_order: index + 1 } as any)
          .eq('id', home.id)
      );

      const results = await Promise.all(updates);
      const failed = results.find((r) => r.error);
      if (failed?.error) {
        const message = (failed.error.message || '').toLowerCase();
        if (message.includes('display_order') || message.includes('column')) {
          toast.error('display_order column missing. Run database/add-homes-display-order.sql first.');
          return;
        }
        throw failed.error;
      }

      toast.success('Property order saved. Website listing will follow this order.');
    } catch (error) {
      console.error('Error saving property order:', error);
      toast.error('Failed to save property order');
    } finally {
      setIsSavingOrder(false);
    }
  };

  // Archive a home
  const handleArchiveHome = async (homeId: number, homeTitle: string) => {
    toast.info(
      <div className="p-4">
        <h3 className="font-medium text-gray-900 dark:text-white mb-2">Do you want to archive?</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">This property will be hidden from the published homes list but not deleted. You can unarchive it later from the Archived tab.</p>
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
                
                // Update the home to set archived_at timestamp
                const { error } = await supabase
                  .from('homes')
                  .update({ archived_at: new Date().toISOString() })
                  .eq('id', homeId);

                if (error) throw error;

                // Refresh homes list (will automatically filter out archived homes)
                const { data: homesData } = await supabase
                  .from('homes')
                  .select('*')
                  .is('archived_at', null);
                setHomes(sortHomesForDisplay(homesData || []));
                
                // Also refresh archived homes if we're on that tab
                if (activeTab === 'archived') {
                  const { data: archivedHomesData } = await supabase
                    .from('homes')
                    .select('*')
                    .not('archived_at', 'is', null)
                    .order('archived_at', { ascending: false });
                  setArchivedHomes(archivedHomesData || []);
                }
                
                toast.success("Property archived successfully!");
              } catch (error) {
                console.error('Error archiving home:', error);
                toast.error("Failed to archive property");
              } finally {
                setLoading(false);
              }
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Yes, Archive
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeButton: false,
      }
    );
  };

  // Unarchive a home
  const handleUnarchiveHome = async (homeId: number) => {
    try {
      setLoading(true);
      
      // Update the home to remove archived_at (set to null)
      const { error } = await supabase
        .from('homes')
        .update({ archived_at: null })
        .eq('id', homeId);

      if (error) throw error;

      // Refresh archived homes list
      const { data: archivedHomesData } = await supabase
        .from('homes')
        .select('*')
        .not('archived_at', 'is', null)
        .order('archived_at', { ascending: false });
      setArchivedHomes(archivedHomesData || []);
      
      // Also refresh regular homes list
      const { data: homesData } = await supabase
        .from('homes')
        .select('*')
        .is('archived_at', null);
      setHomes(sortHomesForDisplay(homesData || []));
      
      toast.success("Property unarchived successfully!");
    } catch (error) {
      console.error('Error unarchiving home:', error);
      toast.error("Failed to unarchive property");
    } finally {
      setLoading(false);
    }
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
                
                // Delete linked images if table exists in this schema.
                const { error: deleteImagesError } = await supabase
                  .from('home_images')
                  .delete()
                  .eq('home_id', homeId);

                if (deleteImagesError && !isMissingTableError(deleteImagesError)) {
                  throw deleteImagesError;
                }

                // Then delete the home itself
                const { error } = await supabase
                  .from('homes')
                  .delete()
                  .eq('id', homeId);

                if (error) throw error;

                // Refresh homes list (filter out archived homes)
                const { data: homesData } = await supabase
                  .from('homes')
                  .select('*')
                  .is('archived_at', null);
                setHomes(sortHomesForDisplay(homesData || []));
                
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

  // Approve a pending home using the database function
  const handleApproveHome = async (homeId: number, homeTitle: string) => {
    console.log('Approving home:', homeId, homeTitle);
    setCurrentApproveHome({ id: homeId, title: homeTitle });
    setShowApprovalModal(true);
  };

  // Confirm approval
  const confirmApproval = async () => {
    if (!currentApproveHome) return;
    
    try {
      setLoading(true);
      console.log('Calling approve_pending_home with ID:', currentApproveHome.id, 'Type:', typeof currentApproveHome.id);
      
      // Use the database function to approve the home
      const { data: result, error } = await supabase
        .rpc('approve_pending_home', { pending_home_id: Number(currentApproveHome.id) });

      console.log('Approval result:', result, 'Error:', error);

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      if (!result || !result.success) {
        throw new Error(result?.error || 'Approval failed');
      }

      // Refresh data with proper joins for pending homes
      const [{ data: homesData }, { data: pendingHomesData }] = await Promise.all([
        supabase.from('homes').select('*'),
        supabase.from('pending_homes')
          .select(`
            *,
            users:user_id (
              id,
              name,
              email,
              phone
            )
          `)
          .order('created_at', { ascending: false })
      ]);

      // Process pending homes with images
      if (pendingHomesData) {
        const homesWithImages = await Promise.all(
          pendingHomesData.map(async (home) => {
            // Try to get images from pending_home_images table first, but don't fail if it doesn't exist
            let imageData = null;
            try {
              const { data } = await supabase
                .from('pending_home_images')
                .select('url')
                .eq('home_id', home.id);
              imageData = data;
            } catch (error) {
              console.log('pending_home_images table not found, using images from pending_homes table');
            }
            
            const images = imageData && imageData.length > 0 
              ? imageData 
              : (home.images || []).map((url: string) => ({ url }));
            
            const processedImages = images.map((img: any) => {
              const url = typeof img === 'string' ? img : img.url;
              if (url.startsWith('http')) {
                return { url };
              }
              const { data: { publicUrl } } = supabase.storage
                .from('KanpurRealty')
                .getPublicUrl(url);
              return { url: publicUrl };
            });
            
            return {
              ...home,
              images: processedImages,
              userDetails: home.users
            };
          })
        );
        setPendingHomes(homesWithImages);
      } else {
        setPendingHomes([]);
      }

      setHomes(sortHomesForDisplay(homesData || []));
      
      toast.success("Property approved and published successfully!");
      setShowApprovalModal(false);
      setCurrentApproveHome(null);
    } catch (error) {
      console.error('Error approving home:', error);
      toast.error(`Failed to approve property: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Reject a pending home
  const handleRejectHome = async (homeId: number, homeTitle: string) => {
    console.log('Rejecting home:', homeId, homeTitle);
    setCurrentRejectHome({ id: homeId, title: homeTitle });
    setShowRejectionModal(true);
  };

  // Confirm rejection with reason
  const confirmRejection = async () => {
    if (!currentRejectHome) return;
    
    try {
      setLoading(true);
      console.log('Updating pending home status to rejected for ID:', currentRejectHome.id);
      
      const { error } = await supabase
        .from('pending_homes')
        .update({ 
          status: 'rejected',
          rejected_at: new Date().toISOString(),
          admin_notes: rejectionReason || 'No reason provided'
        })
        .eq('id', currentRejectHome.id);

      console.log('Reject result - Error:', error);

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      // Refresh pending homes with proper joins
      const { data: pendingHomesData } = await supabase
        .from('pending_homes')
        .select(`
          *,
          users:user_id (
            id,
            name,
            email,
            phone
          )
        `)
        .order('created_at', { ascending: false });

      // Process pending homes with images
      if (pendingHomesData) {
        const homesWithImages = await Promise.all(
          pendingHomesData.map(async (home) => {
            // Try to get images from pending_home_images table first, but don't fail if it doesn't exist
            let imageData = null;
            try {
              const { data } = await supabase
                .from('pending_home_images')
                .select('url')
                .eq('home_id', home.id);
              imageData = data;
            } catch (error) {
              console.log('pending_home_images table not found, using images from pending_homes table');
            }
            
            const images = imageData && imageData.length > 0 
              ? imageData 
              : (home.images || []).map((url: string) => ({ url }));
            
            const processedImages = images.map((img: any) => {
              const url = typeof img === 'string' ? img : img.url;
              if (url.startsWith('http')) {
                return { url };
              }
              const { data: { publicUrl } } = supabase.storage
                .from('KanpurRealty')
                .getPublicUrl(url);
              return { url: publicUrl };
            });
            
            return {
              ...home,
              images: processedImages,
              userDetails: home.users
            };
          })
        );
        setPendingHomes(homesWithImages);
      } else {
        setPendingHomes([]);
      }
      
      toast.success("Property rejected successfully");
      setShowRejectionModal(false);
      setRejectionReason('');
      setCurrentRejectHome(null);
    } catch (error) {
      console.error('Error rejecting home:', error);
      toast.error(`Failed to reject property: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle removal request approval
  const handleApproveRemoval = async (requestId: number, propertyId: number) => {
    try {
      setLoading(true);
      console.log('Approving removal request:', { requestId, propertyId });
      
      // Get current user session for processed_by field
      const { data: { session } } = await supabase.auth.getSession();
      const processedBy = session?.user?.id || null;
      
      // Update removal request status
      const { error: updateError } = await supabase
        .from('property_removal_requests')
        .update({ 
          request_status: 'approved',
          processed_at: new Date().toISOString(),
          processed_by: processedBy,
          admin_notes: 'Property removal approved and deleted by admin'
        })
        .eq('id', requestId);

      if (updateError) {
        console.error('Error updating removal request:', updateError);
        throw updateError;
      }

      // First, try to find the property in pending_homes to get its details
      const { data: propertyData } = await supabase
        .from('pending_homes')
        .select('*')
        .eq('id', propertyId)
        .single();

      if (propertyData) {
        console.log('Found property in pending_homes:', propertyData);
        
        // Delete from pending_homes table
        const { error: deletePendingError } = await supabase
          .from('pending_homes')
          .delete()
          .eq('id', propertyId);

        if (deletePendingError) {
          console.error('Error deleting from pending_homes:', deletePendingError);
        } else {
          console.log('Successfully deleted from pending_homes');
        }

        // If the property was approved and moved to homes table, 
        // we need to find it by matching title, location, and user
        if (propertyData.status === 'approved') {
          const { error: deleteHomesError } = await supabase
            .from('homes')
            .delete()
            .eq('title', propertyData.title)
            .eq('user_id', propertyData.user_id);

          if (deleteHomesError) {
            console.error('Error deleting from homes table:', deleteHomesError);
          } else {
            console.log('Successfully deleted from homes table');
          }
        }
      } else {
        console.log('Property not found in pending_homes, trying homes table by ID');
        
        // Try deleting directly from homes table by ID
        const { error: deleteHomesError } = await supabase
          .from('homes')
          .delete()
          .eq('id', propertyId);

        if (deleteHomesError) {
          console.error('Error deleting from homes table:', deleteHomesError);
        }
      }

      toast.success('Property removal request approved! Property has been deleted from all listings.');
      
      // Refresh removal requests with the simplified query
      const { data: removalRequestsData, error: refreshError } = await supabase
        .from('property_removal_requests')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (refreshError) {
        console.error('Error refreshing removal requests:', refreshError);
      } else {
        setRemovalRequests(removalRequestsData || []);
      }

    } catch (error) {
      console.error('Error approving removal request:', error);
      toast.error(`Failed to approve removal request: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle removal request rejection
  const handleRejectRemoval = async (requestId: number, reason?: string) => {
    try {
      setLoading(true);
      console.log('Rejecting removal request:', requestId);
      
      // Get current user session for processed_by field
      const { data: { session } } = await supabase.auth.getSession();
      const processedBy = session?.user?.id || null;
      
      const { error } = await supabase
        .from('property_removal_requests')
        .update({ 
          request_status: 'rejected',
          processed_at: new Date().toISOString(),
          processed_by: processedBy,
          admin_notes: reason || 'Removal request rejected by admin'
        })
        .eq('id', requestId);

      if (error) {
        console.error('Error rejecting removal request:', error);
        throw error;
      }

      toast.success('Removal request rejected successfully!');
      
      // Refresh removal requests with simplified query
      const { data: removalRequestsData, error: refreshError } = await supabase
        .from('property_removal_requests')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (refreshError) {
        console.error('Error refreshing removal requests:', refreshError);
      } else {
        setRemovalRequests(removalRequestsData || []);
      }

    } catch (error) {
      console.error('Error rejecting removal request:', error);
      toast.error(`Failed to reject removal request: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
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
          name: newUser.name,
          phone: newUser.phone || null,
          role: newUser.role,
          is_active: newUser.is_active,
          is_verified: newUser.is_verified,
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
        name: '',
        phone: '',
        role: 'user',
        is_active: true,
        is_verified: false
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

      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 lg:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
              Manage your platform's content and users
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => router.push('/admin/analytics')}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors shadow-sm"
            >
              <BarChart3 size={18} />
              <span className="hidden sm:inline">Analytics</span>
            </button>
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
            {activeTab === 'homes' && (
              <button
                onClick={saveHomesOrder}
                disabled={isSavingOrder}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg hover:from-indigo-700 hover:to-blue-700 transition-colors shadow-sm disabled:opacity-60"
              >
                <Save size={18} />
                <span>{isSavingOrder ? 'Saving...' : 'Save Order'}</span>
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
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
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
                      value={newUser.is_active ? 'active' : 'inactive'}
                      onChange={(e) => setNewUser({...newUser, is_active: e.target.value === 'active'})}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Verified
                    </label>
                    <select
                      value={newUser.is_verified ? 'verified' : 'unverified'}
                      onChange={(e) => setNewUser({...newUser, is_verified: e.target.value === 'verified'})}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="verified">Verified</option>
                      <option value="unverified">Unverified</option>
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

        {/* Edit Home Modal */}
        {showEditHomeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-2xl border border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Property</h2>
                <button
                  onClick={() => setShowEditHomeModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveHomeEdit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={editHomeForm.title}
                    onChange={(e) => setEditHomeForm({ ...editHomeForm, title: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={editHomeForm.city}
                      onChange={(e) => setEditHomeForm({ ...editHomeForm, city: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={editHomeForm.state}
                      onChange={(e) => setEditHomeForm({ ...editHomeForm, state: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
                    <input
                      type="text"
                      required
                      value={editHomeForm.country}
                      onChange={(e) => setEditHomeForm({ ...editHomeForm, country: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price</label>
                    <input
                      type="number"
                      min={0}
                      value={editHomeForm.price}
                      onChange={(e) => setEditHomeForm({ ...editHomeForm, price: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Area (sq ft)</label>
                    <input
                      type="number"
                      min={0}
                      value={editHomeForm.sqft}
                      onChange={(e) => setEditHomeForm({ ...editHomeForm, sqft: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categories (comma-separated)</label>
                  <input
                    type="text"
                    value={editHomeForm.categories}
                    onChange={(e) => setEditHomeForm({ ...editHomeForm, categories: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Buy, Apartments, Trending"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea
                    value={editHomeForm.description}
                    onChange={(e) => setEditHomeForm({ ...editHomeForm, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEditHomeModal(false)}
                    className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingHomeEdit}
                    className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
                  >
                    {isSavingHomeEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Rejection Modal */}
        {showRejectionModal && currentRejectHome && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Reject Property</h2>
                <button
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason('');
                    setCurrentRejectHome(null);
                  }}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  Are you sure you want to reject this property?
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    "{currentRejectHome.title}"
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reason for rejection (optional)
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all resize-none"
                  placeholder="Please provide a reason for rejection..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason('');
                    setCurrentRejectHome(null);
                  }}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRejection}
                  disabled={loading}
                  className="px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Rejecting...' : 'Reject Property'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Approval Confirmation Modal */}
        {showApprovalModal && currentApproveHome && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Approve Property</h2>
                <button
                  onClick={() => {
                    setShowApprovalModal(false);
                    setCurrentApproveHome(null);
                  }}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 w-10 h-10 mx-auto flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                    <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 text-center">
                  Are you sure you want to approve this property?
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium text-gray-900 dark:text-white text-center">
                    "{currentApproveHome.title}"
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">
                    This action will publish the property to the public site and cannot be undone.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowApprovalModal(false);
                    setCurrentApproveHome(null);
                  }}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmApproval}
                  disabled={loading}
                  className="px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Approving...' : 'Yes, Approve'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
          <nav className="-mb-px flex space-x-4 sm:space-x-8 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab('homes')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'homes' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <Home className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Published Homes</span>
              <span className="sm:hidden">Homes</span>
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
            <button
              onClick={() => setActiveTab('removals')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'removals' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Removal Requests
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${activeTab === 'archived' ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}`}
            >
              <Archive className="mr-2 h-4 w-4" />
              Archived
              {archivedHomes.length > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                  {archivedHomes.length}
                </span>
              )}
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
                        Order
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {homes.length > 0 ? (
                      homes.map((home, index) => (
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
                            {formatCurrency(home.price)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(home.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => moveHome(home.id, 'up')}
                                disabled={index === 0}
                                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40"
                                title="Move up"
                              >
                                <ArrowUp size={16} />
                              </button>
                              <span className="text-xs font-semibold min-w-[1.5rem] text-center">{index + 1}</span>
                              <button
                                onClick={() => moveHome(home.id, 'down')}
                                disabled={index === homes.length - 1}
                                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40"
                                title="Move down"
                              >
                                <ArrowDown size={16} />
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEditHomeModal(home)}
                                className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                                title="Edit property"
                              >
                                <Pencil size={18} />
                              </button>
                              <button
                                onClick={() => handleArchiveHome(home.id, home.title)}
                                className="text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300 p-1 rounded-full hover:bg-orange-50 dark:hover:bg-orange-900/30 transition-colors"
                                title="Archive property"
                              >
                                <Archive size={18} />
                              </button>
                              <button
                                onClick={() => handleDeleteHome(home.id)}
                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                title="Delete property"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center">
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
                        Phone
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Role
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Verified
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Last Login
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
                                <div className="text-sm text-gray-500 dark:text-gray-400">{user.name || user.full_name || 'No name provided'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 dark:text-white">
                              {user.phone || 'Not provided'}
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
                            {getStatusBadge(user.is_active ? 'active' : 'inactive')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.is_verified 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            }`}>
                              {user.is_verified ? 'Verified' : 'Unverified'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {user.last_login ? formatDate(user.last_login) : 'Never'}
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
                        <td colSpan={8} className="px-6 py-8 text-center">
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
                        Property Details
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Price & Area
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Submitter Details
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
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{home.title}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {home.city}, {home.state}, {home.country}
                            </div>
                            {home.description && (
                              <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 line-clamp-2">
                                {home.description}
                              </div>
                            )}
                            {home.categories && home.categories.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {home.categories.slice(0, 3).map((category, index) => (
                                  <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    {category}
                                  </span>
                                ))}
                                {home.categories.length > 3 && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                                    +{home.categories.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(home.status || 'pending')}
                            {home.approved_at && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Approved: {formatDate(home.approved_at)}
                              </div>
                            )}
                            {home.rejected_at && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Rejected: {formatDate(home.rejected_at)}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {formatCurrency(home.price)}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {home.sqft ? `${home.sqft.toLocaleString()} sq ft` : 'Area not specified'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {home.userDetails ? (
                              <div className="space-y-1">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {home.userDetails.name || 'No name'}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {home.userDetails.email}
                                </div>
                                {home.userDetails.phone && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {home.userDetails.phone}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                User details not available
                              </div>
                            )}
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
                                  {home.images.slice(0, 3).map((image, index) => {
                                    const imageUrl = typeof image === 'string' ? image : image.url;
                                    return (
                                      <div key={index} className="relative h-8 w-8 rounded-md overflow-hidden border border-gray-200 dark:border-gray-700">
                                        <Image
                                          src={imageUrl}
                                          alt={`Preview ${index + 1}`}
                                          fill
                                          className="object-cover"
                                          unoptimized
                                          onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.onerror = null;
                                            target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNiAxMkMxOC4yMDkxIDEyIDIwIDEzLjc5MDkgMjAgMTZDMjAgMTguMjA5MSAxOC4yMDkxIDIwIDE2IDIwQzEzLjc5MDkgMjAgMTIgMTguMjA5MSAxMiAxNkMxMiAxMy43OTA5IDEzLjc5MDkgMTIgMTYgMTJaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik04IDI0QzggMjIuODk1NCA4Ljg5NTQzIDIyIDEwIDIySDIyQzIzLjEwNDYgMjIgMjQgMjIuODk1NCAyNCAyNFYyNkgyNFYyNEMyNCAyMS43OTA5IDIyLjIwOTEgMjAgMjAgMjBIMTJDMTAuODk1NCAyMCAxMCAyMC44OTU0IDEwIDIyVjI0SDhWMTJaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=';
                                          }}
                                        />
                                      </div>
                                    );
                                  })}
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
                            {String(home.status) === 'pending' ? (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    console.log('Approve button clicked for home:', home.id, home.title);
                                    handleApproveHome(home.id, home.title || 'Untitled Property');
                                  }}
                                  className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                  <Check className="mr-1 h-3 w-3" />
                                  Approve
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    console.log('Reject button clicked for home:', home.id, home.title);
                                    handleRejectHome(home.id, home.title || 'Untitled Property');
                                  }}
                                  className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                >
                                  <X className="mr-1 h-3 w-3" />
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {String(home.status) === 'approved' ? 'Already approved' : 'Already rejected'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <Home className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No properties found</p>
                            <p className="text-xs mt-1">Properties submitted by users will appear here</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'removals' && (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Property Details
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        User Details
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Removal Reason
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Requested At
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {removalRequests.length > 0 ? (
                      removalRequests.map((request) => (
                        <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {request.property_title}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                              Property ID: {request.property_id}
                            </div>
                            {request.pending_homes && (
                              <>
                                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                  {request.pending_homes.city}, {request.pending_homes.country}
                                </div>
                                {request.pending_homes.price && (
                                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    Price: ₹{request.pending_homes.price.toLocaleString()}
                                  </div>
                                )}
                              </>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs text-gray-400 dark:text-gray-500 mb-1">
                              User ID: {request.user_id}
                            </div>
                            {request.users ? (
                              <>
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {request.users.name || 'Name not available'}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                  {request.users.email || 'Email not available'}
                                </div>
                                {request.users.phone && (
                                  <div className="text-xs text-gray-400 dark:text-gray-500">
                                    {request.users.phone}
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                User details not loaded
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 dark:text-white max-w-xs">
                              <p className="line-clamp-3">{request.removal_reason}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              request.request_status === 'pending' 
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : request.request_status === 'approved'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {request.request_status.charAt(0).toUpperCase() + request.request_status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                            {new Date(request.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="px-6 py-4">
                            {request.request_status === 'pending' ? (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleApproveRemoval(request.id, request.property_id)}
                                  className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                  <Check className="mr-1 h-3 w-3" />
                                  Approve & Remove
                                </button>
                                <button
                                  onClick={() => handleRejectRemoval(request.id, 'Removal request rejected by admin')}
                                  className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                >
                                  <X className="mr-1 h-3 w-3" />
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {request.request_status === 'approved' ? 'Property removed' : 'Request rejected'}
                                {request.processed_at && (
                                  <div className="mt-1">
                                    {new Date(request.processed_at).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                )}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <Trash2 className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No removal requests found</p>
                            <p className="text-xs mt-1">Property removal requests will appear here</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'archived' && (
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
                        Archived At
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {archivedHomes.length > 0 ? (
                      archivedHomes.map((home) => (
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
                            {formatCurrency(home.price)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {home.archived_at ? formatDate(home.archived_at) : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleUnarchiveHome(home.id)}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-green-700 bg-green-50 hover:bg-green-100 dark:text-green-300 dark:bg-green-900/30 dark:hover:bg-green-900/50 transition-colors"
                              title="Unarchive property"
                            >
                              <Check size={18} />
                              <span>Unarchive</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <Archive className="h-12 w-12 mb-3 opacity-50" />
                            <p className="text-sm">No archived properties found</p>
                            <p className="text-xs mt-1">Archived properties will appear here</p>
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
      
      {/* Toast Container for notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        className="!z-[9999]"
        toastClassName="!bg-white !text-gray-900 !border !border-gray-200 !shadow-lg !rounded-lg"
        bodyClassName="!text-sm"
        progressClassName="!bg-blue-500"
      />
    </div>
  );
}