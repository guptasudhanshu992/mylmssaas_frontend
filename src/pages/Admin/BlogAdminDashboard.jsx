/**
 * Blog Admin Dashboard
 * 
 * Centralized admin interface for managing all blog features.
 */

import React, { useState, useEffect } from 'react';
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
  Avatar,
  useTheme,
  CircularProgress
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ArticleIcon from '@mui/icons-material/Article';
import CategoryIcon from '@mui/icons-material/Category';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import PermMediaIcon from '@mui/icons-material/PermMedia';
import EmailIcon from '@mui/icons-material/Email';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuthContext } from '../../contexts/AuthContext';
import BlogManagement from './BlogManagement';
import CategoryManagement from './CategoryManagement';
import TagManagement from './TagManagement';
import MediaLibrary from './MediaLibrary';
import NewsletterManagement from './NewsletterManagement';
import BlogAnalytics from './BlogAnalytics';

const DRAWER_WIDTH = 260;

const BlogAdminDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedView, setSelectedView] = useState('posts');
  const [loading, setLoading] = useState(false);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/admin/login');
    }
  }, [isAuthenticated, user, navigate]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleViewChange = (view) => {
    setSelectedView(view);
    setMobileOpen(false);
  };

  const menuItems = [
    { id: 'posts', label: 'Posts', icon: <ArticleIcon /> },
    { id: 'categories', label: 'Categories', icon: <CategoryIcon /> },
    { id: 'tags', label: 'Tags', icon: <LocalOfferIcon /> },
    { id: 'media', label: 'Media Library', icon: <PermMediaIcon /> },
    { id: 'newsletter', label: 'Newsletter', icon: <EmailIcon /> },
    { id: 'analytics', label: 'Analytics', icon: <AnalyticsIcon /> },
  ];

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {/* Brand Header */}
      <Box sx={{ px: 3, py: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar 
          sx={{ 
            width: 40, 
            height: 40, 
            bgcolor: 'secondary.main', 
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        >
          B
        </Avatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, letterSpacing: 0.5, color: 'text.primary' }}>
            BLOG ADMIN
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
            Content Management
          </Typography>
        </Box>
      </Box>
      
      <Divider />

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 2 }}>
        <List disablePadding>
          <ListItem disablePadding sx={{ display: 'block', mb: 2 }}>
            <ListItemButton
              onClick={() => navigate('/admin/dashboard')}
              sx={{
                py: 1.5,
                px: 3,
                color: 'text.secondary',
                '&:hover': {
                  bgcolor: 'action.hover',
                  color: 'primary.main'
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                <ArrowBackIcon />
              </ListItemIcon>
              <ListItemText primary="Back to Main" />
            </ListItemButton>
          </ListItem>

          {menuItems.map((item) => {
            const isSelected = selectedView === item.id;
            return (
              <ListItem key={item.id} disablePadding sx={{ display: 'block' }}>
                <ListItemButton
                  selected={isSelected}
                  onClick={() => handleViewChange(item.id)}
                  sx={{
                    py: 1.5,
                    px: 3,
                    borderLeft: isSelected ? '4px solid' : '4px solid transparent',
                    borderColor: isSelected ? 'secondary.main' : 'transparent',
                    '&.Mui-selected': {
                      bgcolor: (theme) => theme.palette.secondary.main + '15',
                      '&:hover': {
                        bgcolor: (theme) => theme.palette.secondary.main + '25',
                      },
                    },
                    '&:hover': {
                      bgcolor: (theme) => theme.palette.action.hover,
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 40,
                      color: isSelected ? 'secondary.main' : 'text.secondary',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ 
                      fontWeight: isSelected ? 600 : 400,
                      fontSize: '0.95rem',
                      color: isSelected ? 'secondary.main' : 'text.primary'
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );

  const renderContent = () => {
    switch (selectedView) {
      case 'posts':
        return <BlogManagement />;
      case 'categories':
        return <CategoryManagement />;
      case 'tags':
        return <TagManagement />;
      case 'media':
        return <MediaLibrary open={true} selectionMode={false} />;
      case 'newsletter':
        return <NewsletterManagement />;
      case 'analytics':
        return <BlogAnalytics />;
      default:
        return <BlogManagement />;
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { sm: `${DRAWER_WIDTH}px` },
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
            {menuItems.find((item) => item.id === selectedView)?.label || 'Posts'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">{user?.email}</Typography>
            <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.primary.main }}>
              {user?.email?.[0]?.toUpperCase()}
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: DRAWER_WIDTH,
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
              width: DRAWER_WIDTH,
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
          width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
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
            renderContent()
          )}
        </Container>
      </Box>
    </Box>
  );
};

export default BlogAdminDashboard;
