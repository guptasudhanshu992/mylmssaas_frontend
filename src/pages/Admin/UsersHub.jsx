/**
 * Users Hub - Unified user management interface
 * Combines: User Management, Instructors, Roles & Permissions
 */

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Grid,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  Switch,
  FormControlLabel,
  Tooltip,
  CircularProgress,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockIcon from '@mui/icons-material/Lock';
import SchoolIcon from '@mui/icons-material/School';
import StarIcon from '@mui/icons-material/Star';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EmailIcon from '@mui/icons-material/Email';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

const UsersHub = ({ section = 'all-users' }) => {
  const { showSuccess, showError } = useSnackbar();
  
  // Map section prop to activeTab index
  const getSectionIndex = (sectionId) => {
    switch (sectionId) {
      case 'all-users': return 0;
      case 'instructors': return 1;
      case 'permissions': return 2;
      default: return 0;
    }
  };
  
  const [activeTab, setActiveTab] = useState(getSectionIndex(section));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Users state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userAnchorEl, setUserAnchorEl] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  // User dialogs
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [deleteUserOpen, setDeleteUserOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);

  // User form data
  const [userFormData, setUserFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'student',
    is_active: true,
  });

  // Instructors state
  const [instructors, setInstructors] = useState([]);
  const [instructorSearch, setInstructorSearch] = useState('');
  const [instructorStatusFilter, setInstructorStatusFilter] = useState('all');
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [instructorActionOpen, setInstructorActionOpen] = useState(false);
  const [instructorAction, setInstructorAction] = useState('');
  const [actionReason, setActionReason] = useState('');

  // Permissions state
  const [permissions, setPermissions] = useState([]);
  const [userPermissions, setUserPermissions] = useState([]);
  const [createPermissionOpen, setCreatePermissionOpen] = useState(false);
  const [editPermissionOpen, setEditPermissionOpen] = useState(false);
  const [deletePermissionOpen, setDeletePermissionOpen] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [permissionFormData, setPermissionFormData] = useState({
    name: '',
    code: '',
    description: '',
    resource: '',
    action: '',
    is_active: true,
  });

  // User stats from API (accurate counts)
  const [userStats, setUserStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    students: 0,
    instructors: 0,
    admins: 0,
  });

  // Update activeTab when section prop changes
  useEffect(() => {
    setActiveTab(getSectionIndex(section));
  }, [section]);

  // Fetch data based on active tab
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Fetch user stats separately (for accurate counts)
  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const response = await apiClient.get('/admin/users/stats');
        setUserStats(response.data || response || {
          total: 0,
          active: 0,
          inactive: 0,
          students: 0,
          instructors: 0,
          admins: 0,
        });
      } catch (err) {
        console.error('Error fetching user stats:', err);
      }
    };
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const response = await apiClient.get('/admin/users/stats');
      setUserStats(response.data || response || {
        total: 0,
        active: 0,
        inactive: 0,
        students: 0,
        instructors: 0,
        admins: 0,
      });
    } catch (err) {
      console.error('Error fetching user stats:', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 0) {
        const [usersResponse] = await Promise.all([
          apiClient.get('/admin/users'),
          fetchUserStats(), // Refresh stats when fetching users
        ]);
        setUsers(Array.isArray(usersResponse) ? usersResponse : usersResponse.data || []);
      } else if (activeTab === 1) {
        const response = await apiClient.get('/admin/instructors');
        setInstructors(Array.isArray(response) ? response : response.data?.instructors || response.instructors || []);
      } else if (activeTab === 2) {
        const response = await apiClient.get('/admin/permissions');
        setPermissions(Array.isArray(response) ? response : response.data || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // ============ Users Tab Functions ============
  const handleCreateUser = async () => {
    try {
      await apiClient.post('/admin/users', userFormData);
      showSuccess('User created successfully!');
      setCreateUserOpen(false);
      resetUserForm();
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to create user');
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    try {
      const { password, ...updateData } = userFormData;
      await apiClient.put(`/admin/users/${selectedUser.id}`, updateData);
      showSuccess('User updated successfully!');
      setEditUserOpen(false);
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to update user');
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      await apiClient.delete(`/admin/users/${selectedUser.id}`);
      showSuccess('User deleted successfully!');
      setDeleteUserOpen(false);
      setSelectedUser(null);
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to delete user');
    }
  };

  const handleToggleUserStatus = async (user) => {
    try {
      await apiClient.put(`/admin/users/${user.id}`, {
        is_active: !user.is_active,
      });
      showSuccess(`User ${!user.is_active ? 'activated' : 'deactivated'} successfully!`);
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to update user status');
    }
  };

  const resetUserForm = () => {
    setUserFormData({
      full_name: '',
      email: '',
      password: '',
      role: 'student',
      is_active: true,
    });
  };

  const openEditUser = (user) => {
    setSelectedUser(user);
    setUserFormData({
      full_name: user.full_name || '',
      email: user.email,
      password: '',
      role: user.role,
      is_active: user.is_active,
    });
    setEditUserOpen(true);
  };

  // ============ Instructors Tab Functions ============
  const handleInstructorAction = async () => {
    if (!selectedInstructor || !instructorAction) return;
    try {
      await apiClient.put(`/admin/instructors/${selectedInstructor.id}/status`, {
        status: instructorAction,
        reason: actionReason,
      });
      showSuccess(`Instructor ${instructorAction} successfully!`);
      setInstructorActionOpen(false);
      setSelectedInstructor(null);
      setInstructorAction('');
      setActionReason('');
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to update instructor status');
    }
  };

  const openInstructorAction = (instructor, action) => {
    setSelectedInstructor(instructor);
    setInstructorAction(action);
    setInstructorActionOpen(true);
  };

  // ============ Permissions Tab Functions ============
  const handleCreatePermission = async () => {
    try {
      await apiClient.post('/admin/permissions', permissionFormData);
      showSuccess('Permission created successfully!');
      setCreatePermissionOpen(false);
      resetPermissionForm();
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to create permission');
    }
  };

  const handleUpdatePermission = async () => {
    if (!selectedPermission) return;
    try {
      await apiClient.put(`/admin/permissions/${selectedPermission.id}`, permissionFormData);
      showSuccess('Permission updated successfully!');
      setEditPermissionOpen(false);
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to update permission');
    }
  };

  const handleDeletePermission = async () => {
    if (!selectedPermission) return;
    try {
      await apiClient.delete(`/admin/permissions/${selectedPermission.id}`);
      showSuccess('Permission deleted successfully!');
      setDeletePermissionOpen(false);
      setSelectedPermission(null);
      fetchData();
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to delete permission');
    }
  };

  const resetPermissionForm = () => {
    setPermissionFormData({
      name: '',
      code: '',
      description: '',
      resource: '',
      action: '',
      is_active: true,
    });
  };

  const openEditPermission = (permission) => {
    setSelectedPermission(permission);
    setPermissionFormData({
      name: permission.name,
      code: permission.code,
      description: permission.description || '',
      resource: permission.resource || '',
      action: permission.action || '',
      is_active: permission.is_active,
    });
    setEditPermissionOpen(true);
  };

  // Filter functions
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.full_name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'all' || user.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredInstructors = instructors.filter((instructor) => {
    const matchesSearch =
      instructor.user?.full_name?.toLowerCase().includes(instructorSearch.toLowerCase()) ||
      instructor.user?.email?.toLowerCase().includes(instructorSearch.toLowerCase()) ||
      instructor.display_name?.toLowerCase().includes(instructorSearch.toLowerCase());
    const matchesStatus =
      instructorStatusFilter === 'all' || instructor.status === instructorStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Instructor stats (calculated locally since it's not paginated heavily)
  const instructorStats = {
    total: instructors.length,
    pending: instructors.filter((i) => i.status === 'pending').length,
    approved: instructors.filter((i) => i.status === 'approved').length,
    rejected: instructors.filter((i) => i.status === 'rejected').length,
    suspended: instructors.filter((i) => i.status === 'suspended').length,
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          {activeTab === 0 ? 'Users' : activeTab === 1 ? 'Instructors' : 'Permissions'}
        </Typography>
        <Button startIcon={<RefreshIcon />} variant="outlined" onClick={fetchData} disabled={loading}>
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* All Users Section */}
          {activeTab === 0 && (
            <Box sx={{ pt: 3 }}>
            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={4} md={2}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {userStats.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Users
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700} color="success.main">
                      {userStats.active}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700}>
                      {userStats.students}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Students
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700} color="warning.main">
                      {userStats.instructors}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Instructors
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700} color="error.main">
                      {userStats.admins}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Admins
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Filters & Actions */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 250 }}
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Role</InputLabel>
                <Select
                  value={userRoleFilter}
                  label="Role"
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                >
                  <MenuItem value="all">All Roles</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="instructor">Instructor</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ flexGrow: 1 }} />
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  resetUserForm();
                  setCreateUserOpen(true);
                }}
              >
                Create User
              </Button>
            </Box>

            {/* Users Table */}
            <Card>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Joined</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 36, height: 36 }}>
                              {user.full_name?.[0] || user.email[0]}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {user.full_name || 'N/A'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={user.role}
                            size="small"
                            color={
                              user.role === 'admin'
                                ? 'error'
                                : user.role === 'instructor'
                                ? 'warning'
                                : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.is_active ? 'Active' : 'Inactive'}
                            size="small"
                            color={user.is_active ? 'success' : 'default'}
                            icon={user.is_active ? <CheckCircleIcon /> : <BlockIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          {user.created_at
                            ? new Date(user.created_at).toLocaleDateString()
                            : 'N/A'}
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              setUserAnchorEl(e.currentTarget);
                              setSelectedUser(user);
                            }}
                          >
                            <MoreVertIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredUsers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No users found</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>

            {/* User Actions Menu */}
            <Menu
              anchorEl={userAnchorEl}
              open={Boolean(userAnchorEl)}
              onClose={() => {
                setUserAnchorEl(null);
                setSelectedUser(null);
              }}
              PaperProps={{
                elevation: 3,
                sx: {
                  minWidth: 200,
                  borderRadius: 2,
                  mt: 1,
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <MenuItem
                onClick={() => {
                  openEditUser(selectedUser);
                  setUserAnchorEl(null);
                }}
              >
                <ListItemIcon>
                  <EditIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Edit User</ListItemText>
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setPermissionsDialogOpen(true);
                  setUserAnchorEl(null);
                }}
              >
                <ListItemIcon>
                  <AdminPanelSettingsIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Manage Permissions</ListItemText>
              </MenuItem>
              <Divider />
              <MenuItem
                onClick={() => {
                  if (selectedUser) handleToggleUserStatus(selectedUser);
                  setUserAnchorEl(null);
                }}
              >
                <ListItemIcon>
                  {selectedUser?.is_active ? (
                    <BlockIcon fontSize="small" color="warning" />
                  ) : (
                    <CheckCircleIcon fontSize="small" color="success" />
                  )}
                </ListItemIcon>
                <ListItemText>
                  {selectedUser?.is_active ? 'Deactivate User' : 'Activate User'}
                </ListItemText>
              </MenuItem>
              <MenuItem
                onClick={() => {
                  // TODO: Implement send email functionality
                  setUserAnchorEl(null);
                }}
              >
                <ListItemIcon>
                  <EmailIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Send Email</ListItemText>
              </MenuItem>
              <Divider />
              <MenuItem
                onClick={() => {
                  setDeleteUserOpen(true);
                  setUserAnchorEl(null);
                }}
                sx={{ color: 'error.main' }}
              >
                <ListItemIcon>
                  <DeleteIcon fontSize="small" color="error" />
                </ListItemIcon>
                <ListItemText>Delete User</ListItemText>
              </MenuItem>
            </Menu>
            </Box>
          )}

          {/* Instructors Section */}
          {activeTab === 1 && (
            <Box sx={{ pt: 3 }}>
            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={3}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {instructorStats.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card sx={{ bgcolor: 'warning.light' }}>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700}>
                      {instructorStats.pending}
                    </Typography>
                    <Typography variant="body2">Pending</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card sx={{ bgcolor: 'success.light' }}>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700}>
                      {instructorStats.approved}
                    </Typography>
                    <Typography variant="body2">Approved</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card sx={{ bgcolor: 'error.light' }}>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h4" fontWeight={700}>
                      {instructorStats.suspended}
                    </Typography>
                    <Typography variant="body2">Suspended</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Filters */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search instructors..."
                value={instructorSearch}
                onChange={(e) => setInstructorSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 250 }}
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={instructorStatusFilter}
                  label="Status"
                  onChange={(e) => setInstructorStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Instructors Table */}
            <Card>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Instructor</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Courses</TableCell>
                      <TableCell>Students</TableCell>
                      <TableCell>Rating</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredInstructors.map((instructor) => (
                      <TableRow key={instructor.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar src={instructor.profile_picture} sx={{ width: 40, height: 40 }}>
                              {instructor.display_name?.[0] || instructor.user?.full_name?.[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={500}>
                                {instructor.display_name || instructor.user?.full_name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {instructor.user?.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={instructor.status}
                            size="small"
                            color={
                              instructor.status === 'approved'
                                ? 'success'
                                : instructor.status === 'pending'
                                ? 'warning'
                                : instructor.status === 'suspended'
                                ? 'error'
                                : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <SchoolIcon fontSize="small" color="action" />
                            {instructor.total_courses || 0}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PeopleIcon fontSize="small" color="action" />
                            {instructor.total_students || 0}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />
                            {instructor.average_rating?.toFixed(1) || 'N/A'}
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          {instructor.status === 'pending' && (
                            <>
                              <Button
                                size="small"
                                color="success"
                                onClick={() => openInstructorAction(instructor, 'approved')}
                              >
                                Approve
                              </Button>
                              <Button
                                size="small"
                                color="error"
                                onClick={() => openInstructorAction(instructor, 'rejected')}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {instructor.status === 'approved' && (
                            <Button
                              size="small"
                              color="warning"
                              onClick={() => openInstructorAction(instructor, 'suspended')}
                            >
                              Suspend
                            </Button>
                          )}
                          {instructor.status === 'suspended' && (
                            <Button
                              size="small"
                              color="success"
                              onClick={() => openInstructorAction(instructor, 'approved')}
                            >
                              Reactivate
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredInstructors.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No instructors found</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
            </Box>
          )}

          {/* Permissions Section */}
          {activeTab === 2 && (
            <Box sx={{ pt: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  resetPermissionForm();
                  setCreatePermissionOpen(true);
                }}
              >
                Create Permission
              </Button>
            </Box>

            <Card>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Code</TableCell>
                      <TableCell>Resource</TableCell>
                      <TableCell>Action</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {permissions.map((permission) => (
                      <TableRow key={permission.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {permission.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {permission.description}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={permission.code} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>{permission.resource || '-'}</TableCell>
                        <TableCell>{permission.action || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            label={permission.is_active ? 'Active' : 'Inactive'}
                            size="small"
                            color={permission.is_active ? 'success' : 'default'}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => openEditPermission(permission)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => {
                                setSelectedPermission(permission);
                                setDeletePermissionOpen(true);
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                    {permissions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No permissions found</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
            </Box>
          )}
        </>
      )}

      {/* Create User Dialog */}
      <Dialog open={createUserOpen} onClose={() => setCreateUserOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create User</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Full Name"
              value={userFormData.full_name}
              onChange={(e) => setUserFormData({ ...userFormData, full_name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={userFormData.email}
              onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Password"
              type="password"
              value={userFormData.password}
              onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
              fullWidth
              required
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={userFormData.role}
                label="Role"
                onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="instructor">Instructor</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={userFormData.is_active}
                  onChange={(e) => setUserFormData({ ...userFormData, is_active: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateUserOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateUser}>
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editUserOpen} onClose={() => setEditUserOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Full Name"
              value={userFormData.full_name}
              onChange={(e) => setUserFormData({ ...userFormData, full_name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={userFormData.email}
              onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={userFormData.role}
                label="Role"
                onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="instructor">Instructor</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={userFormData.is_active}
                  onChange={(e) => setUserFormData({ ...userFormData, is_active: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditUserOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateUser}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={deleteUserOpen} onClose={() => setDeleteUserOpen(false)}>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user{' '}
            <strong>{selectedUser?.full_name || selectedUser?.email}</strong>? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteUserOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteUser}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Instructor Action Dialog */}
      <Dialog open={instructorActionOpen} onClose={() => setInstructorActionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {instructorAction === 'approved' && 'Approve Instructor'}
          {instructorAction === 'rejected' && 'Reject Instructor'}
          {instructorAction === 'suspended' && 'Suspend Instructor'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography gutterBottom>
              {instructorAction === 'approved' && 'Are you sure you want to approve this instructor?'}
              {instructorAction === 'rejected' && 'Please provide a reason for rejection:'}
              {instructorAction === 'suspended' && 'Please provide a reason for suspension:'}
            </Typography>
            {(instructorAction === 'rejected' || instructorAction === 'suspended') && (
              <TextField
                label="Reason"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                fullWidth
                multiline
                rows={3}
                sx={{ mt: 2 }}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInstructorActionOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color={instructorAction === 'approved' ? 'success' : 'error'}
            onClick={handleInstructorAction}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Permission Dialog */}
      <Dialog open={createPermissionOpen} onClose={() => setCreatePermissionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Permission</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Name"
              value={permissionFormData.name}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Code"
              value={permissionFormData.code}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, code: e.target.value })}
              fullWidth
              required
              helperText="Unique identifier (e.g., users:read)"
            />
            <TextField
              label="Description"
              value={permissionFormData.description}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Resource"
              value={permissionFormData.resource}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, resource: e.target.value })}
              fullWidth
              helperText="e.g., users, courses, orders"
            />
            <TextField
              label="Action"
              value={permissionFormData.action}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, action: e.target.value })}
              fullWidth
              helperText="e.g., read, write, delete"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={permissionFormData.is_active}
                  onChange={(e) =>
                    setPermissionFormData({ ...permissionFormData, is_active: e.target.checked })
                  }
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreatePermissionOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreatePermission}>
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Permission Dialog */}
      <Dialog open={editPermissionOpen} onClose={() => setEditPermissionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Permission</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Name"
              value={permissionFormData.name}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Code"
              value={permissionFormData.code}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, code: e.target.value })}
              fullWidth
            />
            <TextField
              label="Description"
              value={permissionFormData.description}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Resource"
              value={permissionFormData.resource}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, resource: e.target.value })}
              fullWidth
            />
            <TextField
              label="Action"
              value={permissionFormData.action}
              onChange={(e) => setPermissionFormData({ ...permissionFormData, action: e.target.value })}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={permissionFormData.is_active}
                  onChange={(e) =>
                    setPermissionFormData({ ...permissionFormData, is_active: e.target.checked })
                  }
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditPermissionOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdatePermission}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Permission Dialog */}
      <Dialog open={deletePermissionOpen} onClose={() => setDeletePermissionOpen(false)}>
        <DialogTitle>Delete Permission</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete permission <strong>{selectedPermission?.name}</strong>? This
            action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeletePermissionOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeletePermission}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UsersHub;
