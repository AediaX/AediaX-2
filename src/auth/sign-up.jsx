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
  AppBar,
  Toolbar,
  Avatar
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  DateRange,
  Phone,
  CloudUpload,
  ArrowBack
} from '@mui/icons-material';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { uploadImageToGitHub } from '../lib/gitHub';
import styles from './styles/signUp.module.css';
import logo from '../assets/logo.png';

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    dob: '',
    image: null
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }
    setFormData(prev => ({ ...prev, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) { setError('Full name is required'); return false; }
    if (!formData.email.trim()) { setError('Email is required'); return false; }
    if (!/\S+@\S+\.\S+/.test(formData.email)) { setError('Invalid email format'); return false; }
    if (!/^[6-9]\d{9}$/.test(formData.mobile)) { setError('Enter a valid 10-digit mobile number'); return false; }
    if (formData.password.length < 6) { setError('Password must be at least 6 characters'); return false; }
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return false; }
    if (!formData.dob) { setError('Date of birth is required'); return false; }
    if (new Date(formData.dob) >= new Date()) { setError('Date of birth must be in the past'); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!validateForm()) return;
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      let profileImage = '';
      if (formData.image) {
        const fileName = `profile_${user.uid}_${Date.now()}`;
        profileImage = await uploadImageToGitHub(formData.image, fileName);
      }

      const userData = {
        uid: user.uid,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile,
        dob: formData.dob,
        profileImage,
        isUser: true,
        isAdmin: false,
        isMentor: false,
        createdAt: new Date().toISOString(),
        emailVerified: false
      };

      await setDoc(doc(db, 'users', user.uid), userData);
      await sendEmailVerification(user);

      setSuccess('Account created successfully! Please verify your email.');
      setTimeout(() => navigate('/auth/sign-in'), 3000);

    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to create account');
    } finally { setLoading(false); }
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
            <Typography variant="h4" className={styles.title}>Create Your Account</Typography>
            <Typography className={styles.subtitle}>Join AediaX today</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <form onSubmit={handleSubmit}>
            {/* Image Upload */}
            <Box className={styles.imageUploadContainer}>
              <input accept="image/*" className={styles.imageInput} id="profile-image" type="file" onChange={handleImageChange} />
              <label htmlFor="profile-image">
                <Button variant="outlined" component="span" startIcon={<CloudUpload />}>
                  Upload Profile Picture
                </Button>
              </label>
              {imagePreview && <img src={imagePreview} className={styles.previewImage} alt="Preview" />}
            </Box>

            {/* Inputs */}
            <TextField fullWidth label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} margin="normal"
              InputProps={{ startAdornment: (<InputAdornment position="start"><Person /></InputAdornment>) }} />

            <TextField fullWidth label="Email" name="email" value={formData.email} onChange={handleChange} margin="normal"
              InputProps={{ startAdornment: (<InputAdornment position="start"><Email /></InputAdornment>) }} />

            <TextField fullWidth label="Mobile Number" name="mobile" value={formData.mobile} onChange={handleChange} margin="normal"
              InputProps={{ startAdornment: (<InputAdornment position="start"><Phone /></InputAdornment>) }} />

            <TextField fullWidth type="date" label="Date of Birth" name="dob" value={formData.dob} onChange={handleChange} margin="normal"
              InputLabelProps={{ shrink: true }}
              InputProps={{ startAdornment: (<InputAdornment position="start"><DateRange /></InputAdornment>) }} />

            <TextField fullWidth label="Password" name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange} margin="normal"
              InputProps={{
                startAdornment: (<InputAdornment position="start"><Lock /></InputAdornment>),
                endAdornment: (<IconButton onClick={() => setShowPassword(!showPassword)}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton>)
              }} />

            <TextField fullWidth label="Confirm Password" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} value={formData.confirmPassword} onChange={handleChange} margin="normal"
              InputProps={{
                startAdornment: (<InputAdornment position="start"><Lock /></InputAdornment>),
                endAdornment: (<IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <VisibilityOff /> : <Visibility />}</IconButton>)
              }} />

            <Button type="submit" fullWidth variant="contained" className={styles.submitButton} disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>

            <Typography align="center" sx={{ mt: 2 }}>
              Already have an account? <Link to="/auth/sign-in" className={styles.link}>Sign In</Link>
            </Typography>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default SignUp;
