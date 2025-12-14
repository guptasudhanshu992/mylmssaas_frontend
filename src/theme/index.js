/**
 * Main Theme Configuration
 * Creates Material UI theme with custom palette, typography, and components
 */

import { createTheme } from '@mui/material/styles';
import palette from './palette';
import typography from './typography';
import components from './components';

/**
 * Create theme for specified mode (light/dark)
 * @param {string} mode - 'light' or 'dark'
 * @returns {object} Material UI theme object
 */
export const createAppTheme = (mode = 'light') => {
  return createTheme({
    palette: {
      mode,
      ...palette[mode],
    },
    typography,
    components,
    spacing: 8,
    shape: {
      borderRadius: 8,
    },
    shadows: [
      'none',
      '0 2px 4px rgba(0, 0, 0, 0.05)',
      '0 2px 8px rgba(0, 0, 0, 0.08)',
      '0 4px 12px rgba(0, 0, 0, 0.1)',
      '0 6px 16px rgba(0, 0, 0, 0.12)',
      '0 8px 24px rgba(0, 0, 0, 0.12)',
      '0 12px 32px rgba(0, 0, 0, 0.15)',
      '0 16px 40px rgba(0, 0, 0, 0.18)',
      '0 20px 48px rgba(0, 0, 0, 0.2)',
      '0 24px 56px rgba(0, 0, 0, 0.22)',
      '0 2px 4px rgba(0, 0, 0, 0.05)',
      '0 2px 8px rgba(0, 0, 0, 0.08)',
      '0 4px 12px rgba(0, 0, 0, 0.1)',
      '0 6px 16px rgba(0, 0, 0, 0.12)',
      '0 8px 24px rgba(0, 0, 0, 0.12)',
      '0 12px 32px rgba(0, 0, 0, 0.15)',
      '0 16px 40px rgba(0, 0, 0, 0.18)',
      '0 20px 48px rgba(0, 0, 0, 0.2)',
      '0 24px 56px rgba(0, 0, 0, 0.22)',
      '0 28px 64px rgba(0, 0, 0, 0.24)',
      '0 32px 72px rgba(0, 0, 0, 0.26)',
      '0 36px 80px rgba(0, 0, 0, 0.28)',
      '0 40px 88px rgba(0, 0, 0, 0.3)',
      '0 44px 96px rgba(0, 0, 0, 0.32)',
      '0 48px 104px rgba(0, 0, 0, 0.34)',
    ],
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1536,
      },
    },
  });
};

// Export default light theme
export default createAppTheme('light');
