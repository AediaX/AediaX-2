import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tabs,
  Tab,
  Button,
  useTheme,
  useMediaQuery,
  SwipeableDrawer
} from '@mui/material';

import {
  Menu as MenuIcon,
  Home,
  Person,
  Dashboard,
  Info,
  ExitToApp
} from '@mui/icons-material';

import { auth, db } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import styles from './styles/layout.module.css';


const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [tabValue, setTabValue] = useState(location.pathname);

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, 'users', user.uid));
      if (snap.exists()) setUserData(snap.data());
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth/sign-in');
  };

  const drawerItems = [
    { text: 'Home', icon: <Home />, path: '/user/home' },
    { text: 'Profile', icon: <Person />, path: '/user/profile' },
    { text: 'Dashboard', icon: <Dashboard />, path: '/user/dashboard' },
    { text: 'About', icon: <Info />, path: '/about' },
  ];

  const DrawerComponent = isMobile ? SwipeableDrawer : Drawer;

  return (
    <Box className={styles.container}>
      {/* ================= AppBar ================= */}
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar>
          <IconButton onClick={() => setDrawerOpen(true)} color="inherit">
            {userData ? (
              <Avatar src={userData.profileImage}>
                {userData.fullName?.charAt(0)}
              </Avatar>
            ) : (
              <MenuIcon />
            )}
          </IconButton>

         

          {!isMobile && (
            <Tabs
              value={tabValue}
              onChange={(e, v) => {
                setTabValue(v);
                navigate(v);
              }}
              textColor="inherit"
              indicatorColor="secondary"
              sx={{ ml: 4 }}
            >
              {drawerItems.map(item => (
                <Tab key={item.text} label={item.text} value={item.path} />
              ))}
            </Tabs>
          )}

          {!isMobile && (
            <Button color="inherit" sx={{ ml: 'auto' }} onClick={handleLogout}>
              Logout
            </Button>
          )}
        </Toolbar>
      </AppBar>

      {/* ================= Drawer ================= */}
      <DrawerComponent
        anchor="left"
        open={drawerOpen}
        onOpen={() => setDrawerOpen(true)}
        onClose={() => setDrawerOpen(false)}
        disableBackdropTransition={false}
        disableDiscovery={false}
        transitionDuration={400}
        PaperProps={{
          className: styles.drawerPaper,
        }}
        BackdropProps={{
          className: styles.drawerBackdrop,
        }}
      >
        {/* iOS-style drag handle */}
        <Box className={styles.dragHandle} />

        <Box className={styles.drawerHeader}>
          {userData && (
            <>
              <Avatar src={userData.profileImage} className={styles.drawerAvatar}>
                {userData.fullName?.charAt(0)}
              </Avatar>
              <Typography className={styles.drawerName}>
                {userData.fullName}
              </Typography>
              <Typography variant="body2">{userData.email}</Typography>
            </>
          )}
        </Box>

        <Divider />

        <List>
          {drawerItems.map(item => (
            <ListItem
              button
              key={item.text}
              onClick={() => {
                navigate(item.path);
                setDrawerOpen(false);
              }}
              className={styles.drawerItem}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItem>
          ))}

          <Divider />

          <ListItem button onClick={handleLogout} className={styles.drawerItem}>
            <ListItemIcon>
              <ExitToApp />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        </List>
      </DrawerComponent>

      {/* ================= Main Content ================= */}
      <Box className={styles.mainContent}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
