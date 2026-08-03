import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

// Role-tailored profile data models
const ROLE_PROFILES = {
  student: {
    id: 'demo-student-id',
    full_name: 'Vikram Selvan',
    email: 'vikram@college.in',
    phone: '+91 98765 43210',
    role: 'student',
    college_name: 'PSG College of Technology',
    year_of_study: 3,
    track: { name: 'Tech / Web Development', accent_hex: '#0052FF' },
    bio: 'Full-stack web developer passionate about building scalable React applications and cloud backend services.',
    skills: ['React', 'Node.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Git'],
    github_url: 'https://github.com/vikram-selvan',
    linkedin_url: 'https://linkedin.com/in/vikram-selvan',
  },
  mentor: {
    id: 'demo-mentor-id',
    full_name: 'Priya Krishnan',
    email: 'priya@mentor.in',
    phone: '+91 98765 12345',
    role: 'mentor',
    company: 'Google',
    designation: 'Staff Software Engineer',
    years_experience: 8,
    expertise_domains: ['System Architecture', 'React & Web Performance', 'API Design', 'Career Mentorship'],
    linkedin_url: 'https://linkedin.com/in/priya-krishnan-tech',
    availability_hours: '4 hours / week',
    verified: true,
  },
  business: {
    id: 'demo-business-id',
    full_name: 'Ravi Kumar',
    email: 'ravi@novalabs.in',
    phone: '+91 98123 45678',
    role: 'business',
    company_name: 'Nova Labs',
    industry: 'SaaS & Enterprise AI Products',
    company_size: '25-50 Employees',
    website: 'https://novalabs.example.com',
    gstin: '33AAAAA0000A1Z5',
    hiring_focus: ['Full-Stack Engineers', 'UI/UX Designers', 'Data Analysts'],
    verified: true,
  },
  admin: {
    id: 'demo-admin-id',
    full_name: 'System Admin',
    email: 'admin@twinconnect.in',
    phone: '+91 99999 00000',
    role: 'admin',
    department: 'Platform Operations & Quality Audit',
    access_level: 'Super Admin',
  },
};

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

  function loginAsRole(arg) {
    const r = (typeof arg === 'string' ? arg : arg?.role) || 'student';
    const prof = ROLE_PROFILES[r] || ROLE_PROFILES.student;
    const u = {
      id: prof.id,
      email: (typeof arg === 'object' && arg.email) ? arg.email : prof.email,
      full_name: (typeof arg === 'object' && arg.name) ? arg.name : prof.full_name,
      role: r,
      phone: prof.phone,
    };
    setUser(u);
    setProfile({ ...prof, full_name: u.full_name, email: u.email });
    setSession({ user: u });
    localStorage.setItem('twin_user_session', JSON.stringify({ user: u, profile: { ...prof, full_name: u.full_name, email: u.email } }));
    setLoading(false);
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
