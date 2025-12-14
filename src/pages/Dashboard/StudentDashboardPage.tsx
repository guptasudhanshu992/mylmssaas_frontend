import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Tabs,
  Tab,
  LinearProgress,
  Chip,
  Skeleton,
  Stack,
  Avatar,
  Divider,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import PageHeader from '@/components/PageHeader';
import {
  PlayArrow as PlayIcon,
  EmojiEvents as TrophyIcon,
  School as SchoolIcon,
  Star as StarIcon,
  AccessTime as TimeIcon,
  MoreVert as MoreIcon,
  WorkspacePremium as CertificateIcon,
  BookmarkBorder as BookmarkIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { courseService, Enrollment, Certificate } from '@/services/api/courseService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function StudentDashboardPage() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);

  const loadEnrollments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await courseService.getMyEnrollments();
      setEnrollments(response?.enrollments || []);
    } catch (error) {
      console.error('Failed to load enrollments:', error);
      setEnrollments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCertificates = useCallback(async () => {
    try {
      const response = await courseService.getMyCertificates();
      setCertificates(response?.certificates || []);
    } catch (error) {
      console.error('Failed to load certificates:', error);
    }
  }, []);

  useEffect(() => {
    loadEnrollments();
    loadCertificates();
  }, [loadEnrollments, loadCertificates]);

  const handleContinueLearning = (enrollment: Enrollment) => {
    if (enrollment.course) {
      navigate(`/learn/${enrollment.course.slug}`);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, courseId: number) => {
    setMenuAnchor(event.currentTarget);
    setSelectedCourseId(courseId);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedCourseId(null);
  };

  const handleWriteReview = () => {
    if (selectedCourseId) {
      // Navigate to review page or open review modal
      handleMenuClose();
    }
  };

  const handleDownloadCertificate = async (certificateId: number) => {
    try {
      const blob = await courseService.downloadCertificate(certificateId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${certificateId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download certificate:', error);
    }
  };

  // Filter enrollments
  const inProgressCourses = enrollments.filter(e => e.status === 'active' && e.progress_percentage < 100);
  const completedCourses = enrollments.filter(e => e.status === 'completed' || e.progress_percentage === 100);
  const allCourses = enrollments;

  // Stats
  const totalCourses = enrollments.length;
  const coursesCompleted = completedCourses.length;
  const totalHoursLearned = enrollments.reduce((acc, e) => 
    acc + (e.course?.duration_hours || 0) * (e.progress_percentage / 100), 0
  );
  const certificatesEarned = certificates.length;

  const StatCard = ({ icon, value, label, color, sx }: { icon: React.ReactNode; value: string | number; label: string; color: string; sx?: any }) => (
    <Paper sx={{ p: 3, textAlign: 'center', ...sx }}>
      <Avatar sx={{ bgcolor: color, width: 56, height: 56, mx: 'auto', mb: 1 }}>
        {icon}
      </Avatar>
      <Typography variant="h4" fontWeight="bold">{value}</Typography>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Paper>
  );

  const CourseCard = ({ enrollment }: { enrollment: Enrollment }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="160"
          image={enrollment.course?.thumbnail_url || '/placeholder-course.jpg'}
          alt={enrollment.course?.title}
          sx={{ cursor: 'pointer' }}
          onClick={() => handleContinueLearning(enrollment)}
        />
        {enrollment.progress_percentage === 100 && (
          <Chip
            label="Completed"
            color="success"
            size="small"
            sx={{ position: 'absolute', top: 8, left: 8 }}
          />
        )}
        <IconButton
          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'background.paper' }}
          size="small"
          onClick={(e) => handleMenuOpen(e, enrollment.course_id)}
        >
          <MoreIcon fontSize="small" />
        </IconButton>
      </Box>
      
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography
          variant="subtitle1"
          fontWeight="medium"
          sx={{
            cursor: 'pointer',
            '&:hover': { color: 'primary.main' },
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}
          onClick={() => handleContinueLearning(enrollment)}
        >
          {enrollment.course?.title}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          By {enrollment.course?.instructor_name || 'Instructor'}
        </Typography>
        
        <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Progress
            </Typography>
            <Typography variant="caption" fontWeight="medium">
              {Math.round(enrollment.progress_percentage)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={enrollment.progress_percentage}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Box>
      </CardContent>
      
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant={enrollment.progress_percentage === 100 ? 'outlined' : 'contained'}
          startIcon={<PlayIcon />}
          onClick={() => handleContinueLearning(enrollment)}
        >
          {enrollment.progress_percentage === 100 ? 'Review' : 'Continue'}
        </Button>
      </CardActions>
    </Card>
  );

  const CourseCardSkeleton = () => (
    <Card>
      <Skeleton variant="rectangular" height={160} />
      <CardContent>
        <Skeleton variant="text" height={28} />
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="rectangular" height={6} sx={{ mt: 2, borderRadius: 1 }} />
      </CardContent>
      <CardActions sx={{ p: 2 }}>
        <Skeleton variant="rectangular" width="100%" height={36} />
      </CardActions>
    </Card>
  );

  const CertificateCard = ({ certificate }: { certificate: Certificate }) => (
    <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48 }}>
        <TrophyIcon />
      </Avatar>
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2">{certificate.course_title}</Typography>
        <Typography variant="caption" color="text.secondary">
          Issued on {new Date(certificate.issued_at).toLocaleDateString()}
        </Typography>
      </Box>
      <Button
        variant="outlined"
        size="small"
        onClick={() => handleDownloadCertificate(certificate.id)}
      >
        Download
      </Button>
    </Paper>
  );

  return (
    <>
      <PageHeader
        title="My Learning"
        subtitle="Track your progress and continue where you left off"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'My Learning' }]}
        variant="courses"
        compact
      />

      <Container maxWidth="lg" sx={{ pt: 0, pb: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Stats */}
      <Grid container spacing={3} sx={{ mt:2, mb: 4, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 4 } }}>
        {/* Make cards stretch full width */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
              <StatCard icon={<SchoolIcon />} value={totalCourses} label="Enrolled Courses" color="primary.main" />
            </Grid>
            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
              <StatCard icon={<StarIcon />} value={coursesCompleted} label="Completed" color="success.main" />
            </Grid>
            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
              <StatCard icon={<TimeIcon />} value={`${Math.round(totalHoursLearned)}h`} label="Hours Learned" color="info.main" />
            </Grid>
            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
              <StatCard icon={<TrophyIcon />} value={certificatesEarned} label="Certificates" color="warning.main" />
            </Grid>
          </Grid>
        </Grid>
      {/* End Stats Grid */}
      </Grid>

      {/* Tabs and Content */}
      <Paper sx={{ mb: 3, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 4 } }}>
        <Tabs
          value={tabValue}
          onChange={(_, v) => setTabValue(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={`All Courses (${allCourses.length})`} />
          <Tab label={`In Progress (${inProgressCourses.length})`} />
          <Tab label={`Completed (${completedCourses.length})`} />
          <Tab label={`Certificates (${certificates.length})`} />
        </Tabs>

        {/* All Courses Tab */}
        <Box sx={{ p: 3 }}>
          <TabPanel value={tabValue} index={0}>
            {loading ? (
              <Grid container spacing={3}>
                {[1, 2, 3, 4].map(i => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                    <CourseCardSkeleton />
                  </Grid>
                ))}
              </Grid>
            ) : allCourses.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <SchoolIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No courses yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Start your learning journey by enrolling in a course
                </Typography>
                <Button variant="contained" onClick={() => navigate('/courses')}>
                  Browse Courses
                </Button>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {allCourses.map(enrollment => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={enrollment.id}>
                    <CourseCard enrollment={enrollment} />
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

      {/* In Progress Tab */}
      <TabPanel value={tabValue} index={1}>
        {inProgressCourses.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <RefreshIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No courses in progress
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start a new course or continue a completed one
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {inProgressCourses.map(enrollment => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={enrollment.id}>
                <CourseCard enrollment={enrollment} />
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Completed Tab */}
      <TabPanel value={tabValue} index={2}>
        {completedCourses.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <TrophyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No completed courses yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Keep learning to complete your first course!
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {completedCourses.map(enrollment => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={enrollment.id}>
                <CourseCard enrollment={enrollment} />
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Certificates Tab */}
      <TabPanel value={tabValue} index={3}>
        {certificates.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CertificateIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No certificates yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Complete a course to earn your first certificate
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            {certificates.map(certificate => (
              <CertificateCard key={certificate.id} certificate={certificate} />
            ))}
          </Stack>
        )}
      </TabPanel>
        </Box>
      </Paper>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleWriteReview}>
          <StarIcon fontSize="small" sx={{ mr: 1 }} />
          Write a Review
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <BookmarkIcon fontSize="small" sx={{ mr: 1 }} />
          Add Bookmark
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleMenuClose}>
          Course Details
        </MenuItem>
      </Menu>
    </Container>
    </>
  );
}
