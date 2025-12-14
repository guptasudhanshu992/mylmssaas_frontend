/**
 * Instructor Management Component for Admin Dashboard
 * Allows admins to view, approve, and manage instructor profiles
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  IconButton,
  Avatar,
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Block as SuspendIcon,
  School as CourseIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

const InstructorManagement = () => {
  const { showSuccess, showError } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  
  // Data states
  const [instructors, setInstructors] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [instructorCourses, setInstructorCourses] = useState([]);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dialog states
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusReason, setStatusReason] = useState('');

  // Fetch instructors
  const fetchInstructors = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const response = await apiClient.get(`/admin/instructors${params}`);
      const data = response.data?.instructors || response.instructors || [];
      setInstructors(data);
    } catch (error) {
      console.error('Failed to fetch instructors:', error);
      showError('Failed to load instructors');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showError]);

  useEffect(() => {
    fetchInstructors();
  }, [fetchInstructors]);

  // Fetch instructor courses
  const fetchInstructorCourses = async (instructorId) => {
    try {
      const response = await apiClient.get(`/admin/instructors/${instructorId}/courses`);
      const data = response.data?.courses || response.courses || [];
      setInstructorCourses(data);
    } catch (error) {
      console.error('Failed to fetch instructor courses:', error);
      setInstructorCourses([]);
    }
  };

  // View instructor details
  const handleViewInstructor = async (instructor) => {
    setSelectedInstructor(instructor);
    await fetchInstructorCourses(instructor.id);
    setDetailDialogOpen(true);
  };

  // Open status change dialog
  const handleOpenStatusDialog = (instructor, status) => {
    setSelectedInstructor(instructor);
    setNewStatus(status);
    setStatusReason('');
    setStatusDialogOpen(true);
  };

  // Update instructor status
  const handleUpdateStatus = async () => {
    if (!selectedInstructor || !newStatus) return;
    
    try {
      await apiClient.put(
        `/admin/instructors/${selectedInstructor.id}/status?status=${newStatus}&reason=${encodeURIComponent(statusReason)}`
      );
      showSuccess(`Instructor ${newStatus} successfully`);
      setStatusDialogOpen(false);
      fetchInstructors();
    } catch (error) {
      console.error('Failed to update instructor status:', error);
      showError(error.response?.data?.detail || 'Failed to update status');
    }
  };

  // Get status chip color
  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      approved: 'success',
      rejected: 'error',
      suspended: 'default',
    };
    return colors[status] || 'default';
  };

  // Filter instructors by search
  const filteredInstructors = instructors.filter((instructor) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      instructor.email?.toLowerCase().includes(query) ||
      instructor.full_name?.toLowerCase().includes(query) ||
      instructor.display_name?.toLowerCase().includes(query)
    );
  });

  // Stats
  const stats = {
    total: instructors.length,
    pending: instructors.filter((i) => i.status === 'pending').length,
    approved: instructors.filter((i) => i.status === 'approved').length,
    suspended: instructors.filter((i) => i.status === 'suspended').length,
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Instructor Management
        </Typography>
        <Button startIcon={<RefreshIcon />} onClick={fetchInstructors}>
          Refresh
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" fontWeight={700} color="primary">
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Instructors
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" fontWeight={700} color="warning.main">
                {stats.pending}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending Approval
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" fontWeight={700} color="success.main">
                {stats.approved}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Approved
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" fontWeight={700} color="error.main">
                {stats.suspended}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Suspended
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status Filter"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Instructors Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Instructor</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Courses</TableCell>
                <TableCell align="center">Students</TableCell>
                <TableCell align="center">Rating</TableCell>
                <TableCell align="right">Earnings</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : filteredInstructors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    No instructors found
                  </TableCell>
                </TableRow>
              ) : (
                filteredInstructors.map((instructor) => (
                  <TableRow key={instructor.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={instructor.profile_image_url}>
                          {(instructor.display_name || instructor.full_name || 'I')[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {instructor.display_name || instructor.full_name || 'Unknown'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {instructor.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={instructor.status}
                        color={getStatusColor(instructor.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">{instructor.total_courses}</TableCell>
                    <TableCell align="center">{instructor.total_students}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Rating value={instructor.average_rating} precision={0.1} size="small" readOnly />
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          ({instructor.average_rating?.toFixed(1) || '0.0'})
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      ₹{((instructor.total_earnings || 0) / 100).toLocaleString()}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" onClick={() => handleViewInstructor(instructor)} title="View Details">
                        <ViewIcon />
                      </IconButton>
                      {instructor.status === 'pending' && (
                        <>
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => handleOpenStatusDialog(instructor, 'approved')}
                            title="Approve"
                          >
                            <ApproveIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenStatusDialog(instructor, 'rejected')}
                            title="Reject"
                          >
                            <RejectIcon />
                          </IconButton>
                        </>
                      )}
                      {instructor.status === 'approved' && (
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => handleOpenStatusDialog(instructor, 'suspended')}
                          title="Suspend"
                        >
                          <SuspendIcon />
                        </IconButton>
                      )}
                      {instructor.status === 'suspended' && (
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleOpenStatusDialog(instructor, 'approved')}
                          title="Reactivate"
                        >
                          <ApproveIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Instructor Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              src={selectedInstructor?.profile_image_url}
              sx={{ width: 56, height: 56 }}
            >
              {(selectedInstructor?.display_name || selectedInstructor?.full_name || 'I')[0]}
            </Avatar>
            <Box>
              <Typography variant="h6">
                {selectedInstructor?.display_name || selectedInstructor?.full_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedInstructor?.email}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 2 }}>
            <Tab icon={<PersonIcon />} label="Profile" iconPosition="start" />
            <Tab icon={<CourseIcon />} label="Courses" iconPosition="start" />
            <Tab icon={<TrendingUpIcon />} label="Stats" iconPosition="start" />
          </Tabs>

          {activeTab === 0 && (
            <Box>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Bio
              </Typography>
              <Typography variant="body2" paragraph>
                {selectedInstructor?.bio || 'No bio provided'}
              </Typography>

              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Headline
              </Typography>
              <Typography variant="body2" paragraph>
                {selectedInstructor?.headline || 'No headline'}
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" fontWeight={600}>Status</Typography>
                  <Chip
                    label={selectedInstructor?.status}
                    color={getStatusColor(selectedInstructor?.status)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" fontWeight={600}>Verified</Typography>
                  <Chip
                    label={selectedInstructor?.is_verified ? 'Yes' : 'No'}
                    color={selectedInstructor?.is_verified ? 'success' : 'default'}
                    size="small"
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {activeTab === 1 && (
            <Box>
              {instructorCourses.length === 0 ? (
                <Typography color="text.secondary" align="center" py={3}>
                  No courses found
                </Typography>
              ) : (
                <List>
                  {instructorCourses.map((course) => (
                    <ListItem key={course.id} divider>
                      <ListItemText
                        primary={course.title}
                        secondary={`Status: ${course.status} | Price: ₹${(course.price || 0) / 100}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}

          {activeTab === 2 && (
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" fontWeight={700} color="primary">
                      {selectedInstructor?.total_courses || 0}
                    </Typography>
                    <Typography variant="caption">Courses</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" fontWeight={700} color="primary">
                      {selectedInstructor?.total_students || 0}
                    </Typography>
                    <Typography variant="caption">Students</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" fontWeight={700} color="primary">
                      {selectedInstructor?.total_reviews || 0}
                    </Typography>
                    <Typography variant="caption">Reviews</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" fontWeight={700} color="primary">
                      ₹{((selectedInstructor?.total_earnings || 0) / 100).toLocaleString()}
                    </Typography>
                    <Typography variant="caption">Earnings</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {newStatus === 'approved' && 'Approve Instructor'}
          {newStatus === 'rejected' && 'Reject Instructor'}
          {newStatus === 'suspended' && 'Suspend Instructor'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" paragraph>
            Are you sure you want to {newStatus} this instructor?
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Reason (optional)"
            value={statusReason}
            onChange={(e) => setStatusReason(e.target.value)}
            placeholder="Provide a reason for this action..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color={newStatus === 'approved' ? 'success' : newStatus === 'rejected' ? 'error' : 'warning'}
            onClick={handleUpdateStatus}
          >
            Confirm {newStatus}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InstructorManagement;
