import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { sendEmailVerification } from 'firebase/auth';
import { db } from '../lib/firebase';
import PageSkeleton from "./PageSkeleton";


const ProtectedRoute = ({ user, requiredRole, children }) => {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [verifyDialog, setVerifyDialog] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          const data = snap.data();
          setUserData(data);

          if (!user.emailVerified) {
            setVerifyDialog(true);
          } else if (!data.emailVerified) {
            await updateDoc(ref, { emailVerified: true });
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, [user]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <PageSkeleton />
      </Box>
    );
  }

  if (!user) return <Navigate to="/auth/sign-in" />;

  if (verifyDialog) {
    return (
      <Dialog open>
        <DialogTitle>Email Verification Required</DialogTitle>
        <DialogContent>
          Please verify your email before accessing the application.
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => sendEmailVerification(user)}>
            Resend Verification Email
          </Button>
          <Button onClick={() => window.location.reload()}>I’ve Verified</Button>
        </DialogActions>
      </Dialog>
    );
  }

  if (!userData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <PageSkeleton/>
      </Box>
    );
  }

  if (!userData[requiredRole]) return <RoleBasedRedirect userData={userData} />;

  return children;
};

const RoleBasedRedirect = ({ userData }) => {
  if (userData.isAdmin) return <Navigate to="/admin/home" />;
  if (userData.isMentor) return <Navigate to="/mentor/home" />;
  if (userData.isUser) return <Navigate to="/user/home" />;
  return <Navigate to="/" />;
};

export default ProtectedRoute;
