import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Button,
  Chip,
  Rating,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Tab,
  Tabs,
  Skeleton,
  Card,
  CardContent,
  IconButton,
  Stack,
  Alert
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  PlayCircle as PlayIcon,
  Lock as LockIcon,
  CheckCircle as CheckIcon,
  AccessTime as TimeIcon,
  People as PeopleIcon,
  Star as StarIcon,
  Language as LanguageIcon,
  Update as UpdateIcon,
  Description as DescriptionIcon,
  EmojiEvents as TrophyIcon,
  ShoppingCart as CartIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Share as ShareIcon,
  PlayArrow as PlayArrowIcon
} from '@mui/icons-material';
import { courseService, Course, Module, Review } from '@/services/api/courseService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course & { modules?: Module[] } | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [expandedModules, setExpandedModules] = useState<number[]>([]);

  const loadCourse = useCallback(async () => {
    if (!slug) return;
    
    setLoading(true);
    try {
      const response = await courseService.getCourse(slug);
      // Response can be { success: true, data: {...} } or direct { course: {...}, modules: [...] }
      const responseData = response.data || response;
      
      if (responseData) {
        // Backend returns { course: {...}, category: {...}, modules: [...] }
        const courseData = responseData.course || responseData;
        const modulesData = responseData.modules || [];
        setCourse({ ...courseData, modules: modulesData });
        // Check enrollment status
        try {
          await courseService.getEnrollment(courseData.id);
          setEnrolled(true);
        } catch {
          setEnrolled(false);
        }
      }
    } catch (error) {
      console.error('Failed to load course:', error);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  const loadReviews = useCallback(async () => {
    if (!course) return;
    
    try {
      const response = await courseService.getCourseReviews(course.id);
      const responseData = response.data || response;
      if (responseData) {
        setReviews(responseData.reviews || []);
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  }, [course]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  useEffect(() => {
    if (course) {
      loadReviews();
    }
  }, [course, loadReviews]);

  const handleAddToCart = async () => {
    if (!course) return;
    try {
      await courseService.addToCart(course.id);
      navigate('/cart');
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const handleToggleWishlist = async () => {
    if (!course) return;
    try {
      if (inWishlist) {
        await courseService.removeFromWishlist(course.id);
      } else {
        await courseService.addToWishlist(course.id);
      }
      setInWishlist(!inWishlist);
    } catch (error) {
      console.error('Failed to update wishlist:', error);
    }
  };

  const handleStartLearning = () => {
    if (course?.modules?.[0]?.lessons?.[0]) {
      navigate(`/learn/${course.slug}/lesson/${course.modules[0].lessons[0].id}`);
    }
  };

  const handleModuleToggle = (moduleId: number) => {
    setExpandedModules(prev =>
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes} min`;
  };

  const getTotalLessons = () => {
    return course?.modules?.reduce((acc, mod) => acc + (mod.lessons?.length || mod.lesson_count || 0), 0) || 0;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            <Skeleton variant="text" height={60} />
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="rectangular" height={400} sx={{ mt: 2 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rectangular" height={400} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Course not found</Alert>
      </Container>
    );
  }

  return (
    <>
      {/* Hero Section */}
      <Box sx={{ bgcolor: 'grey.900', color: 'white', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={8}>
              <Chip
                label={course.level}
                size="small"
                sx={{ mb: 2, textTransform: 'capitalize', bgcolor: 'primary.main' }}
              />
              
              <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
                {course.title}
              </Typography>
              
              <Typography variant="body1" sx={{ mb: 3, color: 'grey.300' }}>
                {course.description}
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={course.average_rating} precision={0.5} readOnly size="small" />
                  <Typography variant="body2">
                    {course.average_rating.toFixed(1)} ({course.total_reviews} reviews)
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <PeopleIcon fontSize="small" />
                  <Typography variant="body2">{course.total_students} students</Typography>
                </Box>
              </Box>
              
              <Typography variant="body2" sx={{ mb: 2 }}>
                Created by <strong>{course.instructor_name || 'Instructor'}</strong>
              </Typography>
              
              <Stack direction="row" spacing={3} sx={{ color: 'grey.400' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <UpdateIcon fontSize="small" />
                  <Typography variant="body2">
                    Last updated {new Date(course.updated_at || course.created_at).toLocaleDateString()}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <LanguageIcon fontSize="small" />
                  <Typography variant="body2">{course.language?.toUpperCase() || 'EN'}</Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* What You'll Learn */}
            {course.what_you_learn && course.what_you_learn.length > 0 && (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h5" gutterBottom fontWeight="bold">
                  What you'll learn
                </Typography>
                <Grid container spacing={1}>
                  {course.what_you_learn.map((item, index) => (
                    <Grid item xs={12} sm={6} key={index}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <CheckIcon color="success" fontSize="small" />
                        <Typography variant="body2">{item}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            )}

            {/* Tabs */}
            <Paper sx={{ mb: 3 }}>
              <Tabs
                value={tabValue}
                onChange={(_, v) => setTabValue(v)}
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab label="Curriculum" />
                <Tab label="Overview" />
                <Tab label="Reviews" />
                <Tab label="Instructor" />
              </Tabs>
              
              {/* Curriculum Tab */}
              <TabPanel value={tabValue} index={0}>
                <Box sx={{ px: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {course.modules?.length || 0} sections • {getTotalLessons()} lessons
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => {
                        if (expandedModules.length === course.modules?.length) {
                          setExpandedModules([]);
                        } else {
                          setExpandedModules(course.modules?.map(m => m.id) || []);
                        }
                      }}
                    >
                      {expandedModules.length === course.modules?.length ? 'Collapse all' : 'Expand all'}
                    </Button>
                  </Box>
                  
                  {course.modules?.map((module, index) => (
                    <Accordion
                      key={module.id}
                      expanded={expandedModules.includes(module.id)}
                      onChange={() => handleModuleToggle(module.id)}
                      sx={{ mb: 1 }}
                    >
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', pr: 2 }}>
                          <Typography fontWeight="medium">
                            Section {index + 1}: {module.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {module.lesson_count || module.lessons?.length || 0} lessons • {module.duration_minutes || 0} min
                          </Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <List dense disablePadding>
                          {module.lessons?.map((lesson) => (
                            <ListItem
                              key={lesson.id}
                              sx={{
                                py: 1,
                                borderRadius: 1,
                                '&:hover': { bgcolor: 'action.hover' }
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 36 }}>
                                {lesson.is_free_preview ? (
                                  <PlayIcon color="primary" />
                                ) : enrolled ? (
                                  <PlayIcon />
                                ) : (
                                  <LockIcon color="disabled" />
                                )}
                              </ListItemIcon>
                              <ListItemText
                                primary={lesson.title}
                                secondary={formatDuration(lesson.duration_seconds)}
                              />
                              {lesson.is_free_preview && !enrolled && (
                                <Chip label="Preview" size="small" variant="outlined" />
                              )}
                            </ListItem>
                          ))}
                        </List>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              </TabPanel>
              
              {/* Overview Tab */}
              <TabPanel value={tabValue} index={1}>
                <Box sx={{ px: 2 }}>
                  <Typography variant="h6" gutterBottom>Description</Typography>
                  <Typography variant="body1" paragraph>
                    {course.description}
                  </Typography>
                  
                  {course.requirements && course.requirements.length > 0 && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                        Requirements
                      </Typography>
                      <List dense>
                        {course.requirements.map((req, index) => (
                          <ListItem key={index}>
                            <ListItemIcon sx={{ minWidth: 32 }}>•</ListItemIcon>
                            <ListItemText primary={req} />
                          </ListItem>
                        ))}
                      </List>
                    </>
                  )}
                  
                  {course.target_audience && course.target_audience.length > 0 && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                        Who this course is for
                      </Typography>
                      <List dense>
                        {course.target_audience.map((audience, index) => (
                          <ListItem key={index}>
                            <ListItemIcon sx={{ minWidth: 32 }}>•</ListItemIcon>
                            <ListItemText primary={audience} />
                          </ListItem>
                        ))}
                      </List>
                    </>
                  )}
                </Box>
              </TabPanel>
              
              {/* Reviews Tab */}
              <TabPanel value={tabValue} index={2}>
                <Box sx={{ px: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h2" fontWeight="bold">
                        {course.average_rating.toFixed(1)}
                      </Typography>
                      <Rating value={course.average_rating} precision={0.5} readOnly />
                      <Typography variant="body2" color="text.secondary">
                        Course Rating
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  {reviews.length === 0 ? (
                    <Typography color="text.secondary">No reviews yet.</Typography>
                  ) : (
                    reviews.map((review) => (
                      <Box key={review.id} sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                          <Avatar>{review.user_name?.[0] || 'U'}</Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2">{review.user_name}</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Rating value={review.rating} size="small" readOnly />
                              <Typography variant="caption" color="text.secondary">
                                {new Date(review.created_at).toLocaleDateString()}
                              </Typography>
                            </Box>
                            {review.title && (
                              <Typography variant="subtitle1" sx={{ mt: 1 }}>
                                {review.title}
                              </Typography>
                            )}
                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                              {review.content}
                            </Typography>
                            {review.instructor_reply && (
                              <Paper
                                variant="outlined"
                                sx={{ mt: 2, p: 2, bgcolor: 'grey.50' }}
                              >
                                <Typography variant="caption" fontWeight="bold">
                                  Instructor Response:
                                </Typography>
                                <Typography variant="body2">{review.instructor_reply}</Typography>
                              </Paper>
                            )}
                          </Box>
                        </Box>
                        <Divider sx={{ mt: 2 }} />
                      </Box>
                    ))
                  )}
                </Box>
              </TabPanel>
              
              {/* Instructor Tab */}
              <TabPanel value={tabValue} index={3}>
                <Box sx={{ px: 2 }}>
                  <Box sx={{ display: 'flex', gap: 3 }}>
                    <Avatar sx={{ width: 100, height: 100 }}>
                      {course.instructor_name?.[0] || 'I'}
                    </Avatar>
                    <Box>
                      <Typography variant="h6">{course.instructor_name || 'Instructor'}</Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Course Instructor
                      </Typography>
                      <Stack direction="row" spacing={3} sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <StarIcon fontSize="small" color="warning" />
                          <Typography variant="body2">4.8 Instructor Rating</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PeopleIcon fontSize="small" />
                          <Typography variant="body2">50,000+ Students</Typography>
                        </Box>
                      </Stack>
                    </Box>
                  </Box>
                </Box>
              </TabPanel>
            </Paper>
          </Grid>

          {/* Sidebar - Purchase Card */}
          <Grid item xs={12} md={4}>
            <Card
              sx={{
                position: 'sticky',
                top: 80
              }}
            >
              {course.preview_video_url && (
                <Box
                  sx={{
                    position: 'relative',
                    paddingTop: '56.25%',
                    bgcolor: 'grey.900'
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <IconButton
                      sx={{
                        bgcolor: 'white',
                        '&:hover': { bgcolor: 'grey.100' }
                      }}
                    >
                      <PlayArrowIcon sx={{ fontSize: 48 }} />
                    </IconButton>
                    <Typography
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        color: 'white'
                      }}
                    >
                      Preview this course
                    </Typography>
                  </Box>
                </Box>
              )}
              
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 2 }}>
                  {course.sale_price ? (
                    <>
                      <Typography variant="h4" fontWeight="bold">
                        ${course.sale_price}
                      </Typography>
                      <Typography
                        variant="h6"
                        color="text.secondary"
                        sx={{ textDecoration: 'line-through' }}
                      >
                        ${course.price}
                      </Typography>
                      <Chip
                        label={`${Math.round((1 - course.sale_price / course.price) * 100)}% off`}
                        color="error"
                        size="small"
                      />
                    </>
                  ) : course.price === 0 ? (
                    <Typography variant="h4" fontWeight="bold" color="success.main">
                      Free
                    </Typography>
                  ) : (
                    <Typography variant="h4" fontWeight="bold">
                      ${course.price}
                    </Typography>
                  )}
                </Box>
                
                {enrolled ? (
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<PlayArrowIcon />}
                    onClick={handleStartLearning}
                    sx={{ mb: 2 }}
                  >
                    Continue Learning
                  </Button>
                ) : (
                  <>
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      startIcon={<CartIcon />}
                      onClick={handleAddToCart}
                      sx={{ mb: 1 }}
                    >
                      Add to Cart
                    </Button>
                    <Button
                      fullWidth
                      variant="outlined"
                      size="large"
                      onClick={() => {
                        handleAddToCart();
                        navigate('/checkout');
                      }}
                      sx={{ mb: 2 }}
                    >
                      Buy Now
                    </Button>
                  </>
                )}
                
                <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={inWishlist ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
                    onClick={handleToggleWishlist}
                  >
                    Wishlist
                  </Button>
                  <Button variant="outlined" fullWidth startIcon={<ShareIcon />}>
                    Share
                  </Button>
                </Stack>
                
                <Typography variant="subtitle2" gutterBottom>
                  This course includes:
                </Typography>
                <List dense>
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <TimeIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={`${course.duration_hours || 0} hours of video`} />
                  </ListItem>
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <DescriptionIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={`${getTotalLessons()} lessons`} />
                  </ListItem>
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <TrophyIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Certificate of completion" />
                  </ListItem>
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <TimeIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Lifetime access" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
