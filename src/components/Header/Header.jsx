/**
 * Header Component
 * Responsive navigation bar with AppBar, drawer for mobile
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Box,
  Container,
  useTheme,
  useMediaQuery,
  Menu,
  MenuItem,
  Avatar,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import LoginIcon from '@mui/icons-material/Login';
import DashboardIcon from '@mui/icons-material/Dashboard';
import Badge from '@mui/material/Badge';
import { useAuthContext } from '../../contexts/AuthContext';
import { useCartStore } from '../../store/cartStore';

const navLinks = [
  { title: 'Home', path: '/' },
  { title: 'Courses', path: '/courses' },
  { title: 'Blog', path: '/blog' },
  { title: 'About', path: '/about' },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthContext();
  
  // Cart and wishlist state
  const { getCartCount, getWishlistCount, fetchCart, fetchWishlist } = useCartStore();
  const cartCount = getCartCount();
  const wishlistCount = getWishlistCount();

  // Fetch cart and wishlist when authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
      fetchWishlist();
    }
  }, [isAuthenticated, fetchCart, fetchWishlist]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleProfileMenuClose();
    navigate('/');
  };

  const handleProfileClick = () => {
    handleProfileMenuClose();
    navigate('/profile');
  };

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  const drawer = (
    <Box sx={{ width: 250 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          p: 2,
        }}
      >
        <IconButton onClick={handleDrawerToggle}>
          <CloseIcon />
        </IconButton>
      </Box>
      <List>
        {navLinks.map((item) => (
          <ListItem key={item.title} disablePadding>
            <ListItemButton
              component={Link}
              to={item.path}
              onClick={handleDrawerToggle}
              selected={isActivePath(item.path)}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark,
                  },
                },
              }}
            >
              <ListItemText primary={item.title} />
            </ListItemButton>
          </ListItem>
        ))}
        {isAuthenticated ? (
          <>
            {/* Cart and Wishlist for mobile */}
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to="/wishlist"
                onClick={handleDrawerToggle}
                sx={{
                  mt: 2,
                  mx: 2,
                  borderRadius: 1,
                }}
              >
                <Badge badgeContent={wishlistCount} color="error" max={99} sx={{ mr: 1 }}>
                  <FavoriteIcon />
                </Badge>
                <ListItemText primary="Wishlist" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to="/cart"
                onClick={handleDrawerToggle}
                sx={{
                  mx: 2,
                  borderRadius: 1,
                }}
              >
                <Badge badgeContent={cartCount} color="primary" max={99} sx={{ mr: 1 }}>
                  <ShoppingCartIcon />
                </Badge>
                <ListItemText primary="Cart" />
              </ListItemButton>
            </ListItem>
            <Divider sx={{ my: 1, mx: 2 }} />
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to="/profile"
                onClick={handleDrawerToggle}
                sx={{
                  mx: 2,
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: 'rgba(30, 58, 138, 0.08)',
                  },
                }}
              >
                <AccountCircleIcon sx={{ mr: 1 }} />
                <ListItemText primary="Profile" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => {
                  handleDrawerToggle();
                  handleLogout();
                }}
                sx={{
                  mt: 1,
                  mx: 2,
                  borderRadius: 1,
                  backgroundColor: theme.palette.error.main,
                  color: 'white',
                  '&:hover': {
                    backgroundColor: theme.palette.error.dark,
                  },
                }}
              >
                <LogoutIcon sx={{ mr: 1 }} />
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          </>
        ) : (
          <>
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to="/signup"
                onClick={handleDrawerToggle}
                sx={{
                  mt: 2,
                  mx: 2,
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: 'rgba(30, 58, 138, 0.08)',
                  },
                }}
              >
                <ListItemText primary="Get Started" sx={{ textAlign: 'center' }} />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to="/login"
                onClick={handleDrawerToggle}
                sx={{
                  mt: 1,
                  mx: 2,
                  borderRadius: 1,
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark,
                  },
                }}
              >
                <ListItemText primary="Login" sx={{ textAlign: 'center' }} />
              </ListItemButton>
            </ListItem>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="sticky" color="default" elevation={1}>
        <Container maxWidth="lg">
          <Toolbar disableGutters>
            {/* Logo */}
            <SchoolIcon
              sx={{
                display: 'flex',
                mr: 1,
                color: theme.palette.primary.main,
                fontSize: 32,
              }}
            />
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{
                flexGrow: isMobile ? 1 : 0,
                fontWeight: 700,
                color: theme.palette.primary.main,
                textDecoration: 'none',
                mr: 4,
              }}
            >
              {import.meta.env.VITE_APP_NAME || 'LMS Platform'}
            </Typography>

            {/* Desktop Navigation */}
            {!isMobile && (
              <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, justifyContent: 'center' }}>
                {navLinks.map((item) => (
                  <Box
                    key={item.title}
                    component={Link}
                    to={item.path}
                    sx={{
                      position: 'relative',
                      color: isActivePath(item.path)
                        ? theme.palette.primary.main
                        : theme.palette.text.primary,
                      fontWeight: isActivePath(item.path) ? 600 : 500,
                      px: 2,
                      py: 1,
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.02857em',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: isActivePath(item.path) ? '100%' : '0%',
                        height: '2px',
                        backgroundColor: theme.palette.primary.main,
                        transition: 'width 0.3s ease-in-out',
                      },
                      '&:hover': {
                        color: theme.palette.primary.main,
                        '&::after': {
                          width: '100%',
                        },
                      },
                    }}
                  >
                    {item.title}
                  </Box>
                ))}
              </Box>
            )}

            {/* Login/Profile Section (Desktop) */}
            {!isMobile && (
              <>
                {isAuthenticated ? (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {/* Wishlist Icon */}
                    <IconButton
                      component={Link}
                      to="/wishlist"
                      color="inherit"
                      sx={{ mr: 0.5 }}
                      aria-label="wishlist"
                    >
                      <Badge badgeContent={wishlistCount} color="error" max={99}>
                        <FavoriteIcon />
                      </Badge>
                    </IconButton>
                    
                    {/* Cart Icon */}
                    <IconButton
                      component={Link}
                      to="/cart"
                      color="inherit"
                      sx={{ mr: 1 }}
                      aria-label="cart"
                    >
                      <Badge badgeContent={cartCount} color="primary" max={99}>
                        <ShoppingCartIcon />
                      </Badge>
                    </IconButton>
                    
                    <Button
                      onClick={handleProfileMenuOpen}
                      endIcon={<KeyboardArrowDownIcon />}
                      sx={{
                        ml: 1,
                        color: theme.palette.text.primary,
                        textTransform: 'none',
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          mr: 1,
                          bgcolor: theme.palette.primary.main,
                        }}
                      >
                        {user?.full_name?.charAt(0).toUpperCase() || 'U'}
                      </Avatar>
                      {user?.full_name || 'User'}
                    </Button>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={handleProfileMenuClose}
                      onClick={handleProfileMenuClose}
                      PaperProps={{
                        elevation: 3,
                        sx: {
                          mt: 1.5,
                          minWidth: 200,
                          borderRadius: 1,
                        },
                      }}
                      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                      <MenuItem onClick={() => navigate('/dashboard')}>
                        <DashboardIcon sx={{ mr: 1.5, fontSize: 20 }} />
                        My Learning
                      </MenuItem>
                      <MenuItem onClick={handleProfileClick}>
                        <AccountCircleIcon sx={{ mr: 1.5, fontSize: 20 }} />
                        Profile
                      </MenuItem>
                      <Divider />
                      <MenuItem onClick={handleLogout}>
                        <LogoutIcon sx={{ mr: 1.5, fontSize: 20 }} />
                        Logout
                      </MenuItem>
                    </Menu>
                  </Box>
                ) : (
                  <>
                    <Button
                      component={Link}
                      to="/signup"
                      variant="outlined"
                      color="primary"
                      startIcon={<PersonAddIcon />}
                      sx={{ ml: 2 }}
                    >
                      Get Started
                    </Button>
                    <Button
                      component={Link}
                      to="/login"
                      variant="contained"
                      color="primary"
                      startIcon={<LoginIcon />}
                      sx={{ ml: 1 }}
                    >
                      Login
                    </Button>
                  </>
                )}
              </>
            )}

            {/* Mobile Menu Icon */}
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="end"
                onClick={handleDrawerToggle}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Header;
