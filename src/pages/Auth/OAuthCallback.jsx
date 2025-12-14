/**
 * OAuth Callback Handler
 * Handles OAuth redirects from providers (Google, GitHub, LinkedIn)
 */

import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Container, CircularProgress, Typography, Alert } from '@mui/material';
import { useAuthContext } from '../../contexts/AuthContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

const OAuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const { showSuccess, showError } = useSnackbar();
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(true);
  const hasProcessedRef = useRef(false);

  useEffect(() => {
    const handleCallback = async () => {
      // Prevent duplicate processing using ref (survives re-renders)
      if (hasProcessedRef.current) {
        return;
      }
      hasProcessedRef.current = true;

      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const errorParam = searchParams.get('error');
      
      // Check for errors from OAuth provider
      if (errorParam) {
        setError(`Authentication cancelled or failed: ${errorParam}`);
        showError('Authentication was cancelled or failed');
        setProcessing(false);
        setTimeout(() => navigate('/login'), 3000);
        return;
      }

      // Check for authorization code
      if (!code) {
        setError('No authorization code received');
        showError('Authentication failed - no authorization code');
        setProcessing(false);
        setTimeout(() => navigate('/login'), 3000);
        return;
      }

      try {
        // Extract provider from state or localStorage
        const provider = state || localStorage.getItem('oauth_provider') || 'google';
        localStorage.removeItem('oauth_provider');

        console.log(`[OAuthCallback] Processing ${provider} callback with code:`, code.substring(0, 10) + '...');

        // Exchange code for tokens
        const response = await apiClient.oauthCallback(provider, code);
        
        if (response.user) {
          // Login user
          login(response.user);
          
          showSuccess(`Successfully logged in with ${provider.charAt(0).toUpperCase() + provider.slice(1)}!`);
          
          // Redirect to dashboard
          setTimeout(() => {
            navigate('/dashboard', { replace: true });
          }, 500);
        } else {
          throw new Error('No user data received from server');
        }
      } catch (err) {
        console.error('[OAuthCallback] Error:', err);
        setError(err.message || 'Failed to complete authentication');
        showError(err.message || 'Authentication failed');
        setProcessing(false);
        setTimeout(() => navigate('/login'), 3000);
      }
    };

    handleCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once on mount

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: (theme) => theme.palette.background.beige,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center' }}>
          {processing ? (
            <>
              <CircularProgress size={60} sx={{ mb: 3 }} />
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
                Completing Authentication...
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Please wait while we verify your account
              </Typography>
            </>
          ) : (
            <>
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}
              <Typography variant="body1" color="text.secondary">
                Redirecting you to login page...
              </Typography>
            </>
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default OAuthCallback;
