import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL || 'https://lyqnydvtnzpjwxwnbxit.supabase.co';
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx5cW55ZHZ0bnpwand4d25ieGl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2Nzk0NzUsImV4cCI6MjEwMTI1NTQ3NX0.Y9Bl7gqMbp0mC1x5_XXvvPplnFnIQUk4nAauIXuuLcU';

export const supabase = createClient(supabaseUrl, supabaseAnon, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
