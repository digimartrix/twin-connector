import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing in environment variables.');
}

// Service-role client — server-side backend operations
export const supabase = createClient(
  supabaseUrl || 'https://missing-supabase-url.invalid',
  supabaseKey || 'missing-service-role-key',
  {
    auth: { persistSession: false },
    realtime: {
      transport: ws,
    },
  }
);

// Verify a Supabase JWT and return the authenticated user
export async function verifyToken(token) {
  if (!token) throw new Error('Missing access token');
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) throw new Error('Invalid or expired token');
  return user;
}
