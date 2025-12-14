/**
 * Footer Component
 * Clean, minimal footer with branding, links, social icons
 */

import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  Link as MuiLink,
  IconButton,
  Divider,
  useTheme,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';

const footerLinks = {
  company: [
    { title: 'About Us', path: '/about' },
    { title: 'Careers', path: '/careers' },
    { title: 'Press', path: '/press' },
    { title: 'Blog', path: '/blog' },
  ],
  resources: [
    { title: 'Courses', path: '/courses' },
    { title: 'Help Center', path: '/help' },
    { title: 'Community', path: '/community' },
    { title: 'FAQ', path: '/faq' },
  ],
  legal: [
    { title: 'Privacy Policy', path: '/privacy' },
    { title: 'Terms of Service', path: '/terms' },
    { title: 'Cookie Policy', path: '/cookies' },
    { title: 'Refund Policy', path: '/refunds' },
  ],
};

const socialLinks = [
  { icon: <FacebookIcon />, url: 'https://facebook.com', label: 'Facebook' },
  { icon: <TwitterIcon />, url: 'https://twitter.com', label: 'Twitter' },
  { icon: <LinkedInIcon />, url: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: <InstagramIcon />, url: 'https://instagram.com', label: 'Instagram' },
  { icon: <YouTubeIcon />, url: 'https://youtube.com', label: 'YouTube' },
];

const Footer = () => {
  const theme = useTheme();
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: '#1a1a1a',
        pt: 8,
        pb: 4,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {/* Branding Section */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <SchoolIcon
                sx={{
                  fontSize: 32,
                  color: '#ffffff',
                  mr: 1,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: '#ffffff',
                }}
              >
                {import.meta.env.VITE_APP_NAME || 'LMS Platform'}
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{ mb: 3, maxWidth: 300, color: 'rgba(255, 255, 255, 0.7)' }}
            >
              Empowering learners worldwide with high-quality education and
              professional development courses.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {socialLinks.map((social) => (
                <IconButton
                  key={social.label}
                  component="a"
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    '&:hover': {
                      color: '#ffffff',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    },
                  }}
                >
                  {social.icon}
                </IconButton>
              ))}
            </Box>
          </Grid>

          {/* Company Links */}
          <Grid item xs={6} sm={4} md={2}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                mb: 2,
                color: '#ffffff',
              }}
            >
              Company
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {footerLinks.company.map((link) => (
                <MuiLink
                  key={link.title}
                  component={Link}
                  to={link.path}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    textDecoration: 'none',
                    '&:hover': {
                      color: '#ffffff',
                    },
                  }}
                >
                  {link.title}
                </MuiLink>
              ))}
            </Box>
          </Grid>

          {/* Resources Links */}
          <Grid item xs={6} sm={4} md={2}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                mb: 2,
                color: '#ffffff',
              }}
            >
              Resources
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {footerLinks.resources.map((link) => (
                <MuiLink
                  key={link.title}
                  component={Link}
                  to={link.path}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    textDecoration: 'none',
                    '&:hover': {
                      color: '#ffffff',
                    },
                  }}
                >
                  {link.title}
                </MuiLink>
              ))}
            </Box>
          </Grid>

          {/* Legal Links */}
          <Grid item xs={12} sm={4} md={2}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                mb: 2,
                color: '#ffffff',
              }}
            >
              Legal
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {footerLinks.legal.map((link) => (
                <MuiLink
                  key={link.title}
                  component={Link}
                  to={link.path}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    textDecoration: 'none',
                    '&:hover': {
                      color: '#ffffff',
                    },
                  }}
                >
                  {link.title}
                </MuiLink>
              ))}
            </Box>
          </Grid>

          {/* Newsletter/CTA Section */}
          <Grid item xs={12} md={2}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                mb: 2,
                color: '#ffffff',
              }}
            >
              Get Started
            </Typography>
            <MuiLink
              component={Link}
              to="/signup"
              sx={{
                display: 'inline-block',
                px: 3,
                py: 1,
                borderRadius: 0,
                backgroundColor: '#ffffff',
                color: '#1a1a1a',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.875rem',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                },
              }}
            >
              Sign Up Free
            </MuiLink>
          </Grid>
        </Grid>

        {/* Divider */}
        <Divider sx={{ my: 4, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

        {/* Copyright */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            © {currentYear} {import.meta.env.VITE_APP_NAME || 'LMS Platform'}.
            All rights reserved.
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Made with ❤️ for learners worldwide
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
