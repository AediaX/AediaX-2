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
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  Groups as GroupsIcon,
  Assignment as AssignmentIcon,
  Chat as ChatIcon,
  ExitToApp as LogoutIcon
} from '@mui/icons-material';
import { auth, db } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import styles from './styles/mentorHome.module.css';

const Home = () => {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeStudents, setActiveStudents] = useState(0);
  const [pendingReviews, setPendingReviews] = useState(0);
  const [sessionsToday, setSessionsToday] = useState(0);

  useEffect(() => {
    const fetchMentorData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        // Active students assigned to this mentor
        const studentsQuery = query(
          collection(db, 'users'),
          where('mentorId', '==', user.uid),
          where('isUser', '==', true)
        );
        const studentsSnapshot = await getDocs(studentsQuery);
        setActiveStudents(studentsSnapshot.size);

        // Pending reviews (example: assignments collection)
        const assignmentsQuery = query(
          collection(db, 'assignments'),
          where('mentorId', '==', user.uid),
          where('status', '==', 'pending')
        );
        const assignmentsSnapshot = await getDocs(assignmentsQuery);
        setPendingReviews(assignmentsSnapshot.size);

        // Sessions today (example: sessions collection)
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
        const sessionsQuery = query(
          collection(db, 'sessions'),
          where('mentorId', '==', user.uid),
          where('date', '==', todayStr)
        );
        const sessionsSnapshot = await getDocs(sessionsQuery);
        setSessionsToday(sessionsSnapshot.size);
      } catch (err) {
        console.error('Error fetching mentor data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMentorData();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) return;
    setDrawerOpen(open);
  };

  const menuItems = [
    { text: 'Dashboard', icon: <HomeIcon />, onClick: () => navigate('/mentor/home') },
    { text: 'My Students', icon: <GroupsIcon />, onClick: () => navigate('/mentor/students') },
    { text: 'Assignments', icon: <AssignmentIcon />, onClick: () => navigate('/mentor/assignments') },
    { text: 'Messages', icon: <ChatIcon />, onClick: () => navigate('/mentor/messages') },
  ];

  if (loading) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

  return (
    <Box className={styles.container}>
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={toggleDrawer(true)} className={styles.menuButton}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" className={styles.title}>AediaX Mentor Portal</Typography>
          <Avatar className={styles.avatar}>M</Avatar>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box className={styles.drawer} role="presentation" onClick={toggleDrawer(false)} onKeyDown={toggleDrawer(false)}>
          <Box className={styles.drawerHeader}>
            <Typography variant="h6">Mentor Menu</Typography>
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

      <Container className={styles.mainContent}>
        <Toolbar />

        <Box className={styles.welcomeSection}>
          <Typography variant="h4" className={styles.welcomeTitle}>Mentor Dashboard</Typography>
          <Typography variant="body1" color="textSecondary">Guide and inspire your students</Typography>
        </Box>

        <Box className={styles.statsGrid}>
          <Card className={styles.statCard}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Active Students</Typography>
              <Typography variant="h5">{activeStudents}</Typography>
            </CardContent>
          </Card>

          <Card className={styles.statCard}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Pending Reviews</Typography>
              <Typography variant="h5">{pendingReviews}</Typography>
            </CardContent>
          </Card>

          <Card className={styles.statCard}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Sessions Today</Typography>
              <Typography variant="h5">{sessionsToday}</Typography>
            </CardContent>
          </Card>
        </Box>

        <Box className={styles.quickActions}>
          <Card className={styles.actionCard}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quick Actions</Typography>
              <Box className={styles.actionButtons}>
                <Button variant="contained" startIcon={<GroupsIcon />} onClick={() => navigate('/mentor/students')} className={styles.actionButton}>
                  View Students
                </Button>
                <Button variant="outlined" startIcon={<ChatIcon />} onClick={() => navigate('/mentor/messages')} className={styles.actionButton}>
                  Check Messages
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
