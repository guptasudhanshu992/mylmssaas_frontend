/**
 * Login Page
 * Modern design with PageHeader and clean professional UI
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Link as MuiLink,
  Divider,
  Alert,
  InputAdornment,
  IconButton,
  useTheme,
  Paper,
  Stack,
  Grid,
  alpha,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LoginOutlinedIcon from '@mui/icons-material/LoginOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import { useAuthContext } from '../../contexts/AuthContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient, { ApiError } from '../../services/apiClient';
import PageHeader from '../../components/PageHeader';

const Login = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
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
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOAuthLogin = async (provider) => {
    try {
      setLoading(true);
      localStorage.setItem('oauth_provider', provider);
      const response = await apiClient.getOAuthLoginUrl(provider);
      if (response.auth_url) {
        window.location.href = response.auth_url;
      } else {
        throw new Error('Failed to get OAuth URL');
      }
    } catch (err) {
      console.error(`[Login] ${provider} OAuth error:`, err);
      showError(err.message || `Failed to connect with ${provider}`);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateForm()) return;
    setLoading(true);

    try {
      const response = await apiClient.login(
        formData.email.trim(),
        formData.password
      );
      const userData = response.user;
      if (login && userData) {
        login(userData);
      }
      showSuccess('Welcome back!');
      const from = location.state?.from || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      console.error('[Login] Authentication error:', err);
      if (err instanceof ApiError) {
        if (err.status === 401) {
          const errorMsg = 'Invalid email or password';
          setError(errorMsg);
          showError(errorMsg);
        } else if (err.status === 429) {
          const errorMsg = 'Too many attempts. Please try again later.';
          setError(errorMsg);
          showError(errorMsg);
        } else {
          const errorMsg = err.message || 'Login failed';
          setError(errorMsg);
          showError(errorMsg);
        }
      } else {
        const errorMsg = 'Network error. Please check your connection.';
        setError(errorMsg);
        showError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <SchoolOutlinedIcon />,
      title: 'Access All Courses',
      description: 'Unlimited access to 500+ premium courses'
    },
    {
      icon: <VerifiedUserOutlinedIcon />,
      title: 'Verified Certificates',
      description: 'Earn industry-recognized certificates'
    },
    {
      icon: <DevicesOutlinedIcon />,
      title: 'Learn Anywhere',
      description: 'Access on desktop, tablet, or mobile'
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: theme.palette.background.default }}>
      <PageHeader
        title="Welcome Back"
        subtitle="Sign in to continue your learning journey"
        breadcrumbs={[{ label: 'Login' }]}
        variant="auth"
        compact
      />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={6} alignItems="flex-start">
          {/* Left Side - Form */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                borderRadius: 1.5,
                backgroundColor: theme.palette.background.paper,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                Sign in to your account
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Enter your credentials to access your dashboard
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <Stack spacing={2.5}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={!!errors.email}
                    helperText={errors.email}
                    placeholder="name@example.com"
                    autoComplete="email"
                    autoFocus
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon sx={{ color: theme.palette.text.disabled }} />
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon sx={{ color: theme.palette.text.disabled }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <MuiLink
                      component={Link}
                      to="/forgot-password"
                      variant="body2"
                      sx={{
                        color: theme.palette.primary.main,
                        fontWeight: 500,
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      Forgot password?
                    </MuiLink>
                  </Box>

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    endIcon={!loading && <ArrowForwardIcon />}
                    sx={{
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 600,
                      borderRadius: 1,
                      background: `linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)`,
                      '&:hover': {
                        background: `linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)`,
                      },
                    }}
                  >
                    {loading ? 'Signing in...' : 'Sign in'}
                  </Button>
                </Stack>
              </form>

              <Divider sx={{ my: 3 }}>
                <Typography variant="body2" sx={{ color: theme.palette.text.disabled, px: 2 }}>
                  or continue with
                </Typography>
              </Divider>

              <Stack direction="row" spacing={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => handleOAuthLogin('google')}
                  disabled={loading}
                  sx={{
                    py: 1.25,
                    borderColor: alpha(theme.palette.divider, 0.3),
                    borderRadius: 1,
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.text.secondary,
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                    },
                  }}
                >
                  <GoogleIcon fontSize="small" />
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => handleOAuthLogin('github')}
                  disabled={loading}
                  sx={{
                    py: 1.25,
                    borderColor: alpha(theme.palette.divider, 0.3),
                    borderRadius: 1,
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.text.secondary,
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                    },
                  }}
                >
                  <GitHubIcon fontSize="small" />
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => handleOAuthLogin('linkedin')}
                  disabled={loading}
                  sx={{
                    py: 1.25,
                    borderColor: alpha(theme.palette.divider, 0.3),
                    borderRadius: 1,
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.text.secondary,
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                    },
                  }}
                >
                  <LinkedInIcon fontSize="small" />
                </Button>
              </Stack>

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                  Don't have an account?{' '}
                  <MuiLink
                    component={Link}
                    to="/signup"
                    sx={{
                      color: '#6366F1',
                      fontWeight: 600,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    Sign up for free
                  </MuiLink>
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Right Side - Features */}
          <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box sx={{ pl: { md: 4 } }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                Continue Your Learning Journey
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Access thousands of courses and connect with learners worldwide.
              </Typography>

              <Stack spacing={3}>
                {features.map((feature, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 2,
                      p: 2.5,
                      borderRadius: 1,
                      backgroundColor: alpha('#6366F1', 0.04),
                      border: `1px solid ${alpha('#6366F1', 0.1)}`,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: 1,
                        backgroundColor: alpha('#6366F1', 0.1),
                        color: '#6366F1',
                        flexShrink: 0,
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>

              {/* Stats */}
              <Box
                sx={{
                  mt: 4,
                  p: 3,
                  borderRadius: 1,
                  background: `linear-gradient(135deg, ${alpha('#6366F1', 0.08)} 0%, ${alpha('#8B5CF6', 0.08)} 100%)`,
                }}
              >
                <Stack direction="row" spacing={4} justifyContent="space-around">
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#6366F1' }}>50K+</Typography>
                    <Typography variant="body2" color="text.secondary">Students</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#6366F1' }}>500+</Typography>
                    <Typography variant="body2" color="text.secondary">Courses</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#6366F1' }}>100+</Typography>
                    <Typography variant="body2" color="text.secondary">Instructors</Typography>
                  </Box>
                </Stack>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: theme.palette.text.disabled }}>
            By signing in, you agree to our{' '}
            <MuiLink component={Link} to="/terms" sx={{ color: theme.palette.text.secondary }}>
              Terms
            </MuiLink>{' '}
            and{' '}
            <MuiLink component={Link} to="/privacy" sx={{ color: theme.palette.text.secondary }}>
              Privacy Policy
            </MuiLink>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
