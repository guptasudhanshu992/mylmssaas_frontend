/**
 * Analytics Hub - Unified analytics and reports interface
 * Combines: Reports, Blog Analytics
 */

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';
import BlogAnalytics from './BlogAnalytics';

const AnalyticsHub = ({ section = 'reports' }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { showSuccess, showError } = useSnackbar();
  
  // Map section prop to activeTab index
  const getSectionIndex = (sectionId) => {
    switch (sectionId) {
      case 'reports': return 0;
      case 'content-analytics': return 1;
      default: return 0;
    }
  };
  
  const [activeTab, setActiveTab] = useState(getSectionIndex(section));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Reports state
  const [dashboardStats, setDashboardStats] = useState(null);
  const [revenueTrends, setRevenueTrends] = useState([]);
  const [enrollmentTrends, setEnrollmentTrends] = useState([]);
  const [reportPeriod, setReportPeriod] = useState(30);

  // Fetch data based on active tab
  useEffect(() => {
    fetchData();
  }, [activeTab, reportPeriod]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      if (activeTab === 0) {
        // Reports
        const [statsRes, revenueRes, enrollmentRes] = await Promise.allSettled([
          apiClient.get('/admin/dashboard/stats'),
          apiClient.get(`/admin/dashboard/revenue-trends?days=${reportPeriod}`),
          apiClient.get(`/admin/dashboard/enrollment-trends?days=${reportPeriod}`),
        ]);

        if (statsRes.status === 'fulfilled') setDashboardStats(statsRes.value.data || statsRes.value);
        if (revenueRes.status === 'fulfilled') {
          const data = revenueRes.value.data || revenueRes.value;
          setRevenueTrends(data.trends || data || []);
        }
        if (enrollmentRes.status === 'fulfilled') {
          const data = enrollmentRes.value.data || enrollmentRes.value;
          setEnrollmentTrends(data.trends || data || []);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Export functions
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const response = await fetch(`${apiClient.defaults?.baseURL || '/api/v1'}/admin/export/${type}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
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
    } catch (err) {
      console.error('Export failed:', err);
      showError('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `₹${((amount || 0) / 100).toLocaleString()}`;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" fontWeight={700}>
          {activeTab === 0 ? 'Reports' : 'Blog Analytics'}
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
          {/* Reports Section */}
          {activeTab === 0 && (
            <Box sx={{ pt: 3 }}>
              {/* Period Selector & Export Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Time Period</InputLabel>
                <Select value={reportPeriod} label="Time Period" onChange={(e) => setReportPeriod(e.target.value)}>
                  <MenuItem value={7}>Last 7 Days</MenuItem>
                  <MenuItem value={30}>Last 30 Days</MenuItem>
                  <MenuItem value={90}>Last 90 Days</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleExport('users')}
                  disabled={exporting}
                  size="small"
                >
                  Export Users
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleExport('enrollments')}
                  disabled={exporting}
                  size="small"
                >
                  Export Enrollments
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleExport('revenue')}
                  disabled={exporting}
                  size="small"
                >
                  Export Revenue
                </Button>
              </Box>
            </Box>

            {/* Stats Cards */}
            {dashboardStats && (
              <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={6} sm={3}>
                  <Card sx={{ bgcolor: 'primary.light' }}>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h4" fontWeight={700}>
                        {dashboardStats.total_users || 0}
                      </Typography>
                      <Typography variant="body2">Total Users</Typography>
                      <Typography variant="caption">+{dashboardStats.new_users_30d || 0} (30d)</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Card sx={{ bgcolor: 'success.light' }}>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h4" fontWeight={700}>
                        {dashboardStats.total_courses || 0}
                      </Typography>
                      <Typography variant="body2">Total Courses</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Card sx={{ bgcolor: 'info.light' }}>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h4" fontWeight={700}>
                        {dashboardStats.total_enrollments || 0}
                      </Typography>
                      <Typography variant="body2">Enrollments</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Card sx={{ bgcolor: 'warning.light' }}>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h4" fontWeight={700}>
                        {formatCurrency(dashboardStats.total_revenue)}
                      </Typography>
                      <Typography variant="body2">Total Revenue</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* Charts */}
            <Grid container spacing={3}>
              {/* Revenue Trend */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Revenue Trend
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={revenueTrends}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.8} />
                            <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis tickFormatter={(v) => `₹${(v / 100).toLocaleString()}`} />
                        <RechartsTooltip formatter={(v) => formatCurrency(v)} />
                        <Area
                          type="monotone"
                          dataKey="total_revenue"
                          stroke={theme.palette.success.main}
                          fillOpacity={1}
                          fill="url(#colorRevenue)"
                          name="Revenue"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* Enrollment Trend */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Enrollment Trend
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={enrollmentTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey="enrollments" fill={theme.palette.primary.main} name="Enrollments" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
            </Box>
          )}

          {/* Activity Logs Section */}
          {activeTab === 2 && (
            <Box sx={{ pt: 3 }}>
            <Card>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Event Type</TableCell>
                      <TableCell>User ID</TableCell>
                      <TableCell>Endpoint</TableCell>
                      <TableCell>Method</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>IP Address</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log.id} hover>
                        <TableCell>
                          {log.created_at ? new Date(log.created_at).toLocaleString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Chip label={log.event_type} size="small" />
                        </TableCell>
                        <TableCell>{log.user_id || 'Anonymous'}</TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {log.endpoint}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.method}
                            size="small"
                            sx={{ bgcolor: METHOD_COLORS[log.method] || '#grey', color: 'white' }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.status_code}
                            size="small"
                            color={log.status_code < 400 ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>{log.ip_address || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                    {logs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No activity logs found</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
            </Box>
          )}

          {/* Blog Analytics Section */}
          {activeTab === 1 && (
            <Box sx={{ pt: 3 }}>
            <BlogAnalytics />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default AnalyticsHub;
