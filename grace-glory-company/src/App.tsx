import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { SmoothScroll } from './components/scroll/SmoothScroll';
import { CustomCursor } from './components/cursor/CustomCursor';
import { ScrollProgress } from './components/scroll/ScrollProgress';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { ServicesPage } from './pages/ServicesPage';
import { ContactPage } from './pages/ContactPage';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardHome } from './pages/DashboardHome';
import { DashboardEnquiries } from './pages/DashboardEnquiries';
import { DashboardLoans } from './pages/DashboardLoans';
import { DashboardProfile } from './pages/DashboardProfile';
import { ChatList } from './pages/ChatList';
import { ChatConversation } from './pages/ChatConversation';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminOverview } from './pages/AdminOverview';
import { AdminUsers } from './pages/AdminUsers';
import { AdminEnquiries } from './pages/AdminEnquiries';
import { AdminLoans } from './pages/AdminLoans';
import { AdminSettings } from './pages/AdminSettings';
import { AdminChatList } from './pages/AdminChatList';
import { AdminChatConversation } from './pages/AdminChatConversation';
import { useAuth } from './hooks/useAuth';
import { ThemeProvider } from './theme/ThemeProvider';
import { AnimatePresence, motion } from 'motion/react';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode, adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-bg"><div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" /></div>;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && profile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Page Wrapper for transitions
const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <SmoothScroll>
          <div className="relative min-h-screen bg-bg text-text-primary selection:bg-brand selection:text-white">
            <div className="noise-overlay" />
            <ScrollProgress />
            <CustomCursor />
            <Routes>
            {/* Auth pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* Dashboard Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route index element={<DashboardHome />} />
              <Route path="enquiries" element={<DashboardEnquiries />} />
              <Route path="loans" element={<DashboardLoans />} />
              <Route path="chat" element={<ChatList />} />
              <Route path="chat/:id" element={<ChatConversation />} />
              <Route path="profile" element={<DashboardProfile />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<AdminOverview />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="loans" element={<AdminLoans />} />
              <Route path="chat" element={<AdminChatList />} />
              <Route path="chat/:id" element={<AdminChatConversation />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
            
            {/* Owner Route (alias for admin for now) */}
            <Route path="/owner" element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<AdminOverview />} />
            </Route>

            {/* Public pages */}
            <Route path="*" element={
              <>
                <Navbar />
                <main>
                  <PageWrapper>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/services" element={<ServicesPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </PageWrapper>
                </main>
                <Footer />
              </>
            } />
          </Routes>
        </div>
      </SmoothScroll>
    </Router>
    </ThemeProvider>
  );
}

export default App;
