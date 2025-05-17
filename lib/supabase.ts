// types/database.types.ts
export type Database = {
    public: {
      Tables: {
        homes: {
          Row: {
            id: number;
            title: string;
            city: string;
            state: string;
            country: string;
            price: number;
            created_at: string;
            // Add other home fields as needed
          };
        };
        subscriptions: {
          Row: {
            id: string;
            email: string;
            plan: string;
            status: 'active' | 'canceled' | 'pending' | 'expired';
            expires_at: string;
            created_at: string;
            // Add other subscription fields as needed
          };
        };
        users: {
          Row: {
            id: string;
            email: string;
            full_name: string | null;
            role: 'user' | 'admin';
            status: 'active' | 'inactive';
            created_at: string;
            // Add other user fields as needed
          };
        };
        contacts: {
          Row: {
            id: string;
            email: string;
            phone: string;
            message: string;
            services: string;
            first_name: string | null;
            last_name: string | null;
            role: 'user' | 'admin';
            status: 'active' | 'inactive';
           
            created_at: string;
            // Add other user fields as needed
          };
        };
        pending_homes: {
          Row: {
            title: string;
            city: string;
            country: string;
            state: string;
            home: string;
            id: number;
            email: string;
            phone: string;
            message: string;
            services: string;
            first_name: string | null;
            last_name: string | null;
            role: 'user' | 'admin';
            status: 'active' | 'inactive';
           
            created_at: string;
          };
        };
      };
    };
  };