import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

// Server-side auth functions
export const createAuthServer = () => {
  return createServerComponentClient({ cookies });
};

// Get server-side user session
export async function getServerUser() {
  const supabase = createAuthServer();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// Check if user is authenticated on server
export async function isServerAuthenticated() {
  const user = await getServerUser();
  return user !== null;
}
