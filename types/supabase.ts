// types/supabase.ts
import type { Database } from '@/lib/supabase';

declare global {
  type Home = Database['public']['Tables']['homes']['Row'];
  type Subscription = Database['public']['Tables']['subscriptions']['Row'];
  type UserProfile = Database['public']['Tables']['users']['Row'];
}

// Don't re-export Database here
