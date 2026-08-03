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

  useEffect(() => {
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

  function registerAccount(customFields) {
    const r = customFields.role || 'student';
    const id = 'user-' + Date.now();
    const u = {
      id,
      email: customFields.email,
      full_name: customFields.full_name,
      role: r,
      phone: customFields.phone || '+91 98765 00000',
    };

    let prof = {
      id,
      user_id: id,
      full_name: customFields.full_name,
      email: customFields.email,
      role: r,
      phone: customFields.phone || '+91 98765 00000',
    };

    if (r === 'student') {
      prof = {
        ...prof,
        college_name: customFields.college || 'PSG College of Technology',
        year_of_study: parseInt(customFields.year) || 3,
        track: { name: customFields.track || 'Tech / Web Development' },
        bio: customFields.bio || 'Motivated student building dual-verified commercial project portfolio.',
        skills: customFields.skills || ['React', 'Node.js', 'TypeScript', 'Tailwind CSS'],
        github_url: customFields.github_url || '',
        linkedin_url: customFields.linkedin_url || '',
      };
    } else if (r === 'mentor') {
      prof = {
        ...prof,
        company: customFields.company || 'Google',
        designation: customFields.designation || 'Senior Engineer',
        years_experience: parseInt(customFields.years_experience) || 5,
        expertise_domains: customFields.expertise_domains || ['System Architecture', 'Mentorship'],
        linkedin_url: customFields.linkedin_url || '',
        availability_hours: customFields.availability_hours || '3 hours / week',
        verified: true,
      };
    } else if (r === 'business') {
      prof = {
        ...prof,
        company_name: customFields.company_name || 'Nova Labs',
        industry: customFields.industry || 'SaaS & Web Software',
        company_size: customFields.company_size || '10-50 Employees',
        website: customFields.website || 'https://example.com',
        gstin: customFields.gstin || '',
        verified: true,
      };
    }

    setUser(u);
    setProfile(prof);
    setSession({ user: u });
    localStorage.setItem('twin_user_session', JSON.stringify({ user: u, profile: prof }));
    setLoading(false);
  }

  function updateProfile(updatedFields) {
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
      session, user, profile, loading, signOut,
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
