import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  InputAdornment,
  Alert,
  Box,
  AppBar,
  Toolbar,
  Avatar,
  IconButton
} from '@mui/material';
import { Email, ArrowBack } from '@mui/icons-material';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import styles from './styles/forgotPassword.module.css';
import logo from '../assets/logo.png';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Password reset email sent! Check your inbox.');
      setEmail('');
    } catch (err) {
      console.error('Password reset error:', err);
      setError(err.message || 'Failed to send reset email. Please try again.');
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

      {/* Form */}
      <Container maxWidth="sm" className={styles.formContainer}>
        <Paper elevation={6} className={styles.paper}>
          <Box className={styles.header}>
            <Typography variant="h4" className={styles.title}>Reset Password</Typography>
            <Typography className={styles.subtitle}>Enter your email to receive a reset link</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || !email}
              className={styles.submitButton}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>

            <Box className={styles.backLink}>
              <Link to="/auth/sign-in" className={styles.link}>← Back to Sign In</Link>
            </Box>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
