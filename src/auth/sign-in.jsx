import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Alert,
  Box,
  Checkbox,
  FormControlLabel,
  AppBar,
  Toolbar,
  Avatar
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  ArrowBack
} from '@mui/icons-material';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import styles from './styles/signIn.module.css';
import logo from '../assets/logo.png';

const SignIn = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const isEmpty = (v) => v === undefined || v === null || v === '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, formData.email, formData.password);
      const user = res.user;
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);

      const defaultRoles = { isUser: true, isAdmin: false, isMentor: false };

      if (!snap.exists()) {
        await setDoc(userRef, { uid: user.uid, email: user.email, ...defaultRoles, createdAt: new Date().toISOString() });
        navigate('/');
        return;
      }

      const data = snap.data();
      await updateDoc(userRef, {
        isUser: data.isUser ?? true,
        isAdmin: data.isAdmin ?? false,
        isMentor: data.isMentor ?? false
      });

      const profileIncomplete = isEmpty(data.fullName) || isEmpty(data.mobile) || isEmpty(data.dob);
      if (profileIncomplete) navigate('/auth/complete-profile');
      else navigate('/');

    } catch (err) {
      console.error(err);
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className={styles.container}>
      {/* AppBar */}
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar className={styles.toolbar}>
          <IconButton edge="start" color="inherit" onClick={() => navigate(-1)}>
            <ArrowBack />
          </IconButton>
          <Box className={styles.logoBox}>
            <Avatar src={logo} alt="AediaX Logo" className={styles.logo} />
            <Typography variant="h6" className={styles.appTitle}>AediaX</Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* SignIn Form */}
      <Container maxWidth="sm" className={styles.formContainer}>
        <Paper elevation={6} className={styles.paper}>
          <Box className={styles.header}>
            <Typography variant="h4" className={styles.title}>Welcome Back</Typography>
            <Typography className={styles.subtitle}>Sign in to continue</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              value={formData.email}
              onChange={handleChange}
              margin="normal"
              required
              InputProps={{ startAdornment: (<InputAdornment position="start"><Email /></InputAdornment>) }}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              margin="normal"
              required
              InputProps={{
                startAdornment: (<InputAdornment position="start"><Lock /></InputAdornment>),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Box className={styles.options}>
              <FormControlLabel
                control={<Checkbox name="rememberMe" checked={formData.rememberMe} onChange={handleChange} />}
                label="Remember Me"
              />
              <Link to="/auth/forgot-password" className={styles.link}>Forgot Password?</Link>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            <Typography className={styles.footerText}>
              Don’t have an account?
              <Link to="/auth/sign-up" className={styles.link}> Sign Up</Link>
            </Typography>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default SignIn;
