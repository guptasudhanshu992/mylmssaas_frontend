/**
 * Reports Component for Admin Dashboard
 * Allows admins to view and export various reports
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
  Tabs,
  Tab,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Assessment as ReportIcon,
  Refresh as RefreshIcon,
  People as UsersIcon,
  School as EnrollmentIcon,
  AttachMoney as RevenueIcon,
  DateRange as DateIcon,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

const Reports = () => {
  const { showSuccess, showError } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [exporting, setExporting] = useState(false);

  // Date range
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Data states
  const [dashboardStats, setDashboardStats] = useState(null);
  const [revenueTrends, setRevenueTrends] = useState([]);
  const [enrollmentTrends, setEnrollmentTrends] = useState([]);
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [revenueStats, setRevenueStats] = useState(null);

  // Fetch data
  const fetchReportData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, revenueTrendsRes, enrollmentTrendsRes, recentRes, revenueStatsRes] = await Promise.all([
        apiClient.get('/admin/dashboard/stats'),
        apiClient.get('/admin/dashboard/revenue-trends?days=30'),
        apiClient.get('/admin/dashboard/enrollment-trends?days=30'),
        apiClient.get('/admin/dashboard/recent-enrollments?limit=10'),
        apiClient.get('/admin/orders/stats'),
      ]);

      setDashboardStats(statsRes.data || statsRes);
      setRevenueTrends(revenueTrendsRes.data?.trends || revenueTrendsRes.trends || []);
      setEnrollmentTrends(enrollmentTrendsRes.data?.trends || enrollmentTrendsRes.trends || []);
      setRecentEnrollments(recentRes.data?.enrollments || recentRes.enrollments || []);
      setRevenueStats(revenueStatsRes.data || revenueStatsRes);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
      showError('Failed to load report data');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  // Export handlers
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const response = await fetch(`${apiClient.defaults?.baseURL || '/api/v1'}/admin/export/${type}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      showSuccess(`${type.charAt(0).toUpperCase() + type.slice(1)} exported successfully`);
    } catch (error) {
      console.error('Export failed:', error);
      showError('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `₹${((amount || 0) / 100).toLocaleString()}`;
  };

  // Render Overview Tab
  const renderOverview = () => (
    <Box>
      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <Card sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>
            <CardContent>
              <Typography variant="h4" fontWeight={700}>
                {dashboardStats?.total_users || 0}
              </Typography>
              <Typography variant="body2">Total Users</Typography>
              <Typography variant="caption">
                +{dashboardStats?.new_users_today || 0} today
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ bgcolor: 'success.light', color: 'success.contrastText' }}>
            <CardContent>
              <Typography variant="h4" fontWeight={700}>
                {dashboardStats?.total_courses || 0}
              </Typography>
              <Typography variant="body2">Total Courses</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}>
            <CardContent>
              <Typography variant="h4" fontWeight={700}>
                {dashboardStats?.total_enrollments || 0}
              </Typography>
              <Typography variant="body2">Total Enrollments</Typography>
              <Typography variant="caption">
                +{dashboardStats?.new_enrollments_today || 0} today
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
            <CardContent>
              <Typography variant="h4" fontWeight={700}>
                {formatCurrency(dashboardStats?.total_revenue)}
              </Typography>
              <Typography variant="body2">Total Revenue</Typography>
              <Typography variant="caption">
                +{formatCurrency(dashboardStats?.revenue_today)} today
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Revenue Trend (Last 30 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={revenueTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${v / 100}`} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Area type="monotone" dataKey="revenue" stroke="#4CAF50" fill="#4CAF5040" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Enrollment Trend (Last 30 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={enrollmentTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="enrollments" fill="#2196F3" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  // Render Revenue Tab
  const renderRevenueReport = () => (
    <Box>
      {/* Revenue Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={6} md={2}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" fontWeight={700} color="success.main">
                {formatCurrency(revenueStats?.total_revenue)}
              </Typography>
              <Typography variant="caption">Total Revenue</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" fontWeight={700}>
                {revenueStats?.total_orders || 0}
              </Typography>
              <Typography variant="caption">Total Orders</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" fontWeight={700} color="info.main">
                {revenueStats?.completed_orders || 0}
              </Typography>
              <Typography variant="caption">Completed</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" fontWeight={700} color="warning.main">
                {revenueStats?.pending_orders || 0}
              </Typography>
              <Typography variant="caption">Pending</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" fontWeight={700} color="error.main">
                {revenueStats?.refunded_orders || 0}
              </Typography>
              <Typography variant="caption">Refunded</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" fontWeight={700}>
                {formatCurrency(revenueStats?.average_order_value * 100)}
              </Typography>
              <Typography variant="caption">Avg Order Value</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Time-based Revenue */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Time-Based Revenue</Typography>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1, textAlign: 'center' }}>
                <Typography variant="h5" fontWeight={700} color="primary">
                  {formatCurrency(revenueStats?.revenue_today)}
                </Typography>
                <Typography variant="body2">Today</Typography>
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1, textAlign: 'center' }}>
                <Typography variant="h5" fontWeight={700} color="primary">
                  {formatCurrency(revenueStats?.revenue_this_week)}
                </Typography>
                <Typography variant="body2">This Week</Typography>
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1, textAlign: 'center' }}>
                <Typography variant="h5" fontWeight={700} color="primary">
                  {formatCurrency(revenueStats?.revenue_this_month)}
                </Typography>
                <Typography variant="body2">This Month</Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Export Button */}
      <Button
        variant="contained"
        startIcon={<DownloadIcon />}
        onClick={() => handleExport('revenue')}
        disabled={exporting}
      >
        {exporting ? 'Exporting...' : 'Export Revenue Report'}
      </Button>
    </Box>
  );

  // Render Enrollments Tab
  const renderEnrollmentsReport = () => (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Recent Enrollments</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Student</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Course</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentEnrollments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">No recent enrollments</TableCell>
                  </TableRow>
                ) : (
                  recentEnrollments.map((enrollment) => (
                    <TableRow key={enrollment.id}>
                      <TableCell>{enrollment.user_name}</TableCell>
                      <TableCell>{enrollment.user_email}</TableCell>
                      <TableCell>{enrollment.course_title}</TableCell>
                      <TableCell>
                        {new Date(enrollment.enrolled_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Button
        variant="contained"
        startIcon={<DownloadIcon />}
        onClick={() => handleExport('enrollments')}
        disabled={exporting}
      >
        {exporting ? 'Exporting...' : 'Export Enrollments Report'}
      </Button>
    </Box>
  );

  // Render Users Tab
  const renderUsersReport = () => (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>User Statistics</Typography>
          <Grid container spacing={3}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight={700} color="primary">
                  {dashboardStats?.total_users || 0}
                </Typography>
                <Typography variant="body2">Total Users</Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight={700} color="success.main">
                  {dashboardStats?.new_users_today || 0}
                </Typography>
                <Typography variant="body2">New Today</Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight={700} color="info.main">
                  {dashboardStats?.active_subscriptions || 0}
                </Typography>
                <Typography variant="body2">Active Subscriptions</Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight={700} color="warning.main">
                  {dashboardStats?.total_enrollments || 0}
                </Typography>
                <Typography variant="body2">Total Enrollments</Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Button
        variant="contained"
        startIcon={<DownloadIcon />}
        onClick={() => handleExport('users')}
        disabled={exporting}
      >
        {exporting ? 'Exporting...' : 'Export Users Report'}
      </Button>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <ReportIcon sx={{ mr: 1, fontSize: 28, color: 'primary.main' }} />
          <Typography variant="h5" fontWeight={700}>
            Reports & Analytics
          </Typography>
        </Box>
        <Button startIcon={<RefreshIcon />} onClick={fetchReportData}>
          Refresh
        </Button>
      </Box>

      <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 3 }}>
        <Tab icon={<ReportIcon />} label="Overview" iconPosition="start" />
        <Tab icon={<RevenueIcon />} label="Revenue" iconPosition="start" />
        <Tab icon={<EnrollmentIcon />} label="Enrollments" iconPosition="start" />
        <Tab icon={<UsersIcon />} label="Users" iconPosition="start" />
      </Tabs>

      {activeTab === 0 && renderOverview()}
      {activeTab === 1 && renderRevenueReport()}
      {activeTab === 2 && renderEnrollmentsReport()}
      {activeTab === 3 && renderUsersReport()}
    </Box>
  );
};

export default Reports;
