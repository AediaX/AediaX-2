import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Menu,
  MenuItem,
  BottomNavigation,
  BottomNavigationAction
} from '@mui/material';
import {
  Login as LoginIcon,
  PersonAdd as SignUpIcon,
  Info as InfoIcon,
  School as SchoolIcon,
  Home as HomeIcon,
  AccountCircle as AccountIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import { auth } from '../lib/firebase';
import styles from './styles/openHome.module.css';
import logo from '../assets/logo.png';

const OpenHome = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileNav, setMobileNav] = useState('home');

  useEffect(() => {
    setCurrentUser(auth.currentUser);
  }, []);

  const handleAccountMenu = (event) => setAnchorEl(event.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);
  const handleLogout = async () => {
    await auth.signOut();
    setCurrentUser(null);
    handleCloseMenu();
    navigate('/');
  };

  return (
    <Box className={styles.container}>
      {/* Desktop AppBar */}
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar className={styles.toolbar}>
          <Box className={styles.logoBox}>
            <img src={logo} alt="AediaX" className={styles.logo} />
            <Typography variant="h6" className={styles.title}>
              AediaX
            </Typography>
          </Box>
          <Box className={styles.navButtons}>
            <Button color="inherit" startIcon={<InfoIcon />} className={styles.navButton} onClick={() => navigate('/about')}>
              About
            </Button>

            {currentUser ? (
              <>
                <IconButton color="inherit" onClick={handleAccountMenu}>
                  <AccountIcon />
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleCloseMenu}
                >
                  <MenuItem onClick={() => { handleCloseMenu(); navigate('/user/profile'); }}>My Profile</MenuItem>
                  <MenuItem onClick={() => { handleCloseMenu(); navigate(currentUser?.isAdmin ? '/admin/home' : currentUser?.isMentor ? '/mentor/home' : '/user/home'); }}>Dashboard</MenuItem>
                  <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button color="inherit" startIcon={<LoginIcon />} onClick={() => navigate('/auth/sign-in')} className={styles.navButton}>Sign In</Button>
                <Button color="inherit" startIcon={<SignUpIcon />} onClick={() => navigate('/auth/sign-up')} className={styles.navButton}>Sign Up</Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box className={styles.heroSection}>
        <Container >
          <Typography variant="h2" className={styles.heroTitle}>
            Welcome to <span className={styles.highlight}>AediaX</span>
          </Typography>
          <Typography variant="h5" className={styles.heroSubtitle}>
            Empowering learners, educators, and innovators worldwide
          </Typography>
          <Box className={styles.heroButtons}>
            {currentUser ? (
              <Button
                variant="contained"
                size="large"
                onClick={() =>
                  navigate(currentUser?.isAdmin ? '/admin/home' : currentUser?.isMentor ? '/mentor/home' : '/user/home')
                }
                className={styles.primaryButton}
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<LoginIcon />}
                  onClick={() => navigate('/auth/sign-in')}
                  className={styles.primaryButton}
                >
                  Sign In
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<SignUpIcon />}
                  onClick={() => navigate('/auth/sign-up')}
                  className={styles.secondaryButton}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Container className={styles.featuresSection}>
        <Typography variant="h4" className={styles.sectionTitle}>
          Why Choose AediaX?
        </Typography>
        <Box className={styles.featuresWrapper}>
          {['Users', 'Mentors', 'Admins'].map((role, i) => (
            <Card className={styles.featureCard} key={i}>
              <CardContent>
                <SchoolIcon className={styles.featureIcon} />
                <Typography variant="h6" gutterBottom>
                  For {role}
                </Typography>
                <Typography>
                  {role === 'Users' && 'Access interactive courses, track your progress, and achieve your learning goals.'}
                  {role === 'Mentors' && 'Guide students, create content, and share your expertise with the community.'}
                  {role === 'Admins' && 'Manage the platform, oversee content, and ensure quality learning experiences.'}
                </Typography>
              </CardContent>
              <CardActions>
                <Button size="small" onClick={() => navigate('/auth/sign-up')}>Get Started</Button>
              </CardActions>
            </Card>
          ))}
        </Box>
      </Container>

      {/* Footer */}
      <Box className={styles.footer}>
        <Container>
          <Typography variant="body2" align="center">
            © {new Date().getFullYear()} AediaX. All rights reserved.
          </Typography>
        </Container>
      </Box>

      {/* Mobile Bottom Navigation */}
      <Box className={styles.mobileNav}>
        <BottomNavigation
          value={mobileNav}
          onChange={(event, newValue) => {
            setMobileNav(newValue);
            if(newValue==='home') navigate('/');
            if(newValue==='about') navigate('/about');
            if(newValue==='dashboard' && currentUser) navigate(currentUser?.isAdmin ? '/admin/home' : currentUser?.isMentor ? '/mentor/home' : '/user/home');
          }}
          showLabels
        >
          <BottomNavigationAction label="Home" value="home" icon={<HomeIcon />} />
          <BottomNavigationAction label="About" value="about" icon={<InfoIcon />} />
          {currentUser && <BottomNavigationAction label="Dashboard" value="dashboard" icon={<DashboardIcon />} />}
        </BottomNavigation>
      </Box>
    </Box>
  );
};

export default OpenHome;
