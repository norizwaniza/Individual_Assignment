import { createClient } from '@supabase/supabase-js';

// URL built from your Project ID: fnwribvbyrsmrivmhixm
const supabaseUrl = 'https://fnwribvbyrsmrivmhixm.supabase.co'; 

// Use the 'default' Publishable key shown in your screenshot
const supabaseKey = 'sb_publishable_Et4XUvg80Urj20UAk9MLjg_O-imaKwY'; 

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,      // Keeps user logged in
    autoRefreshToken: true,
    detectSessionInUrl: true   // Captures session from Google redirect
  }
});