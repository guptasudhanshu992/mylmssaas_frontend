/**
 * Placeholder Pages
 */

import { Box, Container, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

export const CoursesPage = () => (
  <Box sx={{ py: 8 }}>
    <Container maxWidth="lg">
      <Typography variant="h2" sx={{ fontWeight: 700, mb: 2 }}>
        Browse Courses
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
        Explore our extensive library of courses
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Course listing coming soon...
      </Typography>
    </Container>
  </Box>
);

export const AboutPage = () => (
  <Box sx={{ py: 8 }}>
    <Container maxWidth="lg">
      <Typography variant="h2" sx={{ fontWeight: 700, mb: 2 }}>
        About Us
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
        Empowering learners worldwide
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        We are dedicated to providing high-quality education to learners around
        the world. Our platform connects students with expert instructors in a
        variety of fields.
      </Typography>
      <Typography variant="body1" color="text.secondary">
        More about our mission, vision, and team coming soon...
      </Typography>
    </Container>
  </Box>
);

export const DashboardPage = () => (
  <Box sx={{ py: 8 }}>
    <Container maxWidth="lg">
      <Typography variant="h2" sx={{ fontWeight: 700, mb: 2 }}>
        Dashboard
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
        Welcome back! Continue your learning journey
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Your personalized dashboard with enrolled courses, progress tracking,
        and recommendations.
      </Typography>
      <Button component={Link} to="/courses" variant="contained">
        Browse Courses
      </Button>
    </Container>
  </Box>
);

export const NotFoundPage = () => (
  <Box sx={{ py: 12, textAlign: 'center' }}>
    <Container maxWidth="sm">
      <Typography variant="h1" sx={{ fontWeight: 700, mb: 2, fontSize: '4rem' }}>
        404
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
        Page Not Found
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        The page you are looking for doesn't exist or has been moved.
      </Typography>
      <Button component={Link} to="/" variant="contained" size="large">
        Go Home
      </Button>
    </Container>
  </Box>
);
