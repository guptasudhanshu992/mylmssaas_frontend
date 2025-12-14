import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Button,
  LinearProgress,
  Drawer,
  useMediaQuery,
  useTheme,
  Tabs,
  Tab,
  Alert,
  Skeleton,
  TextField,
  Collapse,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  PlayCircle as PlayIcon,
  CheckCircle as CheckIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  NavigateBefore as PrevIcon,
  NavigateNext as NextIcon,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Note as NoteIcon,
  Description as DescriptionIcon,
  Quiz as QuizIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { courseService, Course, Module, Lesson, LessonContent, LessonProgress } from '@/services/api/courseService';
import { VideoPlayer } from '@/components/VideoPlayer';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ p: 2 }}>{children}</Box>}
    </div>
  );
}

export default function CoursePlayerPage() {
  const { courseSlug, lessonId } = useParams<{ courseSlug: string; lessonId: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [course, setCourse] = useState<Course & { modules?: Module[] } | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson & { contents?: LessonContent[] } | null>(null);
  const [lessonProgress, setLessonProgress] = useState<Record<number, LessonProgress>>({});
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [tabValue, setTabValue] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [notes, setNotes] = useState('');
  const [courseProgress, setCourseProgress] = useState(0);
  
  // Refs for progress tracking
  const lastSavedPositionRef = useRef<number>(0);
  const progressUpdateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Flatten lessons for navigation
  const allLessons = course?.modules?.flatMap(m => m.lessons || []) || [];
  const currentLessonIndex = allLessons.findIndex(l => l.id === Number(lessonId));

  const loadCourse = useCallback(async () => {
    if (!courseSlug) return;
    
    try {
      const response = await courseService.getCourse(courseSlug);
      // Handle both wrapped {success, data} and direct {course, modules} response formats
      const courseData = response.data?.course || (response as any).course;
      const modulesData = response.data?.modules || (response as any).modules;
      
      if (courseData) {
        setCourse({ ...courseData, modules: modulesData || [] });
        
        // Load progress
        try {
          const progressResponse = await courseService.getCourseProgress(courseData.id);
          const progressData = progressResponse.data || progressResponse;
          if (progressData?.lessons) {
            const progressMap: Record<number, LessonProgress> = {};
            progressData.lessons.forEach((lp: LessonProgress) => {
              progressMap[lp.lesson_id] = lp;
            });
            setLessonProgress(progressMap);
            setCourseProgress(progressData.progress_percentage || 0);
          }
        } catch {
          // No progress yet
        }
      }
    } catch (error) {
      console.error('Failed to load course:', error);
    }
  }, [courseSlug]);

  const loadLesson = useCallback(async () => {
    if (!lessonId) return;
    
    setLoading(true);
    try {
      const response = await courseService.getLesson(Number(lessonId));
      // Handle both wrapped {success, data} and direct response formats
      const lessonData = response.data || response;
      if (lessonData) {
        setCurrentLesson(lessonData);
      }
    } catch (error) {
      console.error('Failed to load lesson:', error);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  // Auto-navigate to first lesson if no lessonId in URL
  useEffect(() => {
    if (course && !lessonId) {
      const firstModule = course.modules?.find(m => m.lessons && m.lessons.length > 0);
      if (firstModule && firstModule.lessons && firstModule.lessons.length > 0) {
        const firstLesson = firstModule.lessons[0];
        navigate(`/learn/${courseSlug}/lesson/${firstLesson.id}`, { replace: true });
      }
    }
  }, [course, lessonId, courseSlug, navigate]);

  // Video.js callback handlers
  const handleVideoTimeUpdate = useCallback((currentTime: number, duration: number) => {
    if (!currentLesson || !duration) return;
    
    // Debounced progress save - only save if position changed significantly
    if (Math.abs(currentTime - lastSavedPositionRef.current) >= 10) {
      lastSavedPositionRef.current = currentTime;
      
      if (progressUpdateTimeoutRef.current) {
        clearTimeout(progressUpdateTimeoutRef.current);
      }
      
      progressUpdateTimeoutRef.current = setTimeout(() => {
        courseService.updateWatchProgress(
          currentLesson.id,
          Math.floor(currentTime),
          Math.floor(duration)
        ).catch(err => console.error('Failed to save progress:', err));
      }, 1000);
    }
  }, [currentLesson]);

  const handleVideoPause = useCallback((currentTime: number) => {
    if (!currentLesson) return;
    
    // Save progress immediately on pause
    lastSavedPositionRef.current = currentTime;
    courseService.updateWatchProgress(
      currentLesson.id,
      Math.floor(currentTime),
      0
    ).catch(err => console.error('Failed to save progress:', err));
  }, [currentLesson]);

  const handleVideoEnded = useCallback(async () => {
    if (!currentLesson) return;
    
    try {
      await courseService.markLessonComplete(currentLesson.id);
      setLessonProgress(prev => ({
        ...prev,
        [currentLesson.id]: { ...prev[currentLesson.id], is_completed: true }
      }));
      
      // Auto-advance to next lesson
      if (currentLessonIndex < allLessons.length - 1) {
        const nextLesson = allLessons[currentLessonIndex + 1];
        navigate(`/learn/${courseSlug}/lesson/${nextLesson.id}`);
      }
    } catch (error) {
      console.error('Failed to mark lesson complete:', error);
    }
  }, [currentLesson, currentLessonIndex, allLessons, courseSlug, navigate]);

  // Cleanup progress timeout on unmount
  useEffect(() => {
    return () => {
      if (progressUpdateTimeoutRef.current) {
        clearTimeout(progressUpdateTimeoutRef.current);
      }
    };
  }, []);

  const handleLessonClick = (lesson: Lesson) => {
    navigate(`/learn/${courseSlug}/lesson/${lesson.id}`);
    if (isMobile) setSidebarOpen(false);
  };

  const handleMarkComplete = async () => {
    if (!currentLesson) return;
    
    try {
      await courseService.markLessonComplete(currentLesson.id);
      setLessonProgress(prev => ({
        ...prev,
        [currentLesson.id]: { ...prev[currentLesson.id], is_completed: true }
      }));
    } catch (error) {
      console.error('Failed to mark lesson complete:', error);
    }
  };

  const handlePrevLesson = () => {
    if (currentLessonIndex > 0) {
      const prevLesson = allLessons[currentLessonIndex - 1];
      navigate(`/learn/${courseSlug}/lesson/${prevLesson.id}`);
    }
  };

  const handleNextLesson = () => {
    if (currentLessonIndex < allLessons.length - 1) {
      const nextLesson = allLessons[currentLessonIndex + 1];
      navigate(`/learn/${courseSlug}/lesson/${nextLesson.id}`);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const Sidebar = () => (
    <Box
      sx={{
        width: 360,
        height: '100%',
        overflow: 'auto',
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider'
      }}
    >
      {/* Course Progress */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle2" gutterBottom>
          Your progress
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinearProgress
            variant="determinate"
            value={courseProgress}
            sx={{ flex: 1, height: 8, borderRadius: 4 }}
          />
          <Typography variant="body2" fontWeight="medium">
            {Math.round(courseProgress)}%
          </Typography>
        </Box>
      </Box>
      
      {/* Course Content */}
      <Box sx={{ p: 1 }}>
        {course?.modules?.map((module, moduleIndex) => (
          <Accordion
            key={module.id}
            defaultExpanded={module.lessons?.some(l => l.id === Number(lessonId))}
            disableGutters
            sx={{
              boxShadow: 'none',
              '&:before': { display: 'none' }
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Section {moduleIndex + 1}
                </Typography>
                <Typography variant="subtitle2">{module.title}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {module.lessons?.filter(l => lessonProgress[l.id]?.is_completed).length || 0} / {module.lessons?.length || 0}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              <List dense disablePadding>
                {module.lessons?.map((lesson) => {
                  const isActive = lesson.id === Number(lessonId);
                  const isCompleted = lessonProgress[lesson.id]?.is_completed;
                  
                  return (
                    <ListItem key={lesson.id} disablePadding>
                      <ListItemButton
                        selected={isActive}
                        onClick={() => handleLessonClick(lesson)}
                        sx={{
                          py: 1.5,
                          pl: 3,
                          borderLeft: isActive ? 3 : 0,
                          borderColor: 'primary.main'
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          {isCompleted ? (
                            <CheckIcon color="success" fontSize="small" />
                          ) : (
                            <PlayIcon color={isActive ? 'primary' : 'action'} fontSize="small" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={lesson.title}
                          secondary={formatDuration(lesson.duration_seconds)}
                          primaryTypographyProps={{
                            variant: 'body2',
                            fontWeight: isActive ? 'bold' : 'regular',
                            sx: {
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }
                          }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </Box>
  );

  const VideoContent = () => {
    const videoContent = currentLesson?.contents?.find(c => 
      c.content_type === 'video' || c.content_type === 'VIDEO' || 
      c.content_type === 'video_embed' || c.content_type === 'VIDEO_EMBED'
    );

    // Get saved position for resuming
    const savedPosition = currentLesson 
      ? lessonProgress[currentLesson.id]?.last_position_seconds || 0 
      : 0;
    // Resume from 5 seconds before for context
    const startTime = savedPosition > 5 ? savedPosition - 5 : 0;

    if (!currentLesson) {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 400,
            bgcolor: 'grey.900',
            color: 'white',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Typography>Loading lesson...</Typography>
        </Box>
      );
    }

    if (!videoContent) {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 400,
            bgcolor: 'grey.900',
            color: 'white',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Typography>No video content available for this lesson</Typography>
          <Typography variant="body2" color="grey.500">
            Lesson: {currentLesson.title} (ID: {currentLesson.id})
          </Typography>
          <Typography variant="body2" color="grey.500">
            Contents: {currentLesson.contents?.length || 0} items
          </Typography>
        </Box>
      );
    }

    if (!videoContent.video_url && !videoContent.embed_code) {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 400,
            bgcolor: 'grey.900',
            color: 'white',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Typography>Video URL not configured</Typography>
          <Typography variant="body2" color="grey.500">
            Content type: {videoContent.content_type}
          </Typography>
        </Box>
      );
    }

    // Handle embedded videos (YouTube, Vimeo)
    if (videoContent.content_type === 'video_embed' || videoContent.content_type === 'VIDEO_EMBED') {
      if (videoContent.embed_code) {
        return (
          <Box
            sx={{ position: 'relative', paddingTop: '56.25%', bgcolor: 'black' }}
            dangerouslySetInnerHTML={{ __html: videoContent.embed_code }}
          />
        );
      }
    }

    // Use Video.js player for direct video files
    return (
      <Box sx={{ position: 'relative', width: '100%', bgcolor: 'black' }}>
        <VideoPlayer
          key={`video-${currentLesson.id}`}
          src={videoContent.video_url!}
          poster={videoContent.thumbnail_url}
          startTime={startTime}
          onTimeUpdate={handleVideoTimeUpdate}
          onPause={handleVideoPause}
          onEnded={handleVideoEnded}
          onError={(error) => console.error('Video error:', error)}
        />
      </Box>
    );
  };

  if (!course) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Course not found or access denied</Alert>
        <Button onClick={() => navigate('/courses')} sx={{ mt: 2 }}>
          Browse Courses
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      {isMobile ? (
        <Drawer
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          PaperProps={{ sx: { width: 360 } }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
            <IconButton onClick={() => setSidebarOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Sidebar />
        </Drawer>
      ) : (
        <Collapse in={sidebarOpen} orientation="horizontal">
          <Sidebar />
        </Collapse>
      )}

      {/* Main Content */}
      <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Top Bar */}
        <AppBar position="static" color="default" elevation={0}>
          <Toolbar>
            <IconButton
              edge="start"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            
            <Typography
              variant="subtitle1"
              sx={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {course?.title}
            </Typography>
            
            <Button
              variant="text"
              onClick={() => navigate(`/courses/${courseSlug}`)}
            >
              Back to Course
            </Button>
          </Toolbar>
        </AppBar>

        {/* Video Player */}
        {loading ? (
          <Skeleton variant="rectangular" height={400} />
        ) : (
          <VideoContent />
        )}

        {/* Lesson Info & Navigation */}
        <Paper sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h6">
                {currentLesson?.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatDuration(currentLesson?.duration_seconds || 0)}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton onClick={() => setIsBookmarked(!isBookmarked)}>
                {isBookmarked ? <BookmarkIcon color="primary" /> : <BookmarkBorderIcon />}
              </IconButton>
              
              <Button
                variant="outlined"
                size="small"
                disabled={currentLessonIndex === 0}
                startIcon={<PrevIcon />}
                onClick={handlePrevLesson}
              >
                Prev
              </Button>
              
              {!lessonProgress[Number(lessonId)]?.is_completed && (
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<CheckIcon />}
                  onClick={handleMarkComplete}
                >
                  Complete
                </Button>
              )}
              
              <Button
                variant="outlined"
                size="small"
                disabled={currentLessonIndex === allLessons.length - 1}
                endIcon={<NextIcon />}
                onClick={handleNextLesson}
              >
                Next
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Tabs */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <Tabs
            value={tabValue}
            onChange={(_, v) => setTabValue(v)}
            sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
          >
            <Tab icon={<DescriptionIcon />} iconPosition="start" label="Overview" />
            <Tab icon={<NoteIcon />} iconPosition="start" label="Notes" />
            <Tab icon={<DownloadIcon />} iconPosition="start" label="Resources" />
            {currentLesson?.requires_quiz_pass && (
              <Tab icon={<QuizIcon />} iconPosition="start" label="Quiz" />
            )}
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            <Typography variant="body1">
              {currentLesson?.description || 'No description available for this lesson.'}
            </Typography>
            
            {currentLesson?.contents?.find(c => c.content_type === 'text') && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>Lesson Content</Typography>
                <div
                  dangerouslySetInnerHTML={{
                    __html: currentLesson.contents.find(c => c.content_type === 'text')?.text_content || ''
                  }}
                />
              </Box>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Typography variant="subtitle2" gutterBottom>
              Your Notes
            </Typography>
            <TextField
              multiline
              fullWidth
              rows={6}
              placeholder="Take notes here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              variant="outlined"
            />
            <Button sx={{ mt: 2 }} variant="contained" size="small">
              Save Notes
            </Button>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Typography variant="subtitle2" gutterBottom>
              Downloadable Resources
            </Typography>
            <List>
              {currentLesson?.contents
                ?.filter(c => c.content_type === 'download' || c.content_type === 'pdf')
                .map((resource) => (
                  <ListItem key={resource.id} disablePadding>
                    <ListItemButton
                      component="a"
                      href={resource.file_url}
                      target="_blank"
                    >
                      <ListItemIcon>
                        <DownloadIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={resource.file_name || 'Download'}
                        secondary={resource.file_size ? `${(resource.file_size / 1024).toFixed(1)} KB` : ''}
                      />
                    </ListItemButton>
                  </ListItem>
                )) || (
                  <Typography variant="body2" color="text.secondary">
                    No resources available for this lesson.
                  </Typography>
                )}
            </List>
          </TabPanel>

          {currentLesson?.requires_quiz_pass && (
            <TabPanel value={tabValue} index={3}>
              <Alert severity="info" sx={{ mb: 2 }}>
                Complete the quiz to mark this lesson as finished
              </Alert>
              <Button variant="contained" startIcon={<QuizIcon />}>
                Start Quiz
              </Button>
            </TabPanel>
          )}
        </Box>
      </Box>
    </Box>
  );
}
