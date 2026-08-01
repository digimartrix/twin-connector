import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Pages
import Landing             from './pages/Landing';
import Auth                from './pages/Auth';
import TrackSelection      from './pages/TrackSelection';
import StudentProfileSetup from './pages/StudentProfileSetup';
import StudentDashboard    from './pages/StudentDashboard';
import BrowseProjects      from './pages/BrowseProjects';
import ProjectDetail       from './pages/ProjectDetail';
import Portfolio           from './pages/Portfolio';
import MentorDashboard     from './pages/MentorDashboard';
import BusinessDashboard   from './pages/BusinessDashboard';
import SubmissionReview    from './pages/SubmissionReview';
import AdminDashboard      from './pages/AdminDashboard';
import Notifications       from './pages/Notifications';
import Profile             from './pages/Profile';

// ── Route Guards ──────────────────────────────────────────────
function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050A18] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00C49F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;

  return children;
}

// Smart dashboard redirect based on role
function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  switch (user.role) {
    case 'student':  return <StudentDashboard />;
    case 'mentor':   return <MentorDashboard />;
    case 'business': return <BusinessDashboard />;
    case 'admin':    return <AdminDashboard />;
    default:         return <Navigate to="/auth" replace />;
  }
}

// Student onboarding guard — redirect to track selection if no track
function OnboardingGuard({ children }) {
  const { user, profile, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'student') return children;
  if (!profile?.track_id) return <Navigate to="/onboarding/track" replace />;
  if (!profile?.college_name) return <Navigate to="/onboarding/profile" replace />;
  return children;
}

// ── App ───────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/"           element={<Landing />} />
          <Route path="/auth"       element={<Auth />} />
          <Route path="/portfolio/:id" element={<Portfolio />} />

          {/* Student onboarding */}
          <Route path="/onboarding/track"   element={
            <RequireAuth roles={['student']}><TrackSelection /></RequireAuth>
          } />
          <Route path="/onboarding/profile" element={
            <RequireAuth roles={['student']}><StudentProfileSetup /></RequireAuth>
          } />

          {/* Dashboard — smart redirect by role */}
          <Route path="/dashboard" element={
            <RequireAuth>
              <DashboardRedirect />
            </RequireAuth>
          } />

          {/* Student routes */}
          <Route path="/projects"      element={
            <RequireAuth roles={['student']}><BrowseProjects /></RequireAuth>
          } />
          <Route path="/projects/:id"  element={<ProjectDetail />} />
          <Route path="/portfolio"     element={
            <RequireAuth roles={['student']}>
              <OwnPortfolioRedirect />
            </RequireAuth>
          } />

          {/* Mentor routes */}
          <Route path="/students" element={
            <RequireAuth roles={['mentor']}><MentorDashboard /></RequireAuth>
          } />

          {/* Business routes */}
          <Route path="/my-projects" element={
            <RequireAuth roles={['business']}><BusinessDashboard /></RequireAuth>
          } />

          {/* Shared */}
          <Route path="/submissions/:id" element={
            <RequireAuth roles={['business', 'mentor']}><SubmissionReview /></RequireAuth>
          } />
          <Route path="/notifications" element={
            <RequireAuth><Notifications /></RequireAuth>
          } />

          {/* Admin */}
          <Route path="/admin"           element={<RequireAuth roles={['admin']}><AdminDashboard /></RequireAuth>} />
          <Route path="/admin/:section"  element={<RequireAuth roles={['admin']}><AdminDashboard /></RequireAuth>} />

          {/* Dedicated Profile Management */}
          <Route path="/profile" element={
            <RequireAuth><Profile /></RequireAuth>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

function OwnPortfolioRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  return <Navigate to={`/portfolio/${user.id}`} replace />;
}
