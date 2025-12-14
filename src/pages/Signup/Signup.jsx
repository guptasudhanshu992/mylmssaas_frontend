/**
 * Signup Page
 * Modern design with PageHeader and clean professional UI
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  FormControlLabel,
  Checkbox,
  useTheme,
  Paper,
  Stack,
  Grid,
  alpha,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import apiClient, { ApiError } from '../../services/apiClient';
import { useAuthContext } from '../../contexts/AuthContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import PageHeader from '../../components/PageHeader';

const Signup = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { login: authLogin } = useAuthContext();
  const { showSuccess, showError } = useSnackbar();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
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

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Include uppercase, lowercase, and numbers';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOAuthSignup = async (provider) => {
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
      console.error(`[Signup] ${provider} OAuth error:`, err);
      showError(err.message || `Failed to connect with ${provider}`);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validateForm()) return;
    setLoading(true);

    try {
      const response = await apiClient.registerUser({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      const userData = response.user;
      if (authLogin && userData) {
        authLogin(userData);
      }

      setSuccess('Account created successfully!');
      showSuccess('Welcome aboard!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error('[Signup] Registration error:', err);
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setErrors({ email: 'This email is already registered' });
          const errorMsg = 'An account with this email already exists.';
          setError(errorMsg);
          showError(errorMsg);
        } else {
          const errorMsg = err.message || 'Registration failed';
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

  const benefits = [
    'Access to 500+ premium courses',
    'Learn from industry experts',
    'Earn recognized certificates',
    'Join our community of 50K+ learners',
    'Track your progress with analytics',
    'Learn at your own pace, anywhere',
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: theme.palette.background.default }}>
      <PageHeader
        title="Get Started Free"
        subtitle="Create your account and start learning today"
        breadcrumbs={[{ label: 'Sign Up' }]}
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
                Create your account
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Fill in your details to get started with your learning journey
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              {success && (
                <Alert severity="success" sx={{ mb: 3 }}>
                  {success}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <Stack spacing={2.5}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    error={!!errors.fullName}
                    helperText={errors.fullName}
                    placeholder="John Doe"
                    autoComplete="name"
                    autoFocus
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlinedIcon sx={{ color: theme.palette.text.disabled }} />
                        </InputAdornment>
                      ),
                    }}
                  />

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
                    helperText={errors.password || 'Min 8 characters with uppercase, lowercase & number'}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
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

                  <TextField
                    fullWidth
                    label="Confirm Password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    error={!!errors.confirmPassword}
                    helperText={errors.confirmPassword}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon sx={{ color: theme.palette.text.disabled }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            edge="end"
                            size="small"
                          >
                            {showConfirmPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <FormControlLabel
                    control={
                      <Checkbox
                        name="agreeToTerms"
                        checked={formData.agreeToTerms}
                        onChange={handleChange}
                        color="primary"
                        size="small"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                        I agree to the{' '}
                        <MuiLink component={Link} to="/terms" sx={{ color: '#6366F1' }}>
                          Terms
                        </MuiLink>{' '}
                        and{' '}
                        <MuiLink component={Link} to="/privacy" sx={{ color: '#6366F1' }}>
                          Privacy Policy
                        </MuiLink>
                      </Typography>
                    }
                  />

                  {errors.agreeToTerms && (
                    <Typography variant="caption" color="error" sx={{ mt: -1.5 }}>
                      {errors.agreeToTerms}
                    </Typography>
                  )}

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
                    {loading ? 'Creating account...' : 'Create account'}
                  </Button>
                </Stack>
              </form>

              <Divider sx={{ my: 3 }}>
                <Typography variant="body2" sx={{ color: theme.palette.text.disabled, px: 2 }}>
                  or sign up with
                </Typography>
              </Divider>

              <Stack direction="row" spacing={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => handleOAuthSignup('google')}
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
                  onClick={() => handleOAuthSignup('github')}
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
                  onClick={() => handleOAuthSignup('linkedin')}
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
                  Already have an account?{' '}
                  <MuiLink
                    component={Link}
                    to="/login"
                    sx={{
                      color: '#6366F1',
                      fontWeight: 600,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    Sign in
                  </MuiLink>
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Right Side - Benefits */}
          <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box sx={{ pl: { md: 4 } }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                Start Your Learning Journey Today
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Join thousands of learners and unlock your potential with our platform.
              </Typography>

              {/* Benefits List */}
              <Stack spacing={2}>
                {benefits.map((benefit, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 2,
                      borderRadius: 1,
                      backgroundColor: alpha('#6366F1', 0.04),
                      border: `1px solid ${alpha('#6366F1', 0.1)}`,
                    }}
                  >
                    <CheckCircleOutlineIcon sx={{ color: '#6366F1', fontSize: 22 }} />
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {benefit}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              {/* Trust badges */}
              <Box
                sx={{
                  mt: 4,
                  p: 3,
                  borderRadius: 1,
                  background: `linear-gradient(135deg, ${alpha('#6366F1', 0.08)} 0%, ${alpha('#8B5CF6', 0.08)} 100%)`,
                  textAlign: 'center',
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                  Trusted by learners worldwide
                </Typography>
                <Stack direction="row" spacing={4} justifyContent="center" sx={{ mt: 2 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#6366F1' }}>50K+</Typography>
                    <Typography variant="body2" color="text.secondary">Students</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#6366F1' }}>4.9</Typography>
                    <Typography variant="body2" color="text.secondary">Rating</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#6366F1' }}>120+</Typography>
                    <Typography variant="body2" color="text.secondary">Countries</Typography>
                  </Box>
                </Stack>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Signup;
