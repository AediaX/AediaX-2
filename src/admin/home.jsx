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
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  People as PeopleIcon,
  BarChart as StatsIcon,
  Settings as SettingsIcon,
  ExitToApp as LogoutIcon
} from '@mui/icons-material';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import styles from './styles/adminHome.module.css';

const AdminHome = () => {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [adminData, setAdminData] = useState(null);

  useEffect(() => {
    const fetchAdmin = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, 'users', user.uid));
      if (snap.exists()) {
        setAdminData(snap.data());
      }
    };

    fetchAdmin();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth/sign-in');
  };

  const toggleDrawer = (open) => () => setDrawerOpen(open);

  const menuItems = [
    { text: 'Dashboard', icon: <HomeIcon />, onClick: () => navigate('/admin/home') },
    { text: 'User Control', icon: <PeopleIcon />, onClick: () => navigate('/admin/user-control') },
    { text: 'Statistics', icon: <StatsIcon />, onClick: () => console.log('Stats') },
    { text: 'Settings', icon: <SettingsIcon />, onClick: () => console.log('Settings') }
  ];

  return (
    <Box className={styles.container}>
      {/* AppBar */}
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={toggleDrawer(true)}>
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" className={styles.title}>
            AediaX Admin Panel
          </Typography>

          {adminData && (
            <Avatar src={adminData.profileImage || ''} className={styles.avatar}>
              {!adminData.profileImage && adminData.fullName?.charAt(0)}
            </Avatar>
          )}
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Drawer open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box className={styles.drawer} role="presentation" onClick={toggleDrawer(false)}>
          <Box className={styles.drawerHeader}>
            {adminData && (
              <>
                <Avatar src={adminData.profileImage || ''} className={styles.drawerAvatar}>
                  {!adminData.profileImage && adminData.fullName?.charAt(0)}
                </Avatar>
                <Typography variant="h6">{adminData.fullName}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {adminData.email}
                </Typography>
              </>
            )}
          </Box>

          <Divider />

          <List>
            {menuItems.map(item => (
              <ListItem button key={item.text} onClick={item.onClick}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            ))}

            <Divider />

            <ListItem button onClick={handleLogout}>
              <ListItemIcon><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItem>
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Container className={styles.mainContent}>
        <Toolbar />

        <Box className={styles.welcomeSection}>
          <Typography variant="h4">Admin Dashboard</Typography>
          <Typography color="textSecondary">
            Manage your AediaX platform
          </Typography>
        </Box>

        <Box className={styles.statsGrid}>
          <Card className={styles.statCard}>
            <CardContent>
              <Typography color="textSecondary">Total Users</Typography>
              <Typography variant="h5">—</Typography>
            </CardContent>
          </Card>

          <Card className={styles.statCard}>
            <CardContent>
              <Typography color="textSecondary">Active Today</Typography>
              <Typography variant="h5">—</Typography>
            </CardContent>
          </Card>

          <Card className={styles.statCard}>
            <CardContent>
              <Typography color="textSecondary">New This Week</Typography>
              <Typography variant="h5">—</Typography>
            </CardContent>
          </Card>
        </Box>

        <Card className={styles.actionCard}>
          <CardContent>
            <Typography variant="h6">Quick Actions</Typography>
            <Box className={styles.actionButtons}>
              <Button
                variant="contained"
                startIcon={<PeopleIcon />}
                onClick={() => navigate('/admin/user-control')}
              >
                Manage Users
              </Button>
              <Button
                variant="outlined"
                startIcon={<SettingsIcon />}
              >
                Platform Settings
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default AdminHome;
