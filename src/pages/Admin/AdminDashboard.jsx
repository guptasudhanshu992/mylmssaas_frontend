/**
 * Admin Dashboard
 * Sidebar-based admin interface with user management, analytics, and activity logs
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Container,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Avatar,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Tooltip,
  Tab,
  Tabs,
  LinearProgress,
  Menu,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Collapse,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import TimelineIcon from '@mui/icons-material/Timeline';
import LogoutIcon from '@mui/icons-material/Logout';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import LockIcon from '@mui/icons-material/Lock';
import SecurityIcon from '@mui/icons-material/Security';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GroupIcon from '@mui/icons-material/Group';
import BadgeIcon from '@mui/icons-material/Badge';
import ReceiptIcon from '@mui/icons-material/Receipt';
import RateReviewIcon from '@mui/icons-material/RateReview';
import HistoryIcon from '@mui/icons-material/History';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import SpeedIcon from '@mui/icons-material/Speed';
import ErrorIcon from '@mui/icons-material/Error';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ApiIcon from '@mui/icons-material/Api';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArticleIcon from '@mui/icons-material/Article';
import VisibilityIcon from '@mui/icons-material/Visibility';

import CategoryIcon from '@mui/icons-material/Category';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import EmailIcon from '@mui/icons-material/Email';
import SchoolIcon from '@mui/icons-material/School';
import PaymentIcon from '@mui/icons-material/Payment';
import CardMembershipIcon from '@mui/icons-material/CardMembership';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import AssessmentIcon from '@mui/icons-material/Assessment';
import StorefrontIcon from '@mui/icons-material/Storefront';
import CampaignIcon from '@mui/icons-material/Campaign';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { useAuthContext } from '../../contexts/AuthContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';
import BlogManagement from './BlogManagement';
import BlogAnalytics from './BlogAnalytics';
import MediaLibrary from './MediaLibrary';
import NewsletterManagement from './NewsletterManagement';
import CourseManagement from './CourseManagement';
import PaymentManagement from './PaymentManagement';
import SettingsPage from './SettingsPage';
import InstructorManagement from './InstructorManagement';
import Reports from './Reports';

// New Hub Components
import UsersHub from './UsersHub';
import ContentHub from './ContentHub';
import CommerceHub from './CommerceHub';
import AnalyticsHub from './AnalyticsHub';
import MarketingHub from './MarketingHub';

const DRAWER_WIDTH = 280;
const DRAWER_WIDTH_COLLAPSED = 72;

const AdminDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthContext();
  const { showSuccess, showError } = useSnackbar();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedView, setSelectedView] = useState('dashboard');
  const [selectedSubView, setSelectedSubView] = useState(null);
  const [expandedAccordion, setExpandedAccordion] = useState(null);
  const [dropdownAnchorEl, setDropdownAnchorEl] = useState(null);
  const [dropdownItemId, setDropdownItemId] = useState(null);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [allPermissions, setAllPermissions] = useState([]);
  const [userPermissions, setUserPermissions] = useState([]);
  const [editFormData, setEditFormData] = useState({
    full_name: '',
    email: '',
    role: '',
    is_active: true,
  });
  const [createFormData, setCreateFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'student',
    is_active: true,
  });
  
  // Tab state for User Management section
  const [userManagementTab, setUserManagementTab] = useState(0);
  
  // Permission CRUD states
  const [createPermissionDialogOpen, setCreatePermissionDialogOpen] = useState(false);
  const [editPermissionDialogOpen, setEditPermissionDialogOpen] = useState(false);
  const [deletePermissionDialogOpen, setDeletePermissionDialogOpen] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [permissionToDelete, setPermissionToDelete] = useState(null);
  const [createPermissionFormData, setCreatePermissionFormData] = useState({
    name: '',
    code: '',
    description: '',
    resource: '',
    action: '',
    is_active: true,
  });
  const [editPermissionFormData, setEditPermissionFormData] = useState({
    name: '',
    code: '',
    description: '',
    resource: '',
    action: '',
    is_active: true,
  });

  // API Analytics states
  const [analyticsTab, setAnalyticsTab] = useState(0);
  const [blogTab, setBlogTab] = useState(0);
  const [apiSummary, setApiSummary] = useState(null);
  const [topApis, setTopApis] = useState([]);
  const [leastUsedApis, setLeastUsedApis] = useState([]);
  const [slowestApis, setSlowestApis] = useState([]);
  const [errorApis, setErrorApis] = useState([]);
  const [apiByMethod, setApiByMethod] = useState([]);
  const [statusCodes, setStatusCodes] = useState([]);
  const [timeSeries, setTimeSeries] = useState([]);
  const [responseTimeDistribution, setResponseTimeDistribution] = useState([]);
  const [hourlyPattern, setHourlyPattern] = useState([]);

  // Dashboard enhanced stats
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [revenueTrends, setRevenueTrends] = useState([]);

  // Chart colors
  const CHART_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B6B'];
  const METHOD_COLORS = {
    GET: '#4CAF50',
    POST: '#2196F3',
    PUT: '#FF9800',
    DELETE: '#F44336',
    PATCH: '#9C27B0',
    UNKNOWN: '#757575',
  };

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/admin/login');
    }
  }, [isAuthenticated, user, navigate]);

  // Fetch data when view changes
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchData();
    }
  }, [selectedView, isAuthenticated, user]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      if (selectedView === 'users' || selectedView === 'dashboard') {
        const response = await apiClient.get('/admin/users');
        const usersData = Array.isArray(response) ? response : (response.data || []);
        console.log('Users fetched:', usersData);
        setUsers(usersData);
        
        // Also fetch permissions for the permissions tab
        if (selectedView === 'users') {
          const permsResponse = await apiClient.get('/admin/permissions');
          const permsData = Array.isArray(permsResponse) ? permsResponse : (permsResponse.data || []);
          setAllPermissions(permsData);
        }
      }
      
      // Analytics are now handled by AnalyticsHub component
      // Old analytics code removed to prevent 404 errors
      
      if (selectedView === 'logs' || selectedView === 'dashboard') {
        const response = await apiClient.get('/admin/logs/activity');
        const logsData = Array.isArray(response) ? response : (response.data || []);
        setLogs(logsData);
      }

      // Fetch enhanced dashboard stats
      if (selectedView === 'dashboard') {
        try {
          const [statsRes, enrollmentsRes, revenueRes] = await Promise.allSettled([
            apiClient.get('/admin/dashboard/stats'),
            apiClient.get('/admin/reports/enrollments', { params: { limit: 5 } }),
            apiClient.get('/admin/reports/revenue', { params: { days: 30 } }),
          ]);
          
          if (statsRes.status === 'fulfilled') {
            setDashboardStats(statsRes.value.data || statsRes.value);
          }
          if (enrollmentsRes.status === 'fulfilled') {
            const enrollData = enrollmentsRes.value.data || enrollmentsRes.value;
            setRecentEnrollments(Array.isArray(enrollData) ? enrollData.slice(0, 5) : enrollData.items?.slice(0, 5) || []);
          }
          if (revenueRes.status === 'fulfilled') {
            const revData = revenueRes.value.data || revenueRes.value;
            setRevenueTrends(Array.isArray(revData) ? revData : revData.items || []);
          }
        } catch (dashErr) {
          console.log('Dashboard stats not available:', dashErr);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // API analytics functionality removed - now handled by AnalyticsHub component

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleViewChange = (view, subView = null) => {
    setSelectedView(view);
    setSelectedSubView(subView);
    // Auto-expand accordion if clicking on a view with subItems
    if (subView) {
      setExpandedAccordion(view);
    }
    setMobileOpen(false);
  };

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedAccordion(isExpanded ? panel : null);
  };

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
    if (!sidebarCollapsed) {
      setExpandedAccordion(null); // Close all accordions when collapsing
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleEditUser = (userData) => {
    setSelectedUser(userData);
    setEditFormData({
      full_name: userData.full_name || '',
      email: userData.email || '',
      role: userData.role || 'student',
      is_active: userData.is_active !== undefined ? userData.is_active : true,
    });
    setEditDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;

    try {
      await apiClient.put(`/admin/users/${selectedUser.id}`, editFormData);
      setEditDialogOpen(false);
      showSuccess('User updated successfully!');
      fetchData();
    } catch (err) {
      console.error('Error updating user:', err);
      showError(err.response?.data?.detail || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (userId) => {
    setUserToDelete(userId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await apiClient.delete(`/admin/users/${userToDelete}`);
      showSuccess('User deleted successfully!');
      fetchData();
    } catch (err) {
      console.error('Error deleting user:', err);
      showError(err.response?.data?.detail || 'Failed to delete user');
    } finally {
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const handleToggleStatus = async (userData) => {
    try {
      await apiClient.put(`/admin/users/${userData.id}`, {
        is_active: !userData.is_active,
      });
      showSuccess(`User ${!userData.is_active ? 'activated' : 'deactivated'} successfully!`);
      fetchData();
    } catch (err) {
      console.error('Error toggling user status:', err);
      showError(err.response?.data?.detail || 'Failed to update user status');
    }
  };

  const handleCreateUser = async () => {
    try {
      await apiClient.post('/admin/users', createFormData);
      setCreateDialogOpen(false);
      setCreateFormData({
        full_name: '',
        email: '',
        password: '',
        role: 'student',
        is_active: true,
      });
      showSuccess('User created successfully!');
      fetchData();
    } catch (err) {
      console.error('Error creating user:', err);
      showError(err.response?.data?.detail || 'Failed to create user');
    }
  };

  const handleOpenPermissions = async (userData) => {
    setSelectedUser(userData);
    try {
      const [permsResponse, userPermsResponse] = await Promise.all([
        apiClient.get('/admin/permissions'),
        apiClient.get(`/admin/permissions/user/${userData.id}`)
      ]);
      const allPermsData = Array.isArray(permsResponse) ? permsResponse : (permsResponse.data || []);
      const userPermsData = Array.isArray(userPermsResponse) ? userPermsResponse : (userPermsResponse.data || []);
      setAllPermissions(allPermsData);
      setUserPermissions(userPermsData);
      setPermissionsDialogOpen(true);
    } catch (err) {
      console.error('Error fetching permissions:', err);
      showError('Failed to load permissions');
    }
  };

  const handleTogglePermission = async (permissionId, currentlyGranted) => {
    if (!selectedUser) return;
    try {
      await apiClient.post(`/admin/permissions/user/${selectedUser.id}`, {
        permission_ids: [permissionId],
        is_granted: !currentlyGranted,
      });
      // Refresh permissions
      const response = await apiClient.get(`/admin/permissions/user/${selectedUser.id}`);
      const permsData = Array.isArray(response) ? response : (response.data || []);
      setUserPermissions(permsData);
      showSuccess(`Permission ${!currentlyGranted ? 'granted' : 'revoked'} successfully!`);
    } catch (err) {
      console.error('Error updating permission:', err);
      showError('Failed to update permission');
    }
  };

  // Permission CRUD handlers
  const handleCreatePermission = async () => {
    try {
      await apiClient.post('/admin/permissions', createPermissionFormData);
      setCreatePermissionDialogOpen(false);
      setCreatePermissionFormData({
        name: '',
        code: '',
        description: '',
        resource: '',
        action: '',
        is_active: true,
      });
      showSuccess('Permission created successfully!');
      fetchData();
    } catch (err) {
      console.error('Error creating permission:', err);
      showError(err.response?.data?.detail || 'Failed to create permission');
    }
  };

  const handleEditPermission = (permission) => {
    setSelectedPermission(permission);
    setEditPermissionFormData({
      name: permission.name || '',
      code: permission.code || '',
      description: permission.description || '',
      resource: permission.resource || '',
      action: permission.action || '',
      is_active: permission.is_active !== undefined ? permission.is_active : true,
    });
    setEditPermissionDialogOpen(true);
  };

  const handleSavePermission = async () => {
    if (!selectedPermission) return;
    try {
      await apiClient.put(`/admin/permissions/${selectedPermission.id}`, editPermissionFormData);
      setEditPermissionDialogOpen(false);
      showSuccess('Permission updated successfully!');
      fetchData();
    } catch (err) {
      console.error('Error updating permission:', err);
      showError(err.response?.data?.detail || 'Failed to update permission');
    }
  };

  const handleDeletePermission = (permissionId) => {
    setPermissionToDelete(permissionId);
    setDeletePermissionDialogOpen(true);
  };

  const confirmDeletePermission = async () => {
    if (!permissionToDelete) return;
    try {
      await apiClient.delete(`/admin/permissions/${permissionToDelete}`);
      showSuccess('Permission deleted successfully!');
      fetchData();
    } catch (err) {
      console.error('Error deleting permission:', err);
      showError(err.response?.data?.detail || 'Failed to delete permission');
    } finally {
      setDeletePermissionDialogOpen(false);
      setPermissionToDelete(null);
    }
  };

  const handleTogglePermissionStatus = async (permission) => {
    try {
      await apiClient.put(`/admin/permissions/${permission.id}`, {
        is_active: !permission.is_active,
      });
      showSuccess(`Permission ${!permission.is_active ? 'activated' : 'deactivated'} successfully!`);
      fetchData();
    } catch (err) {
      console.error('Error toggling permission status:', err);
      showError(err.response?.data?.detail || 'Failed to update permission status');
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { 
      id: 'users', 
      label: 'Users', 
      icon: <PeopleIcon />,
      subItems: [
        { id: 'all-users', label: 'All Users', icon: <GroupIcon /> },
        { id: 'instructors', label: 'Instructors', icon: <BadgeIcon /> },
        { id: 'permissions', label: 'Permissions', icon: <SecurityIcon /> },
      ]
    },
    { 
      id: 'content', 
      label: 'Content', 
      icon: <ArticleIcon />,
      subItems: [
        { id: 'courses', label: 'Courses', icon: <SchoolIcon /> },
        { id: 'blog-posts', label: 'Blog Posts', icon: <ArticleIcon /> },
        { id: 'categories', label: 'Categories', icon: <CategoryIcon /> },
        { id: 'tags', label: 'Tags', icon: <LocalOfferIcon /> },
        { id: 'media-library', label: 'Media Library', icon: <PhotoLibraryIcon /> },
      ]
    },
    { 
      id: 'commerce', 
      label: 'Commerce', 
      icon: <StorefrontIcon />,
      subItems: [
        { id: 'orders', label: 'Payments', icon: <ReceiptIcon /> },
        { id: 'reviews', label: 'Reviews', icon: <RateReviewIcon /> },
      ]
    },
    { 
      id: 'analytics', 
      label: 'Analytics', 
      icon: <BarChartIcon />,
      subItems: [
        { id: 'reports', label: 'Reports', icon: <AssessmentIcon /> },
        { id: 'content-analytics', label: 'Blog Analytics', icon: <ArticleIcon /> },
      ]
    },
    { 
      id: 'marketing', 
      label: 'Marketing', 
      icon: <CampaignIcon />,
      subItems: [
        { id: 'newsletter', label: 'Newsletter', icon: <EmailIcon /> },
        { id: 'campaigns', label: 'Campaigns', icon: <NotificationsActiveIcon /> },
        { id: 'promotions', label: 'Promotions', icon: <LocalOfferIcon /> },
      ]
    },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: <SettingsIcon />,
      subItems: [
        { id: 'site', label: 'Site', icon: <SettingsIcon /> },
        { id: 'email', label: 'Email', icon: <EmailIcon /> },
        { id: 'security', label: 'Security', icon: <VpnKeyIcon /> },
      ]
    },
  ];

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {/* Brand Header */}
      <Box sx={{ px: sidebarCollapsed ? 1.5 : 3, py: 3, display: 'flex', alignItems: 'center', justifyContent: sidebarCollapsed ? 'center' : 'space-between', gap: 2 }}>
        {!sidebarCollapsed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar 
              sx={{ 
                width: 40, 
                height: 40, 
                bgcolor: 'primary.main', 
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            >
              A
            </Avatar>
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, letterSpacing: 0.5, color: 'text.primary' }}>
                ADMIN
              </Typography>
            </Box>
          </Box>
        )}
        {sidebarCollapsed && (
          <Avatar 
            sx={{ 
              width: 40, 
              height: 40, 
              bgcolor: 'primary.main', 
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          >
            A
          </Avatar>
        )}
        <IconButton 
          onClick={handleToggleSidebar} 
          size="small"
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            },
          }}
        >
          {sidebarCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>
      
      <Divider />

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 2 }}>
        <List disablePadding>
          {menuItems.map((item) => {
            const isSelected = selectedView === item.id;
            const hasSubItems = item.subItems && item.subItems.length > 0;
            
            if (hasSubItems) {
              const openMenu = dropdownItemId === item.id;

              const handleMenuClick = (event) => {
                if (sidebarCollapsed) {
                  setDropdownAnchorEl(event.currentTarget);
                  setDropdownItemId(item.id);
                } else {
                  handleAccordionChange(item.id)(event, !expandedAccordion);
                }
              };

              const handleMenuClose = () => {
                setDropdownAnchorEl(null);
                setDropdownItemId(null);
              };

              const handleSubItemClick = (subItemId) => {
                handleViewChange(item.id, subItemId);
                handleMenuClose();
              };

              if (sidebarCollapsed) {
                return (
                  <ListItem key={item.id} disablePadding sx={{ display: 'block' }}>
                    <Tooltip title={item.label} placement="right">
                      <ListItemButton
                        selected={isSelected}
                        onClick={handleMenuClick}
                        sx={{
                          py: 1.5,
                          px: 1.5,
                          justifyContent: 'center',
                          borderLeft: isSelected ? '4px solid' : '4px solid transparent',
                          borderColor: isSelected ? 'primary.main' : 'transparent',
                          '&.Mui-selected': {
                            bgcolor: (theme) => theme.palette.primary.main + '15',
                            '&:hover': {
                              bgcolor: (theme) => theme.palette.primary.main + '25',
                            },
                          },
                          '&:hover': {
                            bgcolor: (theme) => theme.palette.action.hover,
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 'auto',
                            justifyContent: 'center',
                            color: isSelected ? 'primary.main' : 'text.secondary',
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>
                      </ListItemButton>
                    </Tooltip>
                    <Menu
                      anchorEl={dropdownAnchorEl}
                      open={openMenu}
                      onClose={handleMenuClose}
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                      }}
                      sx={{
                        ml: 1,
                      }}
                    >
                      <MenuItem disabled sx={{ opacity: 1, fontWeight: 600 }}>
                        {item.label}
                      </MenuItem>
                      <Divider />
                      {item.subItems.map((subItem) => {
                        const isSubSelected = selectedView === item.id && selectedSubView === subItem.id;
                        return (
                          <MenuItem
                            key={subItem.id}
                            onClick={() => handleSubItemClick(subItem.id)}
                            selected={isSubSelected}
                            sx={{
                              gap: 1.5,
                              '&.Mui-selected': {
                                bgcolor: (theme) => theme.palette.primary.main + '15',
                              },
                            }}
                          >
                            <ListItemIcon sx={{ minWidth: 'auto' }}>
                              {subItem.icon}
                            </ListItemIcon>
                            {subItem.label}
                          </MenuItem>
                        );
                      })}
                    </Menu>
                  </ListItem>
                );
              }

              return (
                <Accordion
                  key={item.id}
                  expanded={expandedAccordion === item.id}
                  onChange={handleAccordionChange(item.id)}
                  disableGutters
                  elevation={0}
                  sx={{
                    bgcolor: 'transparent',
                    '&:before': { display: 'none' },
                    '&.Mui-expanded': { margin: 0 },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{
                      py: 0.5,
                      px: 3,
                      minHeight: 48,
                      borderLeft: isSelected ? '4px solid' : '4px solid transparent',
                      borderColor: isSelected ? 'primary.main' : 'transparent',
                      '&:hover': {
                        bgcolor: (theme) => theme.palette.action.hover,
                      },
                      '& .MuiAccordionSummary-content': {
                        margin: '12px 0',
                        alignItems: 'center',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 40,
                        color: isSelected ? 'primary.main' : 'text.secondary',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ 
                        fontWeight: isSelected ? 600 : 400,
                        fontSize: '0.95rem',
                        color: isSelected ? 'primary.main' : 'text.primary'
                      }}
                    />
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0 }}>
                    <List disablePadding>
                      {item.subItems.map((subItem) => {
                        const isSubSelected = selectedView === item.id && selectedSubView === subItem.id;
                        return (
                          <ListItem key={subItem.id} disablePadding>
                            <ListItemButton
                              selected={isSubSelected}
                              onClick={() => handleViewChange(item.id, subItem.id)}
                              sx={{
                                py: 1,
                                pl: 6,
                                pr: 3,
                                borderLeft: isSubSelected ? '4px solid' : '4px solid transparent',
                                borderColor: isSubSelected ? 'primary.main' : 'transparent',
                                '&.Mui-selected': {
                                  bgcolor: (theme) => theme.palette.primary.main + '12',
                                  '&:hover': {
                                    bgcolor: (theme) => theme.palette.primary.main + '20',
                                  },
                                },
                                '&:hover': {
                                  bgcolor: (theme) => theme.palette.action.hover,
                                },
                              }}
                            >
                              <ListItemIcon
                                sx={{
                                  minWidth: 36,
                                  color: isSubSelected ? 'primary.main' : 'text.secondary',
                                }}
                              >
                                {subItem.icon}
                              </ListItemIcon>
                              <ListItemText
                                primary={subItem.label}
                                primaryTypographyProps={{ 
                                  fontWeight: isSubSelected ? 600 : 400,
                                  fontSize: '0.875rem',
                                  color: isSubSelected ? 'primary.main' : 'text.primary'
                                }}
                              />
                            </ListItemButton>
                          </ListItem>
                        );
                      })}
                    </List>
                  </AccordionDetails>
                </Accordion>
              );
            }
            
            return (
              <ListItem key={item.id} disablePadding sx={{ display: 'block' }}>
                <Tooltip title={sidebarCollapsed ? item.label : ''} placement="right">
                  <ListItemButton
                    selected={isSelected}
                    onClick={() => handleViewChange(item.id)}
                    sx={{
                      py: 1.5,
                      px: sidebarCollapsed ? 1.5 : 3,
                      justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                      borderLeft: isSelected ? '4px solid' : '4px solid transparent',
                      borderColor: isSelected ? 'primary.main' : 'transparent',
                      '&.Mui-selected': {
                        bgcolor: (theme) => theme.palette.primary.main + '15',
                        '&:hover': {
                          bgcolor: (theme) => theme.palette.primary.main + '25',
                        },
                      },
                      '&:hover': {
                        bgcolor: (theme) => theme.palette.action.hover,
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: sidebarCollapsed ? 'auto' : 40,
                        justifyContent: 'center',
                        color: isSelected ? 'primary.main' : 'text.secondary',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {!sidebarCollapsed && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{ 
                          fontWeight: isSelected ? 600 : 400,
                          fontSize: '0.95rem',
                          color: isSelected ? 'primary.main' : 'text.primary'
                        }}
                      />
                    )}
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Logout Button */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Tooltip title={sidebarCollapsed ? 'Logout' : ''} placement="right">
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={sidebarCollapsed ? null : <LogoutIcon />}
            onClick={handleLogout}
            sx={{
              py: 1.5,
              justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
              borderRadius: 0,
              minWidth: sidebarCollapsed ? 'auto' : undefined,
            }}
          >
            {sidebarCollapsed ? <LogoutIcon /> : 'Logout'}
          </Button>
        </Tooltip>
      </Box>
    </Box>
  );

  const stats = [
    {
      title: 'Total Users',
      value: users.length,
      icon: <PeopleIcon sx={{ fontSize: { xs: 24, sm: 28 } }} />,
      color: theme.palette.primary.main,
      bgColor: theme.palette.primary.light,
    },
    {
      title: 'Total Events',
      value: analytics.reduce((sum, a) => sum + (a.count || 0), 0),
      icon: <BarChartIcon sx={{ fontSize: { xs: 24, sm: 28 } }} />,
      color: theme.palette.info.main,
      bgColor: theme.palette.info.light,
    },
    {
      title: 'Recent Activities',
      value: logs.length,
      icon: <TimelineIcon sx={{ fontSize: { xs: 24, sm: 28 } }} />,
      color: theme.palette.success.main,
      bgColor: theme.palette.success.light,
    },
  ];

  // Enhanced stats with dashboard data
  const enhancedStats = dashboardStats ? [
    {
      title: 'Total Users',
      value: dashboardStats.total_users || users.length,
      icon: <PeopleIcon sx={{ fontSize: 28 }} />,
      color: theme.palette.primary.main,
      bgColor: theme.palette.primary.light,
    },
    {
      title: 'Total Courses',
      value: dashboardStats.total_courses || 0,
      icon: <SchoolIcon sx={{ fontSize: 28 }} />,
      color: theme.palette.secondary.main,
      bgColor: theme.palette.secondary.light,
    },
    {
      title: 'Total Revenue',
      value: `$${(dashboardStats.total_revenue || 0).toLocaleString()}`,
      icon: <PaymentIcon sx={{ fontSize: 28 }} />,
      color: theme.palette.success.main,
      bgColor: theme.palette.success.light,
    },
    {
      title: 'New Users (30d)',
      value: dashboardStats.new_users_30d || 0,
      icon: <TrendingUpIcon sx={{ fontSize: 28 }} />,
      color: theme.palette.info.main,
      bgColor: theme.palette.info.light,
    },
    {
      title: 'Pending Instructors',
      value: dashboardStats.pending_instructors || 0,
      icon: <PersonIcon sx={{ fontSize: 28 }} />,
      color: theme.palette.error.main,
      bgColor: theme.palette.error.light,
    },
  ] : stats;

  const renderDashboard = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Dashboard Overview
        </Typography>
        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          onClick={fetchData}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Enhanced Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {enhancedStats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
                  {stat.title}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleViewChange('courses')}
            >
              Add Course
            </Button>
            <Button
              variant="outlined"
              startIcon={<PersonIcon />}
              onClick={() => handleViewChange('instructors')}
            >
              Review Instructors
            </Button>
            <Button
              variant="outlined"
              startIcon={<AssessmentIcon />}
              onClick={() => handleViewChange('reports')}
            >
              Generate Report
            </Button>
            <Button
              variant="outlined"
              startIcon={<SettingsIcon />}
              onClick={() => handleViewChange('settings')}
            >
              Site Settings
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Revenue Trends Chart */}
      {revenueTrends.length > 0 && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Revenue Trends (Last 30 Days)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueTrends}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <RechartsTooltip />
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
        </Grid>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Recent Users
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.slice(0, 5).map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.full_name || user.email}</TableCell>
                        <TableCell>
                          <Chip label={user.role} size="small" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.is_active ? 'Active' : 'Inactive'}
                            size="small"
                            color={user.is_active ? 'success' : 'default'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Button
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => handleViewChange('users')}
              >
                View All Users
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Recent Activity
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Event</TableCell>
                      <TableCell>Method</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {logs.slice(0, 5).map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{log.event_type}</TableCell>
                        <TableCell>
                          <Chip label={log.method} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.status_code}
                            size="small"
                            color={log.status_code < 400 ? 'success' : 'error'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Button
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => handleViewChange('logs')}
              >
                View All Logs
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Enrollments Widget */}
        {recentEnrollments.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Recent Enrollments
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>User</TableCell>
                        <TableCell>Course</TableCell>
                        <TableCell>Enrolled At</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentEnrollments.map((enrollment, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{enrollment.user_email || enrollment.user_name || 'N/A'}</TableCell>
                          <TableCell>{enrollment.course_title || 'N/A'}</TableCell>
                          <TableCell>
                            {enrollment.enrolled_at 
                              ? new Date(enrollment.enrolled_at).toLocaleDateString()
                              : 'N/A'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={enrollment.status || 'active'}
                              size="small"
                              color={enrollment.status === 'completed' ? 'success' : 'primary'}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );

  const renderUserManagement = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Management
        </Typography>
        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          onClick={fetchData}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={userManagementTab}
          onChange={(e, newValue) => setUserManagementTab(newValue)}
          aria-label="management tabs"
        >
          <Tab icon={<PeopleIcon />} iconPosition="start" label="Users" />
          <Tab icon={<SecurityIcon />} iconPosition="start" label="Permissions" />
        </Tabs>
      </Box>

      {userManagementTab === 0 && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button
              startIcon={<AddIcon />}
              variant="contained"
              onClick={() => setCreateDialogOpen(true)}
            >
              Create User
            </Button>
          </Box>
          <Card>
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Joined</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 32, height: 32 }}>
                              {u.full_name?.[0] || u.email[0]}
                            </Avatar>
                            <Typography variant="body2">{u.full_name || 'N/A'}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={u.role}
                            size="small"
                            color={
                              u.role === 'admin'
                                ? 'error'
                                : u.role === 'instructor'
                                ? 'warning'
                                : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={u.is_active ? 'Active' : 'Inactive'}
                            size="small"
                            color={u.is_active ? 'success' : 'default'}
                            icon={u.is_active ? <CheckCircleIcon /> : <BlockIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          {u.created_at
                            ? new Date(u.created_at).toLocaleDateString()
                            : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {/* Actions: three-dot menu */}
                          <ActionsMenu
                            user={u}
                            onManagePermissions={() => handleOpenPermissions(u)}
                            onEdit={() => handleEditUser(u)}
                            onToggleStatus={() => handleToggleStatus(u)}
                            onDelete={() => handleDeleteUser(u.id)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      )}

      {userManagementTab === 1 && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button
              startIcon={<AddIcon />}
              variant="contained"
              onClick={() => setCreatePermissionDialogOpen(true)}
            >
              Create Permission
            </Button>
          </Box>
          <Card>
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Code</TableCell>
                      <TableCell>Resource</TableCell>
                      <TableCell>Action</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allPermissions.map((perm) => (
                      <TableRow key={perm.id}>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {perm.name}
                            </Typography>
                            {perm.description && (
                              <Typography variant="caption" color="text.secondary">
                                {perm.description}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={perm.code} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip label={perm.resource} size="small" color="info" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={perm.action}
                            size="small"
                            color={
                              perm.action === 'create' ? 'success' :
                              perm.action === 'read' ? 'info' :
                              perm.action === 'update' ? 'warning' :
                              perm.action === 'delete' ? 'error' : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={perm.is_active ? 'Active' : 'Inactive'}
                            size="small"
                            color={perm.is_active ? 'success' : 'default'}
                            icon={perm.is_active ? <CheckCircleIcon /> : <BlockIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Edit Permission">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleEditPermission(perm)}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={perm.is_active ? 'Deactivate' : 'Activate'}>
                              <IconButton
                                size="small"
                                color={perm.is_active ? 'warning' : 'success'}
                                onClick={() => handleTogglePermissionStatus(perm)}
                              >
                                {perm.is_active ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Permission">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeletePermission(perm.id)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {allPermissions.length === 0 && !loading && (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary">
                    No permissions found. Create your first permission to get started.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );

  // Actions Menu component for user rows
  const ActionsMenu = ({ user, onManagePermissions, onEdit, onToggleStatus, onDelete }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);
    const handleOpen = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);

    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Tooltip title="Actions">
          <IconButton
            size="small"
            onClick={handleOpen}
            sx={{
              borderRadius: 2,
            }}
          >
            <MoreVertIcon />
          </IconButton>
        </Tooltip>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            elevation: 3,
            sx: { borderRadius: 2, minWidth: 200 }
          }}
        >
          <MenuItem onClick={() => { handleClose(); onManagePermissions?.(); }}>
            <ListItemIcon>
              <LockIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Manage Permissions" />
          </MenuItem>
          <MenuItem onClick={() => { handleClose(); onEdit?.(); }}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Edit User" />
          </MenuItem>
          <MenuItem onClick={() => { handleClose(); onToggleStatus?.(); }}>
            <ListItemIcon>
              {user.is_active ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
            </ListItemIcon>
            <ListItemText primary={user.is_active ? 'Deactivate' : 'Activate'} />
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => { handleClose(); onDelete?.(); }} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText primary="Delete User" />
          </MenuItem>
        </Menu>
      </Box>
    );
  };

  const renderAnalytics = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Analytics & API Usage
        </Typography>
        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          onClick={fetchData}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={analyticsTab}
          onChange={(e, newValue) => setAnalyticsTab(newValue)}
          aria-label="analytics tabs"
        >
          <Tab icon={<BarChartIcon />} iconPosition="start" label="Overview" />
          <Tab icon={<ApiIcon />} iconPosition="start" label="API Usage" />
          <Tab icon={<SpeedIcon />} iconPosition="start" label="Performance" />
          <Tab icon={<ErrorIcon />} iconPosition="start" label="Errors" />
          <Tab icon={<ArticleIcon />} iconPosition="start" label="Blog Analytics" />
        </Tabs>
      </Box>

      {/* Overview Tab */}
      {analyticsTab === 0 && (
        <Box>
          {/* Summary Cards */}
          {apiSummary && (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`, color: 'white' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>Total Requests</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>{apiSummary.total_requests?.toLocaleString() || 0}</Typography>
                      </Box>
                      <ApiIcon sx={{ fontSize: 48, opacity: 0.5 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`, color: 'white' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>Unique Endpoints</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>{apiSummary.total_unique_endpoints || 0}</Typography>
                      </Box>
                      <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.5 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`, color: 'white' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>Avg Response Time</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>{apiSummary.avg_response_time || 0}ms</Typography>
                      </Box>
                      <AccessTimeIcon sx={{ fontSize: 48, opacity: 0.5 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ background: `linear-gradient(135deg, ${apiSummary?.error_rate > 5 ? theme.palette.error.main : theme.palette.warning.main} 0%, ${apiSummary?.error_rate > 5 ? theme.palette.error.dark : theme.palette.warning.dark} 100%)`, color: 'white' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>Error Rate</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>{apiSummary.error_rate || 0}%</Typography>
                      </Box>
                      <ErrorIcon sx={{ fontSize: 48, opacity: 0.5 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Request Stats */}
          {apiSummary && (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="text.secondary">Today</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>{apiSummary.requests_today?.toLocaleString() || 0}</Typography>
                    <Typography variant="body2" color="text.secondary">requests</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="text.secondary">This Week</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>{apiSummary.requests_this_week?.toLocaleString() || 0}</Typography>
                    <Typography variant="body2" color="text.secondary">requests</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="text.secondary">This Month</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>{apiSummary.requests_this_month?.toLocaleString() || 0}</Typography>
                    <Typography variant="body2" color="text.secondary">requests</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Time Series Chart */}
          {timeSeries.length > 0 && (
            <Card sx={{ mb: 4 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>API Usage Trend (Last 30 Days)</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Area type="monotone" dataKey="total_calls" name="Total Calls" stroke={theme.palette.primary.main} fill={theme.palette.primary.light} fillOpacity={0.6} />
                    <Area type="monotone" dataKey="error_count" name="Errors" stroke={theme.palette.error.main} fill={theme.palette.error.light} fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Method Distribution & Status Codes */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Requests by HTTP Method</Typography>
                  {apiByMethod.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={apiByMethod}
                          dataKey="count"
                          nameKey="method"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={({ method, percentage }) => `${method} (${percentage}%)`}
                        >
                          {apiByMethod.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={METHOD_COLORS[entry.method] || CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <Typography color="text.secondary" textAlign="center">No data available</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Status Code Distribution</Typography>
                  {statusCodes.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={statusCodes}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="status_code" />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey="count" name="Count">
                          {statusCodes.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={
                                entry.status_code < 300 ? theme.palette.success.main :
                                entry.status_code < 400 ? theme.palette.info.main :
                                entry.status_code < 500 ? theme.palette.warning.main :
                                theme.palette.error.main
                              } 
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Typography color="text.secondary" textAlign="center">No data available</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Event Types */}
          {analytics.length > 0 && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Event Types</Typography>
                <Grid container spacing={2}>
                  {analytics.map((stat, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="subtitle2" color="text.secondary">{stat.event_type || stat.name}</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>{stat.count || 0}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {/* API Usage Tab */}
      {analyticsTab === 1 && (
        <Box>
          <Grid container spacing={3}>
            {/* Top 10 APIs */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <TrendingUpIcon color="success" />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>Top 10 Most Used APIs</Typography>
                  </Box>
                  {topApis.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>Endpoint</TableCell>
                            <TableCell>Method</TableCell>
                            <TableCell align="right">Calls</TableCell>
                            <TableCell align="right">Avg Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {topApis.map((api, index) => (
                            <TableRow key={index}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                <Tooltip title={api.endpoint}>
                                  <span>{api.endpoint}</span>
                                </Tooltip>
                              </TableCell>
                              <TableCell>
                                <Chip label={api.method} size="small" sx={{ bgcolor: METHOD_COLORS[api.method], color: 'white' }} />
                              </TableCell>
                              <TableCell align="right">{api.call_count?.toLocaleString()}</TableCell>
                              <TableCell align="right">{api.avg_response_time}ms</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography color="text.secondary" textAlign="center">No data available</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Least Used APIs */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <TrendingDownIcon color="warning" />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>Top 10 Least Used APIs</Typography>
                  </Box>
                  {leastUsedApis.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>Endpoint</TableCell>
                            <TableCell>Method</TableCell>
                            <TableCell align="right">Calls</TableCell>
                            <TableCell align="right">Avg Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {leastUsedApis.map((api, index) => (
                            <TableRow key={index}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                <Tooltip title={api.endpoint}>
                                  <span>{api.endpoint}</span>
                                </Tooltip>
                              </TableCell>
                              <TableCell>
                                <Chip label={api.method} size="small" sx={{ bgcolor: METHOD_COLORS[api.method], color: 'white' }} />
                              </TableCell>
                              <TableCell align="right">{api.call_count?.toLocaleString()}</TableCell>
                              <TableCell align="right">{api.avg_response_time}ms</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography color="text.secondary" textAlign="center">No data available</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Hourly Usage Pattern */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Hourly Usage Pattern</Typography>
              {hourlyPattern.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={hourlyPattern}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour_label" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Bar dataKey="count" name="Requests" fill={theme.palette.primary.main} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Typography color="text.secondary" textAlign="center">No data available</Typography>
              )}
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Performance Tab */}
      {analyticsTab === 2 && (
        <Box>
          {/* Response Time Distribution */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Response Time Distribution</Typography>
                  {responseTimeDistribution.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={responseTimeDistribution}
                            dataKey="count"
                            nameKey="range_label"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={({ range_label, percentage }) => `${range_label} (${percentage}%)`}
                          >
                            {responseTimeDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <Box sx={{ mt: 2 }}>
                        {responseTimeDistribution.map((item, index) => (
                          <Box key={index} sx={{ mb: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="body2">{item.range_label}</Typography>
                              <Typography variant="body2">{item.count} ({item.percentage}%)</Typography>
                            </Box>
                            <LinearProgress 
                              variant="determinate" 
                              value={item.percentage} 
                              sx={{ 
                                height: 8, 
                                borderRadius: 4,
                                bgcolor: 'grey.200',
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: CHART_COLORS[index % CHART_COLORS.length]
                                }
                              }} 
                            />
                          </Box>
                        ))}
                      </Box>
                    </>
                  ) : (
                    <Typography color="text.secondary" textAlign="center">No data available</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Slowest APIs */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <SpeedIcon color="warning" />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>Slowest APIs</Typography>
                  </Box>
                  {slowestApis.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Endpoint</TableCell>
                            <TableCell>Method</TableCell>
                            <TableCell align="right">Avg</TableCell>
                            <TableCell align="right">Min</TableCell>
                            <TableCell align="right">Max</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {slowestApis.map((api, index) => (
                            <TableRow key={index}>
                              <TableCell sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                <Tooltip title={api.endpoint}>
                                  <span>{api.endpoint}</span>
                                </Tooltip>
                              </TableCell>
                              <TableCell>
                                <Chip label={api.method} size="small" sx={{ bgcolor: METHOD_COLORS[api.method], color: 'white' }} />
                              </TableCell>
                              <TableCell align="right">
                                <Typography color={api.avg_response_time > 1000 ? 'error' : 'inherit'}>
                                  {api.avg_response_time}ms
                                </Typography>
                              </TableCell>
                              <TableCell align="right">{api.min_response_time}ms</TableCell>
                              <TableCell align="right">{api.max_response_time}ms</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography color="text.secondary" textAlign="center">No data available</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Average Response Time Trend */}
          {timeSeries.length > 0 && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Response Time Trend</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="avg_response_time" name="Avg Response Time (ms)" stroke={theme.palette.info.main} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {/* Errors Tab */}
      {analyticsTab === 3 && (
        <Box>
          {/* Error Summary */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: theme.palette.error.light }}>
                <CardContent>
                  <Typography variant="h6" color="error.dark">Total Errors</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'error.dark' }}>
                    {errorApis.reduce((sum, api) => sum + (api.error_count || 0), 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary">APIs with Errors</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>{errorApis.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary">Avg Error Rate</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {errorApis.length > 0 
                      ? (errorApis.reduce((sum, api) => sum + (api.error_rate || 0), 0) / errorApis.length).toFixed(1) 
                      : 0}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* APIs with Errors */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <ErrorIcon color="error" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>APIs with Highest Error Rates</Typography>
              </Box>
              {errorApis.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Endpoint</TableCell>
                        <TableCell>Method</TableCell>
                        <TableCell align="right">Total Calls</TableCell>
                        <TableCell align="right">Error Count</TableCell>
                        <TableCell align="right">Error Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {errorApis.map((api, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            <Tooltip title={api.endpoint}>
                              <span>{api.endpoint}</span>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <Chip label={api.method} size="small" sx={{ bgcolor: METHOD_COLORS[api.method], color: 'white' }} />
                          </TableCell>
                          <TableCell align="right">{api.total_calls?.toLocaleString()}</TableCell>
                          <TableCell align="right">
                            <Chip 
                              label={api.error_count} 
                              size="small" 
                              color="error" 
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
                              <LinearProgress 
                                variant="determinate" 
                                value={Math.min(api.error_rate, 100)} 
                                sx={{ 
                                  width: 60, 
                                  height: 8, 
                                  borderRadius: 4,
                                  bgcolor: 'grey.200',
                                  '& .MuiLinearProgress-bar': {
                                    bgcolor: api.error_rate > 50 ? theme.palette.error.main : 
                                            api.error_rate > 20 ? theme.palette.warning.main : 
                                            theme.palette.success.main
                                  }
                                }} 
                              />
                              <Typography 
                                variant="body2" 
                                color={api.error_rate > 50 ? 'error' : api.error_rate > 20 ? 'warning.main' : 'text.primary'}
                                sx={{ fontWeight: 600, minWidth: 45 }}
                              >
                                {api.error_rate}%
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" color="success.main">No API Errors Found!</Typography>
                  <Typography color="text.secondary">All your APIs are running smoothly.</Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Error Trend */}
          {timeSeries.length > 0 && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Error Trend (Last 30 Days)</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Area type="monotone" dataKey="error_count" name="Errors" stroke={theme.palette.error.main} fill={theme.palette.error.light} fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {/* Blog Analytics Tab */}
      {analyticsTab === 4 && (
        <BlogAnalytics />
      )}
    </Box>
  );

  const renderBlogManagement = () => {
    return (
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Blog Management
        </Typography>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs
            value={blogTab}
            onChange={(e, newValue) => setBlogTab(newValue)}
            aria-label="blog management tabs"
          >
            <Tab icon={<ArticleIcon />} iconPosition="start" label="Posts" />
            <Tab icon={<CategoryIcon />} iconPosition="start" label="Categories" />
            <Tab icon={<LocalOfferIcon />} iconPosition="start" label="Tags" />
            <Tab icon={<PhotoLibraryIcon />} iconPosition="start" label="Media Library" />
            <Tab icon={<EmailIcon />} iconPosition="start" label="Newsletter" />
          </Tabs>
        </Box>

        {blogTab === 0 && <BlogManagement initialTab={0} embedded />}
        {blogTab === 1 && <BlogManagement initialTab={1} embedded />}
        {blogTab === 2 && <BlogManagement initialTab={2} embedded />}
        {blogTab === 3 && <MediaLibrary />}
        {blogTab === 4 && <NewsletterManagement />}
      </Box>
    );
  };

  const renderActivityLogs = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Activity Logs
        </Typography>
        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          onClick={fetchData}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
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
                  <TableRow key={log.id}>
                    <TableCell>
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Chip label={log.event_type} size="small" />
                    </TableCell>
                    <TableCell>{log.user_id || 'N/A'}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {log.endpoint}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={log.method} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={log.status_code}
                        size="small"
                        color={
                          log.status_code < 300
                            ? 'success'
                            : log.status_code < 400
                            ? 'info'
                            : log.status_code < 500
                            ? 'warning'
                            : 'error'
                        }
                      />
                    </TableCell>
                    <TableCell>{log.ip_address || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {logs.length === 0 && !loading && (
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="body1" color="text.secondary" textAlign="center">
              No activity logs available
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH}px)` },
          ml: { sm: `${sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find((item) => item.id === selectedView)?.label || 'Dashboard'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">{user?.email}</Typography>
            <Avatar sx={{ width: 32, height: 32 }}>
              {user?.email?.[0]?.toUpperCase()}
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH,
              borderRight: (theme) => `1px solid ${theme.palette.divider}`,
              backgroundColor: 'background.paper',
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH,
              borderRight: (theme) => `1px solid ${theme.palette.divider}`,
              backgroundColor: 'background.paper',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH}px)` },
          backgroundColor: theme.palette.background.default,
          minHeight: '100vh',
        }}
      >
        <Toolbar />
        <Container maxWidth="xl">
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {selectedView === 'dashboard' && renderDashboard()}
              {selectedView === 'users' && <UsersHub section={selectedSubView || 'all-users'} />}
              {selectedView === 'content' && <ContentHub section={selectedSubView || 'courses'} />}
              {selectedView === 'commerce' && <CommerceHub section={selectedSubView || 'orders'} />}
              {selectedView === 'analytics' && <AnalyticsHub section={selectedSubView || 'api-analytics'} />}
              {selectedView === 'marketing' && <MarketingHub section={selectedSubView || 'newsletter'} />}
              {selectedView === 'settings' && <SettingsPage section={selectedSubView || 'site'} />}
            </>
          )}
        </Container>
      </Box>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Full Name"
              value={editFormData.full_name}
              onChange={(e) =>
                setEditFormData({ ...editFormData, full_name: e.target.value })
              }
              fullWidth
            />
            <TextField
              label="Email"
              value={editFormData.email}
              onChange={(e) =>
                setEditFormData({ ...editFormData, email: e.target.value })
              }
              fullWidth
              type="email"
            />
            <TextField
              select
              label="Role"
              value={editFormData.role}
              onChange={(e) =>
                setEditFormData({ ...editFormData, role: e.target.value })
              }
              fullWidth
            >
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="instructor">Instructor</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>
            <TextField
              select
              label="Status"
              value={editFormData.is_active}
              onChange={(e) =>
                setEditFormData({ ...editFormData, is_active: e.target.value === 'true' })
              }
              fullWidth
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveUser} variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New User</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Full Name"
              value={createFormData.full_name}
              onChange={(e) =>
                setCreateFormData({ ...createFormData, full_name: e.target.value })
              }
              fullWidth
              required
            />
            <TextField
              label="Email"
              value={createFormData.email}
              onChange={(e) =>
                setCreateFormData({ ...createFormData, email: e.target.value })
              }
              fullWidth
              type="email"
              required
            />
            <TextField
              label="Password"
              value={createFormData.password}
              onChange={(e) =>
                setCreateFormData({ ...createFormData, password: e.target.value })
              }
              fullWidth
              type="password"
              required
              helperText="Minimum 8 characters"
            />
            <TextField
              select
              label="Role"
              value={createFormData.role}
              onChange={(e) =>
                setCreateFormData({ ...createFormData, role: e.target.value })
              }
              fullWidth
            >
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="instructor">Instructor</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>
            <TextField
              select
              label="Status"
              value={createFormData.is_active}
              onChange={(e) =>
                setCreateFormData({ ...createFormData, is_active: e.target.value === 'true' })
              }
              fullWidth
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateUser} variant="contained" color="primary">
            Create User
          </Button>
        </DialogActions>
      </Dialog>

      {/* Permissions Management Dialog */}
      <Dialog open={permissionsDialogOpen} onClose={() => setPermissionsDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Manage Permissions - {selectedUser?.full_name || selectedUser?.email}
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Toggle permissions for this user. Role-based permissions are shown with a badge.
          </Alert>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Permission</TableCell>
                  <TableCell>Resource</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell align="center">Granted</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allPermissions.map((permission) => {
                  const userPerm = userPermissions.find(
                    (up) => up.permission.id === permission.id
                  );
                  const isGranted = userPerm?.is_granted || false;
                  const source = userPerm?.source || 'none';

                  return (
                    <TableRow key={permission.id}>
                      <TableCell>{permission.name}</TableCell>
                      <TableCell>
                        <Chip label={permission.resource} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>{permission.action}</TableCell>
                      <TableCell>
                        <Chip
                          label={source}
                          size="small"
                          color={source === 'role' ? 'primary' : source === 'override' ? 'secondary' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          color={isGranted ? 'success' : 'default'}
                          onClick={() => handleTogglePermission(permission.id, isGranted)}
                        >
                          {isGranted ? <CheckCircleIcon /> : <BlockIcon />}
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPermissionsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this user? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmDeleteUser} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Permission Dialog */}
      <Dialog open={createPermissionDialogOpen} onClose={() => setCreatePermissionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Permission</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Name"
              value={createPermissionFormData.name}
              onChange={(e) =>
                setCreatePermissionFormData({ ...createPermissionFormData, name: e.target.value })
              }
              fullWidth
              required
              helperText="Human-readable permission name"
            />
            <TextField
              label="Code"
              value={createPermissionFormData.code}
              onChange={(e) =>
                setCreatePermissionFormData({ ...createPermissionFormData, code: e.target.value.toLowerCase().replace(/\s/g, '_') })
              }
              fullWidth
              required
              helperText="Unique permission code (e.g., users_create)"
            />
            <TextField
              label="Description"
              value={createPermissionFormData.description}
              onChange={(e) =>
                setCreatePermissionFormData({ ...createPermissionFormData, description: e.target.value })
              }
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              select
              label="Resource"
              value={createPermissionFormData.resource}
              onChange={(e) =>
                setCreatePermissionFormData({ ...createPermissionFormData, resource: e.target.value })
              }
              fullWidth
              required
            >
              <MenuItem value="users">Users</MenuItem>
              <MenuItem value="courses">Courses</MenuItem>
              <MenuItem value="enrollments">Enrollments</MenuItem>
              <MenuItem value="analytics">Analytics</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="content">Content</MenuItem>
              <MenuItem value="settings">Settings</MenuItem>
            </TextField>
            <TextField
              select
              label="Action"
              value={createPermissionFormData.action}
              onChange={(e) =>
                setCreatePermissionFormData({ ...createPermissionFormData, action: e.target.value })
              }
              fullWidth
              required
            >
              <MenuItem value="create">Create</MenuItem>
              <MenuItem value="read">Read</MenuItem>
              <MenuItem value="update">Update</MenuItem>
              <MenuItem value="delete">Delete</MenuItem>
              <MenuItem value="manage">Manage</MenuItem>
            </TextField>
            <TextField
              select
              label="Status"
              value={createPermissionFormData.is_active}
              onChange={(e) =>
                setCreatePermissionFormData({ ...createPermissionFormData, is_active: e.target.value === 'true' })
              }
              fullWidth
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreatePermissionDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreatePermission} variant="contained" color="primary">
            Create Permission
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Permission Dialog */}
      <Dialog open={editPermissionDialogOpen} onClose={() => setEditPermissionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Permission</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Name"
              value={editPermissionFormData.name}
              onChange={(e) =>
                setEditPermissionFormData({ ...editPermissionFormData, name: e.target.value })
              }
              fullWidth
            />
            <TextField
              label="Code"
              value={editPermissionFormData.code}
              onChange={(e) =>
                setEditPermissionFormData({ ...editPermissionFormData, code: e.target.value.toLowerCase().replace(/\s/g, '_') })
              }
              fullWidth
            />
            <TextField
              label="Description"
              value={editPermissionFormData.description}
              onChange={(e) =>
                setEditPermissionFormData({ ...editPermissionFormData, description: e.target.value })
              }
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              select
              label="Resource"
              value={editPermissionFormData.resource}
              onChange={(e) =>
                setEditPermissionFormData({ ...editPermissionFormData, resource: e.target.value })
              }
              fullWidth
            >
              <MenuItem value="users">Users</MenuItem>
              <MenuItem value="courses">Courses</MenuItem>
              <MenuItem value="enrollments">Enrollments</MenuItem>
              <MenuItem value="analytics">Analytics</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="content">Content</MenuItem>
              <MenuItem value="settings">Settings</MenuItem>
            </TextField>
            <TextField
              select
              label="Action"
              value={editPermissionFormData.action}
              onChange={(e) =>
                setEditPermissionFormData({ ...editPermissionFormData, action: e.target.value })
              }
              fullWidth
            >
              <MenuItem value="create">Create</MenuItem>
              <MenuItem value="read">Read</MenuItem>
              <MenuItem value="update">Update</MenuItem>
              <MenuItem value="delete">Delete</MenuItem>
              <MenuItem value="manage">Manage</MenuItem>
            </TextField>
            <TextField
              select
              label="Status"
              value={editPermissionFormData.is_active}
              onChange={(e) =>
                setEditPermissionFormData({ ...editPermissionFormData, is_active: e.target.value === 'true' })
              }
              fullWidth
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditPermissionDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePermission} variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Permission Confirmation Dialog */}
      <Dialog
        open={deletePermissionDialogOpen}
        onClose={() => setDeletePermissionDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirm Delete Permission</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this permission? This will also remove it from all users and roles. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeletePermissionDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmDeletePermission} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;
