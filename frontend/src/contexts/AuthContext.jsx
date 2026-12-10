import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

async function fetchUserAndProfile(authUser) {
  if (!authUser?.id) return { user: null, profile: null };

  let { data: dbUser } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  const pendingRole = localStorage.getItem('tc_oauth_role');
  const role = dbUser?.role || authUser.user_metadata?.role || (['student', 'mentor', 'business'].includes(pendingRole) ? pendingRole : 'student');
  const full_name = dbUser?.full_name || authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User';

  // Auto-provision public.users & role profile on first OAuth sign-in
  if (!dbUser) {
    await supabase.from('users').upsert([{
      id: authUser.id,
      role,
      full_name,
      email: authUser.email || '',
      phone: '',
      status: 'active',
    }]);

    if (role === 'student') {
      await supabase.from('student_profiles').upsert([{ user_id: authUser.id, skills: [] }], { onConflict: 'user_id' });
    } else if (role === 'mentor') {
      await supabase.from('mentor_profiles').upsert([{ user_id: authUser.id, verified: false }], { onConflict: 'user_id' });
    } else if (role === 'business') {
      await supabase.from('business_profiles').upsert([{ user_id: authUser.id, company_name: full_name, verified: false }], { onConflict: 'user_id' });
    }
    localStorage.removeItem('tc_oauth_role');
  }

  let dbProf = null;
  const tableMap = {
    student: 'student_profiles',
    mentor: 'mentor_profiles',
    business: 'business_profiles',
  };
  const profTable = tableMap[role];
  if (profTable) {
    const { data } = await supabase.from(profTable).select('*').eq('user_id', authUser.id).maybeSingle();
    dbProf = data;
  }

  const userObj = {
    id: authUser.id,
    email: authUser.email || dbUser?.email || '',
    full_name,
    role,
    phone: dbUser?.phone || '',
  };

  const hasOnboarded = !!(dbProf?.skills && dbProf.skills.length > 0) ||
    (localStorage.getItem(`survey_completed_${authUser.id}`) === 'true');

  const profileObj = dbProf
    ? { ...dbProf, has_completed_onboarding: hasOnboarded }
    : {
        user_id: authUser.id,
        full_name,
        email: userObj.email,
        role,
        skills: [],
        has_completed_onboarding: hasOnboarded,
      };

  return { user: userObj, profile: profileObj };
}

// Pure helper (exported for tests): builds the role-profile upsert for updateProfile.
// Every column listed here must exist in the schema (see 001 + 011).
export function buildProfileUpsert(user, nextProf) {
  if (user?.role === 'student') {
    const row = {
      user_id: user.id,
      college_name: nextProf.college_name || '',
      year_of_study: typeof nextProf.year_of_study === 'number'
        ? nextProf.year_of_study
        : parseInt(nextProf.year_of_study, 10) || 1,
      skills: nextProf.skills || [],
      bio: nextProf.bio || '',
      github_url: nextProf.github_url || '',
      portfolio_url: nextProf.portfolio_url || '',
      avatar_url: nextProf.avatar_url || '',
      location: nextProf.location || '',
    };
    if (nextProf.track_id) row.track_id = nextProf.track_id;
    return { table: 'student_profiles', row };
  }
  if (user?.role === 'mentor') {
    const row = {
      user_id: user.id,
      company: nextProf.company || '',
      designation: nextProf.designation || '',
      years_experience: Number.isFinite(+nextProf.years_experience) ? +nextProf.years_experience : 0,
      linkedin_url: nextProf.linkedin_url || '',
      availability_hours: nextProf.availability_hours || '',
      avatar_url: nextProf.avatar_url || '',
      location: nextProf.location || '',
    };
    if (nextProf.track_id) row.track_id = nextProf.track_id;
    if (nextProf.max_students !== undefined) {
      row.max_students = Math.max(1, Math.min(20, +nextProf.max_students || 5));
    }
    return { table: 'mentor_profiles', row };
  }
  if (user?.role === 'business') {
    return {
      table: 'business_profiles',
      row: {
        user_id: user.id,
        company_name: nextProf.company_name || user.full_name || 'Company',
        industry: nextProf.industry || '',
        company_size: nextProf.company_size || '',
        website: nextProf.website || '',
        gstin: nextProf.gstin || '',
        avatar_url: nextProf.avatar_url || '',
        location: nextProf.location || '',
      },
    };
  }
  return null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.from('tracks').select('id').limit(1)
      .then(({ error }) => {
        if (mounted && !error) setDbConnected(true);
      })
      .catch(() => {});

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const activeSession = data?.session || null;
      setSession(activeSession);
      if (activeSession?.access_token) {
        localStorage.setItem('tc_access_token', activeSession.access_token);
        const hydrated = await fetchUserAndProfile(activeSession.user);
        if (mounted) {
          setUser(hydrated.user);
          setProfile(hydrated.profile);
        }
      } else {
        localStorage.removeItem('tc_access_token');
        setUser(null);
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.access_token) {
        localStorage.setItem('tc_access_token', nextSession.access_token);
        const hydrated = await fetchUserAndProfile(nextSession.user);
        if (mounted) {
          setUser(hydrated.user);
          setProfile(hydrated.profile);
        }
      } else {
        localStorage.removeItem('tc_access_token');
        setUser(null);
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  async function signIn({ email, password }) {
    if (!email?.trim() || !password) {
      throw new Error('Email and password are required.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);

    if (data.session?.access_token) {
      localStorage.setItem('tc_access_token', data.session.access_token);
    }
    const hydrated = await fetchUserAndProfile(data.user);
    setSession(data.session);
    setUser(hydrated.user);
    setProfile(hydrated.profile);
    return hydrated.user;
  }

  async function registerAccount({ email, password, full_name, role = 'student', phone = '' }) {
    if (!email?.trim() || !password || !full_name?.trim()) {
      throw new Error('Full name, email, and password are required.');
    }
    const validRoles = ['student', 'mentor', 'business'];
    const safeRole = validRoles.includes(role) ? role : 'student';

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: full_name.trim(), role: safeRole },
      },
    });
    if (error) throw new Error(error.message);

    const authUser = data.user;
    if (!authUser) throw new Error('Account creation failed.');

    // Upsert public.users row (never auto-verify mentors or businesses on client)
    await supabase.from('users').upsert([{
      id: authUser.id,
      role: safeRole,
      full_name: full_name.trim(),
      email: email.trim(),
      phone,
      status: 'active',
    }]);

    if (safeRole === 'student') {
      await supabase.from('student_profiles').upsert([{
        user_id: authUser.id,
        skills: [],
      }], { onConflict: 'user_id' });
    } else if (safeRole === 'mentor') {
      await supabase.from('mentor_profiles').upsert([{
        user_id: authUser.id,
        verified: false,
      }], { onConflict: 'user_id' });
    } else if (safeRole === 'business') {
      await supabase.from('business_profiles').upsert([{
        user_id: authUser.id,
        company_name: full_name.trim(),
        verified: false,
      }], { onConflict: 'user_id' });
    }

    if (data.session?.access_token) {
      localStorage.setItem('tc_access_token', data.session.access_token);
    }
    const hydrated = await fetchUserAndProfile(authUser);
    setSession(data.session);
    setUser(hydrated.user);
    setProfile(hydrated.profile);
    return {
      user: hydrated.user,
      needsEmailConfirmation: !data.session,
    };
  }

  async function resetPassword(email) {
    if (!email?.trim()) throw new Error('Enter your email address first.');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth?mode=login`,
    });
    if (error) throw new Error(error.message);
  }

  async function signInWithGoogle(selectedRole = 'student') {
    const safeRole = ['student', 'mentor', 'business'].includes(selectedRole) ? selectedRole : 'student';
    localStorage.setItem('tc_oauth_role', safeRole);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth`,
      },
    });
    if (error) throw new Error(error.message);
  }

  async function updateProfile(updatedFields) {
    if (!user?.id) throw new Error('Not authenticated.');
    const nextUser = {
      ...user,
      full_name: updatedFields.full_name || user.full_name,
      phone: updatedFields.phone ?? user.phone,
    };
    const nextProf = { ...profile, ...updatedFields };
    delete nextProf.verified; // Only admin/server can modify verified status

    if (updatedFields.has_completed_onboarding) {
      localStorage.setItem(`survey_completed_${user.id}`, 'true');
    }

    setUser(nextUser);
    setProfile(nextProf);

    await supabase.from('users').upsert([{
      id: user.id,
      role: user.role,
      full_name: nextUser.full_name,
      email: user.email,
      phone: nextUser.phone || '',
    }]);

    const upsert = buildProfileUpsert(user, nextProf);
    if (upsert) {
      await supabase.from(upsert.table).upsert([upsert.row], { onConflict: 'user_id' });
    }
  }

  async function signOut() {
    localStorage.removeItem('tc_access_token');
    localStorage.removeItem('twin_user_session');
    await supabase.auth.signOut().catch(() => {});
    setUser(null);
    setProfile(null);
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{
      session, user, profile, loading, dbConnected,
      signIn, signInWithGoogle, registerAccount, resetPassword, updateProfile, signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
