import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    // Check live Supabase DB connection
    supabase.from('users').select('id').limit(1)
      .then(({ error }) => {
        if (!error) setDbConnected(true);
        else console.warn('Supabase DB ping note:', error?.message);
      })
      .catch(e => console.warn('Supabase DB connection exception:', e));

    const stored = localStorage.getItem('twin_user_session');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.user) {
          setUser(parsed.user);
          setProfile(parsed.profile);
          setSession({ user: parsed.user });
          setLoading(false);
          return;
        }
      } catch (e) {}
    }

    setUser(null);
    setProfile(null);
    setSession(null);
    setLoading(false);
  }, []);

  async function loginAsRole(arg) {
    let email = '';
    let name  = '';
    let r     = 'student';

    if (typeof arg === 'string') {
      r = arg;
    } else if (arg && typeof arg === 'object') {
      r     = arg.role || 'student';
      email = arg.email || '';
      name  = arg.name || arg.full_name || '';
    }

    if (!email) {
      email = `${r}_user@twinconnect.in`;
    }
    if (!name) {
      name = email.split('@')[0];
    }

    // Query Supabase for existing real user record
    try {
      const { data: dbUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (dbUser) {
        let dbProf = null;
        if (dbUser.role === 'student') {
          const { data: p } = await supabase.from('student_profiles').select('*').eq('user_id', dbUser.id).maybeSingle();
          dbProf = p;
        } else if (dbUser.role === 'mentor') {
          const { data: p } = await supabase.from('mentor_profiles').select('*').eq('user_id', dbUser.id).maybeSingle();
          dbProf = p;
        } else if (dbUser.role === 'business') {
          const { data: p } = await supabase.from('business_profiles').select('*').eq('user_id', dbUser.id).maybeSingle();
          dbProf = p;
        }

        const realUser = {
          id: dbUser.id,
          email: dbUser.email,
          full_name: dbUser.full_name || name,
          role: dbUser.role || r,
          phone: dbUser.phone || '',
        };

        const hasOnboarded = !!(dbProf?.skills && dbProf.skills.length > 0) || (localStorage.getItem(`survey_completed_${dbUser.id}`) === 'true');

        const realProfile = dbProf ? {
          ...dbProf,
          has_completed_onboarding: hasOnboarded,
        } : {
          id: dbUser.id,
          user_id: dbUser.id,
          full_name: realUser.full_name,
          email: realUser.email,
          role: realUser.role,
          college_name: 'University / Institution',
          year_of_study: 3,
          skills: [],
          has_completed_onboarding: hasOnboarded,
        };

        setUser(realUser);
        setProfile(realProfile);
        setSession({ user: realUser });
        localStorage.setItem('twin_user_session', JSON.stringify({ user: realUser, profile: realProfile }));
        setLoading(false);
        return realUser;
      }
    } catch (e) {
      console.warn('Supabase DB user fetch note:', e);
    }

    // If user does not exist in Supabase, create real record
    return registerAccount({ email, full_name: name, role: r });
  }

  async function registerAccount(customFields) {
    const r = customFields.role || 'student';
    // Generate valid UUID for Supabase uuid column
    const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `f${Date.now().toString(16).slice(-8)}-0000-4000-8000-000000000000`;

    const u = {
      id,
      email: customFields.email,
      full_name: customFields.full_name,
      role: r,
      phone: customFields.phone || '',
    };

    let prof = {
      id,
      user_id: id,
      full_name: customFields.full_name,
      email: customFields.email,
      role: r,
      phone: customFields.phone || '',
    };

    if (r === 'student') {
      prof = {
        ...prof,
        college_name: customFields.college_name || customFields.college || 'University / Institution',
        year_of_study: parseInt(customFields.year_of_study) || 3,
        track: customFields.track ? (typeof customFields.track === 'string' ? { name: customFields.track } : customFields.track) : { name: 'Tech / Web Development' },
        bio: customFields.bio || 'Building dual-verified commercial project portfolio.',
        skills: customFields.skills || [],
        has_completed_onboarding: customFields.has_completed_onboarding || false,
      };
    } else if (r === 'mentor') {
      prof = {
        ...prof,
        company: customFields.company || 'Tech Company',
        designation: customFields.designation || 'Software Engineer',
        years_experience: parseInt(customFields.years_experience) || 5,
        expertise_domains: customFields.expertise_domains || ['System Architecture', 'Mentorship'],
        verified: true,
      };
    } else if (r === 'business') {
      prof = {
        ...prof,
        company_name: customFields.company_name || 'Enterprise Partner',
        industry: customFields.industry || 'Technology',
        company_size: customFields.company_size || '10-50 Employees',
        website: customFields.website || '',
        verified: true,
      };
    }

    setUser(u);
    setProfile(prof);
    setSession({ user: u });
    localStorage.setItem('twin_user_session', JSON.stringify({ user: u, profile: prof }));

    // Write record to Supabase public.users and profiles database tables in real-time
    try {
      await supabase.from('users').upsert([{
        id,
        role: r,
        full_name: customFields.full_name,
        email: customFields.email,
        phone: customFields.phone || ''
      }]);

      if (r === 'student') {
        await supabase.from('student_profiles').upsert([{
          id,
          user_id: id,
          college_name: prof.college_name,
          year_of_study: prof.year_of_study,
          skills: prof.skills,
          bio: prof.bio
        }]);
      }
    } catch (dbErr) {
      console.warn('Supabase DB real-time write note:', dbErr);
    }

    setLoading(false);
    return u;
  }

  async function updateProfile(updatedFields) {
    const newProf = { ...profile, ...updatedFields };
    const newUser = {
      ...user,
      full_name: updatedFields.full_name || user?.full_name,
      phone: updatedFields.phone || user?.phone,
      avatar_url: updatedFields.avatar_url !== undefined ? updatedFields.avatar_url : (profile?.avatar_url || user?.avatar_url)
    };

    if (updatedFields.has_completed_onboarding && newUser?.id) {
      localStorage.setItem(`survey_completed_${newUser.id}`, 'true');
    }

    setUser(newUser);
    setProfile(newProf);
    localStorage.setItem('twin_user_session', JSON.stringify({ user: newUser, profile: newProf }));

    if (newUser?.id) {
      try {
        await supabase.from('users').upsert([{
          id: newUser.id,
          role: newUser.role || 'student',
          full_name: newUser.full_name,
          email: newUser.email,
          phone: newUser.phone || ''
        }]);

        if (newUser.role === 'student' || newProf.role === 'student') {
          await supabase.from('student_profiles').upsert([{
            id: newUser.id,
            user_id: newUser.id,
            college_name: newProf.college_name || '',
            year_of_study: typeof newProf.year_of_study === 'number' ? newProf.year_of_study : parseInt(newProf.year_of_study) || 1,
            skills: newProf.skills || [],
            bio: newProf.bio || ''
          }]);
        }
      } catch (err) {
        console.warn('Supabase DB profile update note:', err);
      }
    }
  }

  async function signOut() {
    localStorage.removeItem('twin_user_session');
    await supabase.auth.signOut().catch(() => {});
    setUser(null);
    setProfile(null);
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{
      session, user, profile, loading, dbConnected, signOut,
      loginAsRole, loginAsDemoUser: loginAsRole, registerAccount, updateProfile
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
