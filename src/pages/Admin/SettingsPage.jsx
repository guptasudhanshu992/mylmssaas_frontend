/**
 * Admin Settings Page
 * Allows admins to configure site settings, email settings, and security settings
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
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Save as SaveIcon,
  Settings as SettingsIcon,
  Email as EmailIcon,
  Security as SecurityIcon,
  Language as LanguageIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

const SettingsPage = ({ section = 'site' }) => {
  const { showSuccess, showError } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Map section prop to activeTab index
  const getSectionIndex = (sectionId) => {
    switch (sectionId) {
      case 'site': return 0;
      case 'email': return 1;
      case 'security': return 2;
      default: return 0;
    }
  };
  
  const [activeTab, setActiveTab] = useState(getSectionIndex(section));
  
  // Update activeTab when section prop changes
  useEffect(() => {
    setActiveTab(getSectionIndex(section));
  }, [section]);

  // Site Settings
  const [siteSettings, setSiteSettings] = useState({
    site_name: 'LMS Platform',
    site_description: '',
    site_logo_url: '',
    site_favicon_url: '',
    timezone: 'UTC',
    date_format: 'YYYY-MM-DD',
    currency: 'INR',
    support_email: '',
    contact_phone: '',
  });

  // Email Settings
  const [emailSettings, setEmailSettings] = useState({
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_use_tls: true,
    from_email: '',
    from_name: '',
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    password_min_length: 8,
    password_require_uppercase: true,
    password_require_lowercase: true,
    password_require_numbers: true,
    password_require_special: false,
    session_timeout_minutes: 60,
    max_login_attempts: 5,
    lockout_duration_minutes: 15,
    enable_2fa: false,
  });

  // Fetch settings
  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const [siteRes, emailRes, securityRes] = await Promise.all([
        apiClient.get('/admin/settings/site'),
        apiClient.get('/admin/settings/email'),
        apiClient.get('/admin/settings/security'),
      ]);

      setSiteSettings((prev) => ({ ...prev, ...(siteRes.data || siteRes) }));
      setEmailSettings((prev) => ({ ...prev, ...(emailRes.data || emailRes) }));
      setSecuritySettings((prev) => ({ ...prev, ...(securityRes.data || securityRes) }));
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      showError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Save handlers
  const handleSaveSiteSettings = async () => {
    setSaving(true);
    try {
      await apiClient.put('/admin/settings/site', siteSettings);
      showSuccess('Site settings saved successfully');
    } catch (error) {
      console.error('Failed to save site settings:', error);
      showError('Failed to save site settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmailSettings = async () => {
    setSaving(true);
    try {
      await apiClient.put('/admin/settings/email', emailSettings);
      showSuccess('Email settings saved successfully');
    } catch (error) {
      console.error('Failed to save email settings:', error);
      showError('Failed to save email settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSecuritySettings = async () => {
    setSaving(true);
    try {
      await apiClient.put('/admin/settings/security', securitySettings);
      showSuccess('Security settings saved successfully');
    } catch (error) {
      console.error('Failed to save security settings:', error);
      showError('Failed to save security settings');
    } finally {
      setSaving(false);
    }
  };

  // Render Site Settings Tab
  const renderSiteSettings = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <LanguageIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">Site Configuration</Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Site Name"
              value={siteSettings.site_name}
              onChange={(e) => setSiteSettings({ ...siteSettings, site_name: e.target.value })}
              helperText="The name of your learning platform"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Support Email"
              type="email"
              value={siteSettings.support_email}
              onChange={(e) => setSiteSettings({ ...siteSettings, support_email: e.target.value })}
              helperText="Email for customer support inquiries"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Site Description"
              value={siteSettings.site_description}
              onChange={(e) => setSiteSettings({ ...siteSettings, site_description: e.target.value })}
              helperText="A brief description of your platform"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Logo URL"
              value={siteSettings.site_logo_url}
              onChange={(e) => setSiteSettings({ ...siteSettings, site_logo_url: e.target.value })}
              helperText="URL to your site logo"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Favicon URL"
              value={siteSettings.site_favicon_url}
              onChange={(e) => setSiteSettings({ ...siteSettings, site_favicon_url: e.target.value })}
              helperText="URL to your site favicon"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Timezone</InputLabel>
              <Select
                value={siteSettings.timezone}
                label="Timezone"
                onChange={(e) => setSiteSettings({ ...siteSettings, timezone: e.target.value })}
                sx={{ '& .MuiOutlinedInput-notchedOutline': { borderRadius: 0 } }}
              >
                <MenuItem value="UTC">UTC</MenuItem>
                <MenuItem value="Asia/Kolkata">Asia/Kolkata (IST)</MenuItem>
                <MenuItem value="America/New_York">America/New_York (EST)</MenuItem>
                <MenuItem value="America/Los_Angeles">America/Los_Angeles (PST)</MenuItem>
                <MenuItem value="Europe/London">Europe/London (GMT)</MenuItem>
                <MenuItem value="Europe/Paris">Europe/Paris (CET)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Currency</InputLabel>
              <Select
                value={siteSettings.currency}
                label="Currency"
                onChange={(e) => setSiteSettings({ ...siteSettings, currency: e.target.value })}
                sx={{ '& .MuiOutlinedInput-notchedOutline': { borderRadius: 0 } }}
              >
                <MenuItem value="INR">INR (₹)</MenuItem>
                <MenuItem value="USD">USD ($)</MenuItem>
                <MenuItem value="EUR">EUR (€)</MenuItem>
                <MenuItem value="GBP">GBP (£)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Contact Phone"
              value={siteSettings.contact_phone}
              onChange={(e) => setSiteSettings({ ...siteSettings, contact_phone: e.target.value })}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveSiteSettings}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Site Settings'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  // Render Email Settings Tab
  const renderEmailSettings = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <EmailIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">Email Configuration</Typography>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          Configure SMTP settings for sending transactional emails like registration confirmation,
          password reset, and course notifications.
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="SMTP Host"
              value={emailSettings.smtp_host}
              onChange={(e) => setEmailSettings({ ...emailSettings, smtp_host: e.target.value })}
              placeholder="smtp.gmail.com"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="SMTP Port"
              type="number"
              value={emailSettings.smtp_port}
              onChange={(e) => setEmailSettings({ ...emailSettings, smtp_port: parseInt(e.target.value) || 587 })}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="SMTP Username"
              value={emailSettings.smtp_username}
              onChange={(e) => setEmailSettings({ ...emailSettings, smtp_username: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="SMTP Password"
              type="password"
              value={emailSettings.smtp_password}
              onChange={(e) => setEmailSettings({ ...emailSettings, smtp_password: e.target.value })}
              placeholder="Enter new password to change"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="From Email"
              type="email"
              value={emailSettings.from_email}
              onChange={(e) => setEmailSettings({ ...emailSettings, from_email: e.target.value })}
              placeholder="noreply@yourdomain.com"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="From Name"
              value={emailSettings.from_name}
              onChange={(e) => setEmailSettings({ ...emailSettings, from_name: e.target.value })}
              placeholder="LMS Platform"
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={emailSettings.smtp_use_tls}
                  onChange={(e) => setEmailSettings({ ...emailSettings, smtp_use_tls: e.target.checked })}
                />
              }
              label="Use TLS/SSL encryption"
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveEmailSettings}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Email Settings'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  // Render Security Settings Tab
  const renderSecuritySettings = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <SecurityIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">Security Configuration</Typography>
        </Box>

        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          Password Requirements
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Minimum Password Length"
              type="number"
              value={securitySettings.password_min_length}
              onChange={(e) => setSecuritySettings({ ...securitySettings, password_min_length: parseInt(e.target.value) || 8 })}
              InputProps={{
                inputProps: { min: 6, max: 32 }
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={securitySettings.password_require_uppercase}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, password_require_uppercase: e.target.checked })}
                />
              }
              label="Require uppercase letter"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={securitySettings.password_require_lowercase}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, password_require_lowercase: e.target.checked })}
                />
              }
              label="Require lowercase letter"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={securitySettings.password_require_numbers}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, password_require_numbers: e.target.checked })}
                />
              }
              label="Require numbers"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={securitySettings.password_require_special}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, password_require_special: e.target.checked })}
                />
              }
              label="Require special characters"
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          Session & Login Settings
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Session Timeout"
              type="number"
              value={securitySettings.session_timeout_minutes}
              onChange={(e) => setSecuritySettings({ ...securitySettings, session_timeout_minutes: parseInt(e.target.value) || 60 })}
              InputProps={{
                endAdornment: <InputAdornment position="end">minutes</InputAdornment>,
                inputProps: { min: 5, max: 1440 }
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Max Login Attempts"
              type="number"
              value={securitySettings.max_login_attempts}
              onChange={(e) => setSecuritySettings({ ...securitySettings, max_login_attempts: parseInt(e.target.value) || 5 })}
              InputProps={{
                inputProps: { min: 3, max: 10 }
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Lockout Duration"
              type="number"
              value={securitySettings.lockout_duration_minutes}
              onChange={(e) => setSecuritySettings({ ...securitySettings, lockout_duration_minutes: parseInt(e.target.value) || 15 })}
              InputProps={{
                endAdornment: <InputAdornment position="end">minutes</InputAdornment>,
                inputProps: { min: 5, max: 60 }
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={securitySettings.enable_2fa}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, enable_2fa: e.target.checked })}
                />
              }
              label="Enable Two-Factor Authentication (2FA)"
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveSecuritySettings}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Security Settings'}
          </Button>
        </Box>
      </CardContent>
    </Card>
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
          <SettingsIcon sx={{ mr: 1, fontSize: 28, color: 'primary.main' }} />
          <Typography variant="h5" fontWeight={700}>
            Settings
          </Typography>
        </Box>
        <Button startIcon={<RefreshIcon />} onClick={fetchSettings}>
          Refresh
        </Button>
      </Box>

      {activeTab === 0 && renderSiteSettings()}
      {activeTab === 1 && renderEmailSettings()}
      {activeTab === 2 && renderSecuritySettings()}
    </Box>
  );
};

export default SettingsPage;
