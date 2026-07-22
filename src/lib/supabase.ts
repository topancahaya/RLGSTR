import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Cache the client instance once initialized
let cachedClient: SupabaseClient | null = null;

/**
 * Lazily initializes and retrieves the Supabase client.
 * Using lazy initialization ensures that if the environment variables are not yet defined,
 * the app does not crash during startup. Instead, it fails gracefully when a database call is triggered.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) {
    return cachedClient;
  }

  // Retrieve credentials from Vite environment variables (VITE_ prefix is exposed to client)
  const env = (import.meta as any).env || {};
  const supabaseUrl = env.VITE_SUPABASE_URL || '';
  const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
      'Supabase credentials (VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY) are missing from the environment. ' +
      'Database operations will remain unavailable until these are configured.'
    );
    return null;
  }

  try {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
    return cachedClient;
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    return null;
  }
}

/**
 * A lightweight utility function to check if Supabase is connected and credentials are correct.
 * It will safely return a status report without crashing the app.
 */
export async function checkSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
}> {
  const client = getSupabaseClient();
  
  if (!client) {
    return {
      success: false,
      message: 'Supabase client is not initialized because credentials are missing.'
    };
  }

  try {
    // Try to perform a lightweight probe/read on the service status or user session state.
    // Reading from the authentication API or a lightweight schema check is safe and fast.
    const { error } = await client.auth.getSession();
    
    if (error) {
      return {
        success: false,
        message: `Connected to API but received Auth check error: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'Supabase client connected and initialized successfully!'
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Failed to contact Supabase instance: ${error?.message || error}`
    };
  }
}
