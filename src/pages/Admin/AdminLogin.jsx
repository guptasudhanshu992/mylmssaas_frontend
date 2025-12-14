/**
 * Admin Login Page
 * Protected admin authentication
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Container,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
  useTheme,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Stack,
  Link as MLink,
  Divider,
  Avatar,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useAuthContext } from '../../contexts/AuthContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient, { ApiError } from '../../services/apiClient';

const AdminLogin = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const { showSuccess, showError } = useSnackbar();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(true);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      console.log('[AdminLogin] Attempting login with:', formData.email);
      const response = await apiClient.adminLogin(formData.email, formData.password);
      console.log('[AdminLogin] Login response:', response);
      
      // Extract user data from response
      const userData = {
        id: response.user?.id,
        email: response.user?.email,
        username: response.user?.username,
        full_name: response.user?.full_name,
        role: response.user?.role,
        avatar_url: response.user?.avatar_url,
        is_verified: response.user?.is_verified,
        is_active: response.user?.is_active,
      };
      
      console.log('[AdminLogin] Extracted user data:', userData);

      // Store user in auth context
      login(userData);

      // Show success message
      showSuccess('Admin login successful!');

      // Navigate to admin dashboard
      navigate('/admin', { replace: true });
    } catch (err) {
      console.error('[AdminLogin] Login error:', err);
      console.error('[AdminLogin] Error details:', {
        message: err.message,
        status: err.status,
        code: err.code
      });
      
      if (err instanceof ApiError) {
        switch (err.status) {
          case 401:
            setError('Invalid email or password');
            showError('Invalid email or password');
            break;
          case 403:
            const msg403 = 'Access denied. Admin privileges required. Please use the regular login page.';
            setError(msg403);
            showError(msg403);
            break;
          case 429:
            setError('Too many login attempts. Please try again later.');
            showError('Too many login attempts. Please try again later.');
            break;
          default:
            const defaultMsg = err.message || 'Login failed. Please try again.';
            setError(defaultMsg);
            showError(defaultMsg);
        }
      } else {
        const errorMsg = 'An unexpected error occurred. Please try again.';
        setError(errorMsg);
        showError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.palette.background.default,
        py: { xs: 4, md: 8 },
        px: 2,
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={8}
          sx={{
            display: 'flex',
            borderRadius: 0,
            overflow: 'hidden',
            minHeight: { xs: 'auto', md: 520 },
          }}
        >
          {/* Left hero */}
          <Box
            sx={{
              flex: 1,
              display: { xs: 'none', md: 'flex' },
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              p: 6,
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
              color: 'primary.contrastText',
            }}
          >
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.12)', width: 64, height: 64, mb: 3 }}>
              <AdminPanelSettingsIcon sx={{ fontSize: 34, color: '#fff' }} />
            </Avatar>

            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
              Admin Portal
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.92, mb: 3, maxWidth: 420 }}>
              Secure administrator access. Manage users, content and site settings from a single control panel.
            </Typography>

            <Box sx={{ mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/')}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.18)' }}
              >
                Back to Site
              </Button>
            </Box>
          </Box>

          {/* Right form area */}
          <Box sx={{ flex: 1.05, p: { xs: 4, md: 6 }, bgcolor: 'background.paper' }}>
            <Box sx={{ maxWidth: 420, mx: 'auto' }}>
              <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Sign in
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  — Administrator access
                </Typography>
              </Stack>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  margin="normal"
                  autoComplete="email"
                  autoFocus
                  size="medium"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailOutlineIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  error={!!errors.password}
                  helperText={errors.password}
                  margin="normal"
                  autoComplete="current-password"
                  size="medium"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
                  <FormControlLabel
                    control={<Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} />}
                    label={<Typography variant="body2">Remember me</Typography>}
                  />
                  <MLink component="button" type="button" sx={{ fontSize: 13 }} onClick={() => navigate('/password-reset')}>Forgot?</MLink>
                </Stack>

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{ py: 1.5, mt: 3 }}
                >
                  {loading ? (
                    <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                      <CircularProgress color="inherit" size={20} thickness={5} />
                      <span>Signing in…</span>
                    </Stack>
                  ) : (
                    'Sign in'
                  )}
                </Button>
              </form>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary">
                  For development/demo: <strong>admin@lms.com</strong>
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default AdminLogin;
