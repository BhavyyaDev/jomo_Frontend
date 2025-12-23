/**
 * Supabase Client Configuration
 *
 * Initializes the Supabase client for lead capture functionality.
 * Uses environment variables for configuration.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase credentials not found. Lead capture will not work. Please set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY in your .env file.'
  );
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

export interface Lead {
  id?: string;
  email: string;
  phone: string;
  source?: string;
  created_at?: string;
}

/**
 * Save a lead to Supabase
 */
export async function saveLead(
  lead: Omit<Lead, 'id' | 'created_at'>
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('leads').insert([
      {
        ...lead,
        source: lead.source || 'leads_page',
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.error('Error saving lead:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Error saving lead:', err);
    return { success: false, error: 'Failed to save lead. Please try again.' };
  }
}
