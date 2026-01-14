import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { Box } from '@mui/material';
import { auth } from './lib/firebase';
import PageSkeleton from './components/PageSkeleton';

// Lazy-loaded pages
const SignUp = lazy(() => import('./auth/sign-up'));
const SignIn = lazy(() => import('./auth/sign-in'));
const ForgotPassword = lazy(() => import('./auth/forgot-password'));
const OpenHome = lazy(() => import('./open/home'));
const UserHome = lazy(() => import('./user/home'));
const UserProfile = lazy(() => import('./user/profile'));
const AdminHome = lazy(() => import('./admin/home'));
const AdminUserControl = lazy(() => import('./admin/userControl'));
const MentorHome = lazy(() => import('./mentor/home'));
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));
const About = lazy(() => import('./open/About'));

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        {/* Skeleton instead of spinner */}
        <PageSkeleton />
      </Box>
    );
  }

  return (
    <Router>
      <Suspense
        fallback={
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
            <PageSkeleton/>
          </Box>
        }
      >
        <Routes>

          {/* Public */}
          <Route path="/" element={<OpenHome />} />
          <Route path="/about" element={<About/>} />

          {/* Auth */}
          <Route path="/auth/sign-in" element={user ? <RedirectByRole /> : <SignIn />} />
          <Route path="/auth/sign-up" element={user ? <RedirectByRole /> : <SignUp />} />
          <Route path="/auth/forgot-password" element={user ? <RedirectByRole /> : <ForgotPassword />} />

          {/* User */}
          <Route
            path="/user/home" element={
              <ProtectedRoute user={user} requiredRole="isUser">
                <UserHome />
              </ProtectedRoute> }/>

          <Route path="/user/profile" element={ <ProtectedRoute user={user} requiredRole="isUser"> <UserProfile /> </ProtectedRoute> }/>

          {/* Admin */}
          <Route
            path="/admin/home"
            element={
              <ProtectedRoute user={user} requiredRole="isAdmin">
                <AdminHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/user-control"
            element={
              <ProtectedRoute user={user} requiredRole="isAdmin">
                <AdminUserControl />
              </ProtectedRoute>
            }
          />

          {/* Mentor */}
          <Route
            path="/mentor/home"
            element={
              <ProtectedRoute user={user} requiredRole="isMentor">
                <MentorHome />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

// 🔁 Redirect logged-in users
const RedirectByRole = () => <Navigate to="/user/home" />;

export default App;
