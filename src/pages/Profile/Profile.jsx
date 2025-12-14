/**
 * Profile Page
 * Professional user profile with edit capabilities
 */

import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Avatar,
  Button,
  TextField,
  Grid,
  Divider,
  IconButton,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  PhotoCamera,
  Email as EmailIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  Public as PublicIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useAuthContext } from '../../contexts/AuthContext';
import apiClient from '../../services/apiClient';

const Profile = () => {
  const theme = useTheme();
  const { user, updateUser } = useAuthContext();
  
  // Profile data state
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Edit mode states
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setSaving] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    avatar_url: '',
  });
  
  // Password change dialog
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Fetch profile data
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiClient.getProfile();
      const profile = response.data || response;
      
      setProfileData(profile);
      setFormData({
        full_name: profile.full_name || '',
        bio: profile.bio || '',
        avatar_url: profile.avatar_url || '',
      });
    } catch (err) {
      console.error('[Profile] Failed to fetch profile:', err);
      setError('Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditToggle = () => {
    if (isEditMode) {
      // Cancel edit - reset form data
      setFormData({
        full_name: profileData.full_name || '',
        bio: profileData.bio || '',
        avatar_url: profileData.avatar_url || '',
      });
    }
    setIsEditMode(!isEditMode);
    setError('');
    setSuccess('');
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      // Validate
      if (!formData.full_name.trim()) {
        setError('Full name is required');
        return;
      }

      if (formData.full_name.length < 2 || formData.full_name.length > 100) {
        setError('Full name must be between 2 and 100 characters');
        return;
      }

      // Update profile
      const response = await apiClient.put('/auth/me', {
        full_name: formData.full_name.trim(),
        bio: formData.bio?.trim() || null,
        avatar_url: formData.avatar_url?.trim() || null,
      });

      const updatedProfile = response.data || response;
      setProfileData(updatedProfile);
      
      // Update auth context
      if (updateUser) {
        updateUser(updatedProfile);
      }

      setSuccess('Profile updated successfully!');
      setIsEditMode(false);
    } catch (err) {
      console.error('[Profile] Failed to update profile:', err);
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setPasswordError('');
  };

  const handlePasswordSubmit = async () => {
    try {
      setPasswordLoading(true);
      setPasswordError('');

      // Validate
      if (!passwordData.currentPassword) {
        setPasswordError('Current password is required');
        return;
      }

      if (!passwordData.newPassword) {
        setPasswordError('New password is required');
        return;
      }

      if (passwordData.newPassword.length < 8) {
        setPasswordError('New password must be at least 8 characters');
        return;
      }

      if (!/(?=.*[a-z])/.test(passwordData.newPassword)) {
        setPasswordError('Password must contain at least one lowercase letter');
        return;
      }

      if (!/(?=.*[A-Z])/.test(passwordData.newPassword)) {
        setPasswordError('Password must contain at least one uppercase letter');
        return;
      }

      if (!/(?=.*\d)/.test(passwordData.newPassword)) {
        setPasswordError('Password must contain at least one number');
        return;
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setPasswordError('New passwords do not match');
        return;
      }

      if (passwordData.currentPassword === passwordData.newPassword) {
        setPasswordError('New password must be different from current password');
        return;
      }

      // Call API to change password
      await apiClient.put('/auth/change-password', {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });

      setSuccess('Password changed successfully!');
      setPasswordDialog(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      console.error('[Profile] Failed to change password:', err);
      setPasswordError(err.message || 'Failed to change password. Please check your current password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '80vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        py: 4,
      }}
    >
      <Container maxWidth="lg">
        {/* Header Card */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 3,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            color: 'white',
            borderRadius: 0,
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={profileData?.avatar_url}
                  alt={profileData?.full_name}
                  sx={{
                    width: 120,
                    height: 120,
                    border: `4px solid ${alpha('#fff', 0.3)}`,
                    boxShadow: theme.shadows[4],
                  }}
                >
                  {profileData?.full_name?.charAt(0).toUpperCase()}
                </Avatar>
                {isEditMode && (
                  <IconButton
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      backgroundColor: 'white',
                      color: theme.palette.primary.main,
                      '&:hover': {
                        backgroundColor: alpha('#fff', 0.9),
                      },
                    }}
                    size="small"
                  >
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                )}
              </Box>
            </Grid>
            <Grid item xs>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                {profileData?.full_name}
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, mb: 1 }}>
                {profileData?.email}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label={profileData?.role || 'Student'}
                  size="small"
                  sx={{
                    backgroundColor: alpha('#fff', 0.2),
                    color: 'white',
                    fontWeight: 500,
                  }}
                />
                {profileData?.is_active && (
                  <Chip
                    icon={<CheckCircleIcon sx={{ color: 'white !important' }} />}
                    label="Active"
                    size="small"
                    sx={{
                      backgroundColor: alpha('#fff', 0.2),
                      color: 'white',
                      fontWeight: 500,
                    }}
                  />
                )}
                {profileData?.is_verified && (
                  <Chip
                    icon={<CheckCircleIcon sx={{ color: 'white !important' }} />}
                    label="Verified"
                    size="small"
                    sx={{
                      backgroundColor: alpha('#fff', 0.2),
                      color: 'white',
                      fontWeight: 500,
                    }}
                  />
                )}
              </Box>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                startIcon={isEditMode ? <CancelIcon /> : <EditIcon />}
                onClick={handleEditToggle}
                sx={{
                  backgroundColor: 'white',
                  color: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: alpha('#fff', 0.9),
                  },
                }}
              >
                {isEditMode ? 'Cancel' : 'Edit Profile'}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Alerts */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Left Column - Profile Information */}
          <Grid item xs={12} md={8}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 0 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
                Profile Information
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    disabled={!isEditMode}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    value={profileData?.email}
                    disabled
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Email cannot be changed"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Username"
                    value={profileData?.username || 'Not set'}
                    disabled
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditMode}
                    multiline
                    rows={4}
                    placeholder="Tell us about yourself..."
                    helperText={`${formData.bio?.length || 0}/1000 characters`}
                    inputProps={{ maxLength: 1000 }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Avatar URL"
                    name="avatar_url"
                    value={formData.avatar_url}
                    onChange={handleInputChange}
                    disabled={!isEditMode}
                    placeholder="https://example.com/avatar.jpg"
                    helperText="Enter a URL to your profile picture"
                  />
                </Grid>

                {isEditMode && (
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button
                        variant="outlined"
                        onClick={handleEditToggle}
                        disabled={isSaving}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={isSaving ? <CircularProgress size={20} /> : <SaveIcon />}
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Paper>
          </Grid>

          {/* Right Column - Additional Info */}
          <Grid item xs={12} md={4}>
            {/* Account Details Card */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 0, mb: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
                Account Details
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Member Since"
                    secondary={formatDate(profileData?.created_at)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PublicIcon color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Account Type"
                    secondary={profileData?.role || 'Student'}
                  />
                </ListItem>
              </List>
            </Paper>

            {/* Security Card */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 0, mb: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
                Security
              </Typography>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<LockIcon />}
                onClick={() => setPasswordDialog(true)}
              >
                Change Password
              </Button>
            </Paper>

            {/* Recent Activity Card */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 0 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
                Recent Activity
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Profile Updated"
                    secondary={formatDate(profileData?.updated_at)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Account Created"
                    secondary={formatDate(profileData?.created_at)}
                  />
                </ListItem>
              </List>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Change Password Dialog */}
      <Dialog
        open={passwordDialog}
        onClose={() => !passwordLoading && setPasswordDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LockIcon />
            <Typography variant="h6">Change Password</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          {passwordError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {passwordError}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              label="Current Password"
              name="currentPassword"
              type={showPasswords.current ? 'text' : 'password'}
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              disabled={passwordLoading}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowPasswords((prev) => ({ ...prev, current: !prev.current }))
                      }
                      edge="end"
                    >
                      {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="New Password"
              name="newPassword"
              type={showPasswords.new ? 'text' : 'password'}
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              disabled={passwordLoading}
              helperText="Min 8 characters, include uppercase, lowercase, and number"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowPasswords((prev) => ({ ...prev, new: !prev.new }))
                      }
                      edge="end"
                    >
                      {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Confirm New Password"
              name="confirmPassword"
              type={showPasswords.confirm ? 'text' : 'password'}
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              disabled={passwordLoading}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))
                      }
                      edge="end"
                    >
                      {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setPasswordDialog(false);
              setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
              });
              setPasswordError('');
            }}
            disabled={passwordLoading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handlePasswordSubmit}
            disabled={passwordLoading}
            startIcon={passwordLoading ? <CircularProgress size={20} /> : <LockIcon />}
          >
            {passwordLoading ? 'Changing...' : 'Change Password'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Profile;
