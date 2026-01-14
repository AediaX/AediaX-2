import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Avatar,
  IconButton,
  TextField,
  Alert,
  CircularProgress,
  InputAdornment
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person,
  Email,
  Cake,
  Phone,
  CloudUpload
} from '@mui/icons-material';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { uploadImageToGitHub, deleteImageFromGitHub } from '../lib/gitHub';
import styles from './styles/userProfile.module.css';

const UserProfile = () => {
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    dob: '',
    image: null
  });

  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setUserData(data);
          setFormData({
            fullName: data.fullName || '',
            mobile: data.mobile || '',
            dob: data.dob || '',
            image: null
          });
          setImagePreview(data.profileImage || '');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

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
      setError('Image size must be under 5MB');
      return;
    }

    setFormData(prev => ({ ...prev, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not logged in');

      let profileImage = userData.profileImage || '';

      if (formData.image) {
        if (profileImage) {
          await deleteImageFromGitHub(profileImage);
        }
        const fileName = `profile_${user.uid}_${Date.now()}`;
        profileImage = await uploadImageToGitHub(formData.image, fileName);
      }

      await updateDoc(doc(db, 'users', user.uid), {
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.trim(),
        dob: formData.dob,
        profileImage,
        updatedAt: new Date().toISOString()
      });

      await updateProfile(user, {
        displayName: formData.fullName.trim(),
        photoURL: profileImage
      });

      setUserData(prev => ({
        ...prev,
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.trim(),
        dob: formData.dob,
        profileImage
      }));

      setSuccess('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      console.error(err);
      setError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: userData.fullName || '',
      mobile: userData.mobile || '',
      dob: userData.dob || '',
      image: null
    });
    setImagePreview(userData.profileImage || '');
    setEditing(false);
  };

  if (loading) {
    return (
      <Box className={styles.loadingContainer}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className={styles.container}>
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar>
          <IconButton color="inherit" onClick={() => navigate('/user/home')}>
            <BackIcon />
          </IconButton>
          <Typography variant="h6" className={styles.title}>
            My Profile
          </Typography>

          {!editing ? (
            <Button color="inherit" startIcon={<EditIcon />} onClick={() => setEditing(true)}>
              Edit
            </Button>
          ) : (
            <>
              <Button color="inherit" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
                Save
              </Button>
              <Button color="inherit" startIcon={<CancelIcon />} onClick={handleCancel} disabled={saving}>
                Cancel
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Container className={styles.mainContent}>
        <Toolbar />

        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <Card>
          <CardContent>
            <Box className={styles.imageSection}>
              <Avatar src={imagePreview} className={styles.profileAvatar}>
                {!imagePreview && userData?.fullName?.charAt(0)}
              </Avatar>

              {editing && (
                <>
                  <input
                    accept="image/*"
                    type="file"
                    id="profile-image"
                    hidden
                    onChange={handleImageChange}
                  />
                  <label htmlFor="profile-image">
                    <Button startIcon={<CloudUpload />} component="span">
                      Change Photo
                    </Button>
                  </label>
                </>
              )}
            </Box>

            {editing ? (
              <>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  margin="normal"
                  InputProps={{ startAdornment: <InputAdornment position="start"><Person /></InputAdornment> }}
                />

                <TextField
                  fullWidth
                  label="Email"
                  value={userData.email}
                  disabled
                  margin="normal"
                  InputProps={{ startAdornment: <InputAdornment position="start"><Email /></InputAdornment> }}
                />

                <TextField
                  fullWidth
                  label="Mobile Number"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  margin="normal"
                  InputProps={{ startAdornment: <InputAdornment position="start"><Phone /></InputAdornment> }}
                />

                <TextField
                  fullWidth
                  label="Date of Birth"
                  name="dob"
                  type="date"
                  value={formData.dob}
                  onChange={handleChange}
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Cake /></InputAdornment> }}
                />
              </>
            ) : (
              <>
                <Typography variant="h5">{userData.fullName}</Typography>
                <Typography>{userData.email}</Typography>
                <Typography>Mobile: {userData.mobile || 'Not set'}</Typography>
                <Typography>
                  DOB: {userData.dob ? new Date(userData.dob).toLocaleDateString() : 'Not set'}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Member since: {new Date(userData.createdAt).toLocaleDateString()}
                </Typography>
              </>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default UserProfile;
