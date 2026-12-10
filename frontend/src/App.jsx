import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Route-level code splitting for fast initial load
const Landing             = lazy(() => import('./pages/Landing'));
const Auth                = lazy(() => import('./pages/Auth'));
const TrackSelection      = lazy(() => import('./pages/TrackSelection'));
const StudentProfileSetup = lazy(() => import('./pages/StudentProfileSetup'));
const StudentDashboard    = lazy(() => import('./pages/StudentDashboard'));
const BrowseProjects      = lazy(() => import('./pages/BrowseProjects'));
const ProjectDetail       = lazy(() => import('./pages/ProjectDetail'));
const Portfolio           = lazy(() => import('./pages/Portfolio'));
const MentorDashboard     = lazy(() => import('./pages/MentorDashboard'));
const BusinessDashboard   = lazy(() => import('./pages/BusinessDashboard'));
const SubmissionReview    = lazy(() => import('./pages/SubmissionReview'));
const AdminDashboard      = lazy(() => import('./pages/AdminDashboard'));
const Notifications       = lazy(() => import('./pages/Notifications'));
const Messages            = lazy(() => import('./pages/Messages'));
const Conversation        = lazy(() => import('./pages/Conversation'));
const Profile             = lazy(() => import('./pages/Profile'));
const Legal               = lazy(() => import('./pages/Legal'));
import CookieConsent      from './components/CookieConsent';
import ErrorBoundary      from './components/ErrorBoundary';

function PageFallback() {
  return (
    <div className="min-h-screen bg-[#060911] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#10B981] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ── Route Guards ──────────────────────────────────────────────
function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <PageFallback />;
  if (!user) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;

  return children;
}

// Smart dashboard redirect based on role
function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <PageFallback />;
  if (!user) return <Navigate to="/auth" replace />;

  switch (user.role) {
    case 'student':  return <StudentDashboard />;
    case 'mentor':   return <MentorDashboard />;
    case 'business': return <BusinessDashboard />;
    case 'admin':    return <AdminDashboard />;
    default:         return <Navigate to="/auth" replace />;
  }
}

function OwnPortfolioRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  return <Navigate to={`/portfolio/${user.id}`} replace />;
}

// ── App ───────────────────────────────────────────────────────
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Public */}
            <Route path="/"              element={<Landing />} />
            <Route path="/auth"          element={<Auth />} />
            <Route path="/portfolio/:id" element={<Portfolio />} />
            <Route path="/privacy"       element={<Legal type="privacy" />} />
            <Route path="/terms"         element={<Legal type="terms" />} />
            <Route path="/cookies"       element={<Legal type="cookies" />} />
            <Route path="/refund-policy" element={<Legal type="refund" />} />

            {/* Student onboarding */}
            <Route path="/onboarding/track" element={
              <RequireAuth roles={['student']}><TrackSelection /></RequireAuth>
            } />
            <Route path="/onboarding/profile" element={
              <RequireAuth roles={['student']}><StudentProfileSetup /></RequireAuth>
            } />

            {/* Dashboard — smart redirect by role */}
            <Route path="/dashboard" element={
              <RequireAuth><DashboardRedirect /></RequireAuth>
            } />

            {/* Student routes */}
            <Route path="/projects" element={
              <RequireAuth roles={['student']}><BrowseProjects /></RequireAuth>
            } />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/portfolio" element={
              <RequireAuth roles={['student']}><OwnPortfolioRedirect /></RequireAuth>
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
            <Route path="/messages" element={
              <RequireAuth><Messages /></RequireAuth>
            } />
            <Route path="/messages/:id" element={
              <RequireAuth><Conversation /></RequireAuth>
            } />

            {/* Admin */}
            <Route path="/admin"          element={<RequireAuth roles={['admin']}><AdminDashboard /></RequireAuth>} />
            <Route path="/admin/:section" element={<RequireAuth roles={['admin']}><AdminDashboard /></RequireAuth>} />

            {/* Profile Management */}
            <Route path="/profile" element={
              <RequireAuth><Profile /></RequireAuth>
            } />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <CookieConsent />
      </AuthProvider>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
