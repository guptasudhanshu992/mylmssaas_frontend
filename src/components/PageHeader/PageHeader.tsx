/**
 * PageHeader Component
 * 
 * A clean, modern, and professional page header with minimalistic design
 * Uses Montserrat typography and Material UI
 * Consistent left-aligned layout with enhanced backgrounds
 */

import React from 'react';
import { Box, Container, Typography, Breadcrumbs, Link, useTheme, alpha } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  variant?: 'default' | 'courses' | 'blog' | 'about' | 'auth';
  icon?: React.ReactNode;
  compact?: boolean;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  variant = 'default',
  icon,
  compact = false
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Variant-specific styling
  const getVariantStyles = () => {
    const baseStyles = {
      background: isDark
        ? `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.15)} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`
        : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, ${alpha(theme.palette.primary.light, 0.08)} 100%)`,
      accentColor: theme.palette.primary.main,
    };

    switch (variant) {
      case 'courses':
        return {
          ...baseStyles,
          background: isDark
            ? `linear-gradient(135deg, ${alpha('#3B82F6', 0.12)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`
            : `linear-gradient(135deg, ${alpha('#EEF2FF', 0.95)} 0%, ${alpha('#E0E7FF', 0.7)} 50%, ${alpha('#F8FAFC', 0.95)} 100%)`,
          accentColor: '#3B82F6',
        };
      case 'blog':
        return {
          ...baseStyles,
          background: isDark
            ? `linear-gradient(135deg, ${alpha('#8B5CF6', 0.12)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`
            : `linear-gradient(135deg, ${alpha('#F5F3FF', 0.95)} 0%, ${alpha('#EDE9FE', 0.7)} 50%, ${alpha('#FAF5FF', 0.95)} 100%)`,
          accentColor: '#8B5CF6',
        };
      case 'about':
        return {
          ...baseStyles,
          background: isDark
            ? `linear-gradient(135deg, ${alpha('#F59E0B', 0.12)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`
            : `linear-gradient(135deg, ${alpha('#FFFBEB', 0.95)} 0%, ${alpha('#FEF3C7', 0.6)} 50%, ${alpha('#FFF7ED', 0.95)} 100%)`,
          accentColor: '#F59E0B',
        };
      case 'auth':
        return {
          ...baseStyles,
          background: isDark
            ? `linear-gradient(135deg, ${alpha('#6366F1', 0.12)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`
            : `linear-gradient(135deg, ${alpha('#EEF2FF', 0.95)} 0%, ${alpha('#E0E7FF', 0.7)} 50%, ${alpha('#F5F3FF', 0.95)} 100%)`,
          accentColor: '#6366F1',
        };
      default:
        return baseStyles;
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <Box
      component="header"
      sx={{
        background: variantStyles.background,
        py: compact ? { xs: 3, sm: 3.5, md: 4 } : { xs: 4, sm: 5, md: 6 },
        position: 'relative',
        overflow: 'hidden',
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
      }}
    >
      {/* Decorative gradient overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '50%',
          height: '100%',
          background: `radial-gradient(ellipse at 100% 0%, ${alpha(variantStyles.accentColor, 0.08)} 0%, transparent 60%)`,
          pointerEvents: 'none',
        }}
      />
      
      {/* Subtle grid pattern */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(${alpha(variantStyles.accentColor, 0.03)} 1px, transparent 1px),
            linear-gradient(90deg, ${alpha(variantStyles.accentColor, 0.03)} 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }}
      />

      {/* Floating accent shapes */}
      <Box
        sx={{
          position: 'absolute',
          top: '20%',
          right: '10%',
          width: { xs: 60, md: 100 },
          height: { xs: 60, md: 100 },
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${alpha(variantStyles.accentColor, 0.12)} 0%, ${alpha(variantStyles.accentColor, 0.04)} 100%)`,
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '10%',
          right: '25%',
          width: { xs: 30, md: 50 },
          height: { xs: 30, md: 50 },
          borderRadius: '50%',
          background: alpha(variantStyles.accentColor, 0.08),
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '60%',
          right: '5%',
          width: { xs: 20, md: 30 },
          height: { xs: 20, md: 30 },
          borderRadius: '8px',
          transform: 'rotate(45deg)',
          background: alpha(variantStyles.accentColor, 0.06),
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg">
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            textAlign: 'left',
          }}
        >
          {/* Breadcrumbs */}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <Breadcrumbs
              separator={
                <NavigateNextIcon 
                  fontSize="small" 
                  sx={{ 
                    color: theme.palette.text.secondary,
                    fontSize: '1rem',
                    opacity: 0.6
                  }} 
                />
              }
              sx={{
                mb: 2,
                '& .MuiBreadcrumbs-ol': {
                  justifyContent: 'flex-start',
                }
              }}
            >
              <Link
                component={RouterLink}
                to="/"
                underline="hover"
                sx={{
                  color: theme.palette.text.secondary,
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  letterSpacing: '0.01em',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: variantStyles.accentColor,
                  }
                }}
              >
                Home
              </Link>
              {breadcrumbs.map((crumb, index) => (
                crumb.path ? (
                  <Link
                    key={index}
                    component={RouterLink}
                    to={crumb.path}
                    underline="hover"
                    sx={{
                      color: theme.palette.text.secondary,
                      fontWeight: 500,
                      fontSize: '0.875rem',
                      letterSpacing: '0.01em',
                      transition: 'color 0.2s ease',
                      '&:hover': {
                        color: variantStyles.accentColor,
                      }
                    }}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <Typography
                    key={index}
                    sx={{
                      color: variantStyles.accentColor,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      letterSpacing: '0.01em',
                    }}
                  >
                    {crumb.label}
                  </Typography>
                )
              ))}
            </Breadcrumbs>
          )}

          {/* Title with optional icon */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: subtitle ? 1.5 : 0 }}>
            {icon && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: { xs: 48, md: 56 },
                  height: { xs: 48, md: 56 },
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${alpha(variantStyles.accentColor, 0.15)} 0%, ${alpha(variantStyles.accentColor, 0.08)} 100%)`,
                  color: variantStyles.accentColor,
                  flexShrink: 0,
                  '& svg': {
                    fontSize: { xs: 24, md: 28 },
                  }
                }}
              >
                {icon}
              </Box>
            )}
            <Typography
              variant="h1"
              component="h1"
              sx={{
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 700,
                fontSize: { xs: '1.875rem', sm: '2.25rem', md: '2.75rem' },
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                color: theme.palette.text.primary,
              }}
            >
              {title}
            </Typography>
          </Box>

          {/* Subtitle */}
          {subtitle && (
            <Typography
              variant="h6"
              component="p"
              sx={{
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 400,
                fontSize: { xs: '0.975rem', sm: '1.05rem', md: '1.125rem' },
                lineHeight: 1.6,
                letterSpacing: '0.01em',
                color: theme.palette.text.secondary,
                maxWidth: 600,
                mt: 1,
              }}
            >
              {subtitle}
            </Typography>
          )}

          {/* Accent line */}
          <Box
            sx={{
              width: 60,
              height: 4,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${variantStyles.accentColor} 0%, ${alpha(variantStyles.accentColor, 0.3)} 100%)`,
              mt: 2.5,
            }}
          />
        </Box>
      </Container>
    </Box>
  );
};

export default PageHeader;
