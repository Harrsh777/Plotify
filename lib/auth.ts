import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

// Client-side auth functions
export const createAuthClient = () => {
  return createClientComponentClient();
};

// User registration function - stores data in custom users table
export async function registerUser(email: string, password: string, name: string, phone?: string) {
  const supabase = createAuthClient();
  
  try {
    console.log('Starting user registration...');
    
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (existingUser) {
      return { success: false, error: 'User with this email already exists' };
    }

    // Insert user into custom users table with plain text password
    const { data: userData, error } = await supabase
      .from('users')
      .insert([{
        email: email.toLowerCase().trim(),
        password_hash: password, // Store plain text password in password_hash field
        name: name.trim(),
        phone: phone?.trim() || null,
        is_verified: false,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        metadata: {}
      }])
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return { success: false, error: error.message };
    }

    if (userData) {
      console.log('User registered successfully:', userData.email);
      // Automatically sign in the user after registration
      return await loginUser(email, password);
    } else {
      return { success: false, error: 'Registration failed - no user data returned' };
    }
  } catch (error: any) {
    console.error('Registration error:', error);
    return { success: false, error: error.message || 'Registration failed' };
  }
}

// User login function - authenticates against custom users table
export async function loginUser(email: string, password: string) {
  const supabase = createAuthClient();
  
  try {
    console.log('Starting user login...');
    
    // Get user from custom users table
    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .eq('is_active', true)
      .single();

    if (error || !userData) {
      console.error('User not found or inactive:', error);
      return { success: false, error: 'Invalid email or password' };
    }

    // Simple password comparison (plain text)
    if (password !== userData.password_hash) {
      console.error('Invalid password for user:', userData.email);
      return { success: false, error: 'Invalid email or password' };
    }

    // Update last login
    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', userData.id);

    // Store user session in localStorage (simple approach)
    const sessionData = {
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        avatar_url: userData.avatar_url,
        is_verified: userData.is_verified,
        is_active: userData.is_active,
        created_at: userData.created_at,
        last_login: new Date().toISOString(),
      },
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    };

    localStorage.setItem('user_session', JSON.stringify(sessionData));
    
    console.log('User logged in successfully:', userData.email);
    
    // Trigger a custom event to notify other components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('userLogin', { detail: sessionData.user }));
    }
    
    return { success: true, user: sessionData.user };
  } catch (error: any) {
    console.error('Login error:', error);
    return { success: false, error: error.message || 'Login failed' };
  }
}

// Get current user session
export async function getCurrentUser() {
  try {
    if (typeof window === 'undefined') return null;
    
    const sessionData = localStorage.getItem('user_session');
    if (!sessionData) {
      return null;
    }

    const parsed = JSON.parse(sessionData);
    
    // Check if session is expired
    if (new Date(parsed.expires_at) < new Date()) {
      localStorage.removeItem('user_session');
      return null;
    }

    return parsed.user;
  } catch (error) {
    console.error('Error getting current user:', error);
    localStorage.removeItem('user_session');
    return null;
  }
}

// Get user profile data from custom users table
export async function getUserProfile() {
  try {
    const user = await getCurrentUser();
    if (!user) return null;

    const supabase = createAuthClient();
    
    // Search for the specific user in database
    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error || !userData) {
      console.error('Error fetching user profile:', error);
      return null;
    }

    return {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      phone: userData.phone,
      avatar_url: userData.avatar_url,
      is_verified: userData.is_verified,
      is_active: userData.is_active,
      created_at: userData.created_at,
      last_login: userData.last_login,
      updated_at: userData.updated_at,
      metadata: userData.metadata
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
}

// Logout user
export async function logoutUser() {
  try {
    localStorage.removeItem('user_session');
    
    // Trigger a custom event to notify other components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('userLogout'));
    }
    
    // Note: Page refresh should be handled by the component calling this function
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// Update user profile in custom users table
export async function updateUserProfile(profileData: { name?: string; phone?: string; avatar_url?: string }) {
  const supabase = createAuthClient();
  
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Update the user in custom users table
    const { error } = await supabase
      .from('users')
      .update({
        name: profileData.name,
        phone: profileData.phone,
        avatar_url: profileData.avatar_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (error) {
      throw new Error(error.message);
    }

    // Update localStorage session
    const updatedUser = { ...user, ...profileData };
    const sessionData = {
      user: updatedUser,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    };
    localStorage.setItem('user_session', JSON.stringify(sessionData));

    console.log('User profile updated successfully');
    return { success: true };
  } catch (error: any) {
    console.error('Profile update error:', error);
    throw new Error(error.message || 'Failed to update profile');
  }
}

// Change user password
export async function changePassword(currentPassword: string, newPassword: string) {
  const supabase = createAuthClient();
  
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Get current user data
    const { data: userData, error: fetchError } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', user.id)
      .single();

    if (fetchError || !userData) {
      throw new Error('User not found');
    }

    // Verify current password (plain text comparison)
    if (currentPassword !== userData.password_hash) {
      throw new Error('Current password is incorrect');
    }

    // Update password (store as plain text)
    const { error: updateError } = await supabase
      .from('users')
      .update({
        password_hash: newPassword, // Store new password as plain text
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return { success: true };
  } catch (error: any) {
    console.error('Password change error:', error);
    throw new Error(error.message || 'Failed to change password');
  }
}

// Check if user is authenticated
export async function isAuthenticated() {
  const user = await getCurrentUser();
  return user !== null;
}

// Add property to favorites
export async function addToFavorites(propertyId: number) {
  const supabase = createAuthClient();
  
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    // Check if already favorited
    const { data: existingFavorite } = await supabase
      .from('user_favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('property_id', propertyId)
      .single();

    if (existingFavorite) {
      return { success: false, error: 'Property already in favorites' };
    }

    // Add to favorites
    const { error } = await supabase
      .from('user_favorites')
      .insert([{
        user_id: user.id,
        property_id: propertyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }]);

    if (error) {
      console.error('Error adding to favorites:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Add to favorites error:', error);
    return { success: false, error: error.message || 'Failed to add to favorites' };
  }
}

// Remove property from favorites
export async function removeFromFavorites(propertyId: number) {
  const supabase = createAuthClient();
  
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('property_id', propertyId);

    if (error) {
      console.error('Error removing from favorites:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Remove from favorites error:', error);
    return { success: false, error: error.message || 'Failed to remove from favorites' };
  }
}

// Check if property is favorited by current user
export async function isPropertyFavorite(propertyId: number) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return false;
    }

    const supabase = createAuthClient();
    const { data } = await supabase
      .from('user_favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('property_id', propertyId)
      .single();

    return !!data;
  } catch (error) {
    console.error('Check favorite status error:', error);
    return false;
  }
}

// Get user's favorite properties
export async function getUserFavorites() {
  const supabase = createAuthClient();
  
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated', data: [] };
    }

    const { data: favorites, error } = await supabase
      .from('user_favorites')
      .select(`
        *,
        homes:property_id (
          id,
          title,
          description,
          price,
          sqft,
          country,
          state,
          city,
          images,
          categories,
          created_at
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching favorites:', error);
      return { success: false, error: error.message, data: [] };
    }

    // Process the data to get property details
    const favoriteProperties = favorites?.map((fav: any) => ({
      ...fav.homes,
      favorited_at: fav.created_at,
      favorite_id: fav.id
    })) || [];

    return { success: true, data: favoriteProperties };
  } catch (error: any) {
    console.error('Get user favorites error:', error);
    return { success: false, error: error.message || 'Failed to fetch favorites', data: [] };
  }
}

// Generate password reset token
export async function generatePasswordResetToken(email: string) {
  const supabase = createAuthClient();
  
  try {
    // Check if user exists
    const { data: userData, error } = await supabase
      .from('users')
      .select('id, email')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (error || !userData) {
      return { success: false, error: 'User not found' };
    }

    // Generate reset token (simple approach - in production, use a more secure method)
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    // Store reset token
    const { error: tokenError } = await supabase
      .from('password_reset_tokens')
      .insert([{
        user_id: userData.id,
        token: token,
        expires_at: expiresAt,
        used: false
      }]);

    if (tokenError) {
      throw new Error(tokenError.message);
    }

    // In a real application, you would send this token via email
    console.log('Password reset token generated:', token);
    
    return { success: true, token: token };
  } catch (error: any) {
    console.error('Password reset token generation error:', error);
    return { success: false, error: error.message };
  }
}

// Reset password with token
export async function resetPasswordWithToken(token: string, newPassword: string) {
  const supabase = createAuthClient();
  
  try {
    // Find valid reset token
    const { data: tokenData, error: tokenError } = await supabase
      .from('password_reset_tokens')
      .select('user_id, expires_at')
      .eq('token', token)
      .eq('used', false)
      .single();

    if (tokenError || !tokenData) {
      throw new Error('Invalid or expired reset token');
    }

    // Check if token is expired
    if (new Date(tokenData.expires_at) < new Date()) {
      throw new Error('Reset token has expired');
    }

    // Update user password (store as plain text)
    const { error: updateError } = await supabase
      .from('users')
      .update({
        password_hash: newPassword, // Store as plain text
        updated_at: new Date().toISOString()
      })
      .eq('id', tokenData.user_id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    // Mark token as used
    await supabase
      .from('password_reset_tokens')
      .update({ used: true })
      .eq('token', token);

    return { success: true };
  } catch (error: any) {
    console.error('Password reset error:', error);
    return { success: false, error: error.message };
  }
}