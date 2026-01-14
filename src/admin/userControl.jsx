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
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Block as BlockIcon,
  CheckCircle as ActiveIcon
} from '@mui/icons-material';
import { collection, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import styles from './styles/adminUserControl.module.css';

const AdminUserControl = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    dob: '',
    isUser: false,
    isAdmin: false,
    isMentor: false
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const filtered = users.filter(user =>
      user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  // Fetch all users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersList);
      setFilteredUsers(usersList);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Open Edit Dialog
  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditForm({
      fullName: user.fullName || '',
      email: user.email || '',
      mobile: user.mobile || '',
      dob: user.dob || '',
      isUser: user.isUser || false,
      isAdmin: user.isAdmin || false,
      isMentor: user.isMentor || false
    });
    setEditDialogOpen(true);
  };

  // Save updates
  const handleSave = async () => {
    setActionLoading(true);
    try {
      await updateDoc(doc(db, 'users', selectedUser.id), editForm);
      await fetchUsers();
      setEditDialogOpen(false);
    } catch (err) {
      console.error(err);
      setError('Failed to update user');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete user
  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setActionLoading(true);
    try {
      await deleteDoc(doc(db, 'users', userId));
      await fetchUsers();
    } catch (err) {
      console.error(err);
      setError('Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  };

  // Role Chip
  const getRoleChip = (user) => {
    if (user.isAdmin) return <Chip label="Admin" color="error" size="small" />;
    if (user.isMentor) return <Chip label="Mentor" color="warning" size="small" />;
    if (user.isUser) return <Chip label="User" color="success" size="small" />;
    return <Chip label="None" size="small" />;
  };

  // Status Chip
  const getStatusChip = (user) => {
    return user.emailVerified ? (
      <Chip icon={<ActiveIcon />} label="Verified" color="success" size="small" />
    ) : (
      <Chip icon={<BlockIcon />} label="Unverified" color="default" size="small" />
    );
  };

  if (loading) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

  return (
    <Box className={styles.container}>
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={() => navigate('/admin/home')}>
            <BackIcon />
          </IconButton>
          <Typography variant="h6" className={styles.title}>User Management</Typography>
        </Toolbar>
      </AppBar>

      <Container className={styles.mainContent}>
        <Toolbar />
        {error && <Alert severity="error" style={{ marginBottom: '16px' }}>{error}</Alert>}

        <Card className={styles.searchCard}>
          <CardContent>
            <TextField
              fullWidth
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </CardContent>
        </Card>

        <TableContainer component={Paper} className={styles.tableContainer}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Profile</TableCell>
                <TableCell>Full Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Mobile</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Avatar src={user.profileImage}>{user.fullName?.charAt(0)}</Avatar>
                  </TableCell>
                  <TableCell>{user.fullName}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.mobile || 'N/A'}</TableCell>
                  <TableCell>{getRoleChip(user)}</TableCell>
                  <TableCell>{getStatusChip(user)}</TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleEdit(user)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(user.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Edit User</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Full Name"
              margin="normal"
              value={editForm.fullName}
              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
            />
            <TextField
              fullWidth
              label="Email"
              margin="normal"
              value={editForm.email}
              disabled
            />
            <TextField
              fullWidth
              label="Mobile"
              margin="normal"
              value={editForm.mobile}
              onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
            />
            <TextField
              fullWidth
              label="DOB"
              type="date"
              margin="normal"
              InputLabelProps={{ shrink: true }}
              value={editForm.dob}
              onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Role</InputLabel>
              <Select
                value={
                  editForm.isAdmin ? 'admin' :
                  editForm.isMentor ? 'mentor' :
                  editForm.isUser ? 'user' : 'none'
                }
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({
                    ...editForm,
                    isUser: value === 'user',
                    isAdmin: value === 'admin',
                    isMentor: value === 'mentor'
                  });
                }}
              >
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="mentor">Mentor</MenuItem>
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="none">None</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained" disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default AdminUserControl;
