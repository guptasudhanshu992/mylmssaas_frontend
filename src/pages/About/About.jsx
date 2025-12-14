/**
 * About Page
 * Modern and professional about page showcasing the platform's mission and features
 */

import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  useTheme,
  Stack,
  Chip,
  Paper,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import GroupsIcon from '@mui/icons-material/Groups';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import SpeedIcon from '@mui/icons-material/Speed';
import PublicIcon from '@mui/icons-material/Public';
import PageHeader from '../../components/PageHeader';

const About = () => {
  const theme = useTheme();

  const features = [
    {
      icon: <SchoolIcon sx={{ fontSize: 40 }} />,
      title: 'Expert-Led Courses',
      description: 'Learn from industry professionals with years of real-world experience in their fields.',
      color: theme.palette.primary.main,
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 40 }} />,
      title: 'Collaborative Learning',
      description: 'Join a vibrant community of learners, share knowledge, and grow together.',
      color: theme.palette.success.main,
    },
    {
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      title: 'Track Your Progress',
      description: 'Monitor your learning journey with detailed analytics and personalized insights.',
      color: theme.palette.info.main,
    },
    {
      icon: <VerifiedUserIcon sx={{ fontSize: 40 }} />,
      title: 'Verified Certificates',
      description: 'Earn recognized certificates upon course completion to boost your career.',
      color: theme.palette.warning.main,
    },
    {
      icon: <EmojiObjectsIcon sx={{ fontSize: 40 }} />,
      title: 'Interactive Content',
      description: 'Engage with hands-on projects, quizzes, and real-world case studies.',
      color: theme.palette.secondary.main,
    },
    {
      icon: <SupportAgentIcon sx={{ fontSize: 40 }} />,
      title: '24/7 Support',
      description: 'Get help whenever you need it with our dedicated support team.',
      color: theme.palette.error.main,
    },
  ];

  const stats = [
    { label: 'Active Learners', value: '10,000+', icon: <GroupsIcon /> },
    { label: 'Expert Instructors', value: '500+', icon: <SchoolIcon /> },
    { label: 'Courses Available', value: '1,200+', icon: <EmojiObjectsIcon /> },
    { label: 'Countries Reached', value: '120+', icon: <PublicIcon /> },
  ];

  const values = [
    {
      title: 'Innovation',
      description: 'We constantly evolve our platform to provide cutting-edge learning experiences.',
    },
    {
      title: 'Accessibility',
      description: 'Education should be accessible to everyone, anywhere, at any time.',
    },
    {
      title: 'Excellence',
      description: 'We maintain the highest standards in content quality and learning outcomes.',
    },
    {
      title: 'Community',
      description: 'Building a supportive environment where learners can thrive together.',
    },
  ];

  return (
    <Box sx={{ backgroundColor: theme.palette.background.default }}>
      {/* Page Header */}
      <PageHeader
        title="About Our Platform"
        subtitle="Empowering learners worldwide with innovative education and transformative learning experiences"
        breadcrumbs={[{ label: 'About' }]}
        variant="about"
      />

      {/* Mission Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              mb: 3,
              fontSize: { xs: '2rem', md: '2.75rem' },
            }}
          >
            Our Mission
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: 900,
              mx: 'auto',
              lineHeight: 1.8,
              fontWeight: 400,
            }}
          >
            We believe that quality education should be accessible to everyone. Our platform connects learners 
            with expert instructors, providing comprehensive courses that empower individuals to achieve their 
            goals and unlock their full potential. Whether you're looking to advance your career, learn a new skill, 
            or pursue your passion, we're here to support your journey every step of the way.
          </Typography>
        </Box>

        {/* Stats Section */}
        <Paper
          elevation={0}
          sx={{
            backgroundColor: theme.palette.background.beige,
            borderRadius: 3,
            p: { xs: 4, md: 6 },
            mb: 10,
          }}
        >
          <Grid container spacing={4}>
            {stats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      backgroundColor: theme.palette.primary.main,
                      color: 'white',
                      mb: 2,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 700,
                      color: theme.palette.primary.main,
                      mb: 1,
                      fontSize: { xs: '2rem', md: '2.5rem' },
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                    {stat.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Features Section */}
        <Box sx={{ mb: 10 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              mb: 6,
              textAlign: 'center',
              fontSize: { xs: '2rem', md: '2.75rem' },
            }}
          >
            Why Choose Us
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: theme.shadows[8],
                    },
                  }}
                >
                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        backgroundColor: `${feature.color}15`,
                        color: feature.color,
                        mb: 3,
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 600, mb: 2 }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Core Values Section */}
        <Box sx={{ mb: 10 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              mb: 6,
              textAlign: 'center',
              fontSize: { xs: '2rem', md: '2.75rem' },
            }}
          >
            Our Core Values
          </Typography>
          <Grid container spacing={3}>
            {values.map((value, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    height: '100%',
                    backgroundColor: theme.palette.background.beige,
                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: theme.palette.background.paper,
                      boxShadow: theme.shadows[4],
                    },
                  }}
                >
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}
                  >
                    {value.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {value.description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Technology Stack Section */}
        <Box
          sx={{
            textAlign: 'center',
            py: 6,
            px: 4,
            backgroundColor: theme.palette.primary.main,
            color: 'white',
            borderRadius: 3,
          }}
        >
          <SpeedIcon sx={{ fontSize: 48, mb: 2, opacity: 0.9 }} />
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
            Built with Modern Technology
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, opacity: 0.95, maxWidth: 700, mx: 'auto' }}>
            Our platform is built using cutting-edge technologies to ensure fast, reliable, and secure learning experiences.
          </Typography>
          <Stack
            direction="row"
            spacing={2}
            justifyContent="center"
            flexWrap="wrap"
            sx={{ gap: 2 }}
          >
            {['React', 'Material-UI', 'FastAPI', 'PostgreSQL', 'Docker', 'Cloud Storage'].map((tech) => (
              <Chip
                key={tech}
                label={tech}
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  py: 2.5,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  },
                }}
              />
            ))}
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default About;
