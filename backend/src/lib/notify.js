import { supabase } from './supabase.js';

// Best-effort notification write. Never throws — a failed alert must not
// break the user flow that triggered it.
export async function notify(userId, { type, title, message = null, link = null }) {
  if (!userId) return;
  try {
    await supabase.from('notifications').insert({
      user_id: userId,
      type,
      title,
      message,
      link,
    });
  } catch (err) {
    console.error('notify failed:', err.message);
  }
}

// Notify every admin user (e.g. new mentorship request to review).
export async function notifyAdmins({ type, title, message = null, link = null }) {
  try {
    const { data: admins } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin');
    await Promise.all(
      (admins || []).map((a) => notify(a.id, { type, title, message, link }))
    );
  } catch (err) {
    console.error('notifyAdmins failed:', err.message);
  }
}
