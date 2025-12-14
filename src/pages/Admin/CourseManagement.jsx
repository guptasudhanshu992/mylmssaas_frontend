/**
 * Course Management Component for Admin Dashboard
 * Allows admins to create, edit, and manage courses with full content management
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Switch,
  FormControlLabel,
  Radio,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  Tooltip,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  ListItemIcon,
  Divider,
  Breadcrumbs,
  Link,
  Collapse,
  Drawer,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  VisibilityOff as HideIcon,
  School as CourseIcon,
  Category as CategoryIcon,
  ExpandMore as ExpandMoreIcon,
  PlayLesson as LessonIcon,
  VideoLibrary as ModuleIcon,
  Star as StarIcon,
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  ArrowBack as BackIcon,
  DragIndicator as DragIcon,
  PlayCircle as VideoIcon,
  Article as TextIcon,
  Quiz as QuizIcon,
  Assignment as AssignmentIcon,
  CloudUpload as UploadIcon,
  ContentCopy as DuplicateIcon,
  ExpandLess as CollapseIcon,
  ExpandMore as ExpandIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  CheckCircle as PublishedIcon,
  Schedule as DraftIcon,
  Preview as PreviewIcon,
  Settings as SettingsIcon,
  Save as SaveIcon,
  Extension as ScormIcon,
} from '@mui/icons-material';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';
import MediaLibrary from './MediaLibrary';
import { blogAdminApi } from '../../services/api/blogApi';

const CourseManagement = () => {
  const { showSuccess, showError } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [courseFormTab, setCourseFormTab] = useState(0); // Tab within course form
  const [contentViewTab, setContentViewTab] = useState(0); // Tab within content management view
  
  // View state - 'list', 'content', 'course-form'
  const [viewMode, setViewMode] = useState('list');
  const [selectedCourseForContent, setSelectedCourseForContent] = useState(null);
  
  // Data states
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});
  
  // Dialog states
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [lessonDialogOpen, setLessonDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState('course');
  
  // Selected items for editing
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  
  // Form states
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    short_description: '',
    category_id: '',
    price: 0,
    discounted_price: null,
    level: 'beginner',
    language: 'English',
    thumbnail_url: '',
    preview_video_url: '',
    is_published: false,
    is_featured: false,
    is_free: false,
  });
  
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    icon: '',
    is_active: true,
  });
  
  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    sort_order: 0,
    is_published: false,
    is_free_preview: false,
  });
  
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    content_type: 'video',
    sort_order: 0,
    duration_seconds: 0,
    is_published: false,
    is_free_preview: false,
    is_mandatory: true,
    video_url: '',
    text_content: '',
    // SCORM-specific fields
    scorm_package_url: '',
    scorm_version: '1.2',
    scorm_entry_point: '',
    // Progress tracking settings
    min_watch_percentage: 80,
    requires_completion: true,
    requires_quiz_pass: false,
    passing_score: 70,
  });

  // SCORM Settings for course
  const [scormSettings, setScormSettings] = useState({
    default_scorm_version: '1.2',
    allow_scorm_content: true,
    track_scorm_progress: true,
    scorm_completion_threshold: 80,
    scorm_passing_score: 70,
    allow_scorm_resume: true,
    store_scorm_interactions: true,
  });

  // Quiz settings for course
  const [quizSettings, setQuizSettings] = useState({
    allow_quiz_retakes: true,
    max_quiz_attempts: 3,
    show_quiz_answers: false,
    quiz_time_limit: 0,
    randomize_questions: false,
  });

  // Quiz Management states
  const [quizzes, setQuizzes] = useState([]);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [quizFormData, setQuizFormData] = useState({
    title: '',
    description: '',
    passing_score: 70,
    time_limit: 0,
    is_published: false,
    allow_retakes: false,
    max_attempts: 0,
    show_answers: false,
    randomize_questions: false,
    randomize_answers: false,
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionFormData, setQuestionFormData] = useState({
    question_text: '',
    question_type: 'multiple_choice', // multiple_choice, true_false, short_answer
    options: ['', '', '', ''], // For multiple choice
    correct_answer: 0, // Index of correct answer
    points: 1,
  });
  const [quizDialogOpen, setQuizDialogOpen] = useState(false);
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false);
  const [quizSelectionDialogOpen, setQuizSelectionDialogOpen] = useState(false);
  const [selectedModuleForQuiz, setSelectedModuleForQuiz] = useState(null);

  // Media library states for thumbnail upload
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const [thumbnailTarget, setThumbnailTarget] = useState('courseForm'); // 'courseForm' or 'contentCourseInfo'

  // Video upload states for lesson video
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);

  // Content view course settings (for existing course management)
  const [contentCourseInfo, setContentCourseInfo] = useState({});
  const [contentQuizSettings, setContentQuizSettings] = useState({
    allow_quiz_retakes: true,
    max_quiz_attempts: 3,
    show_quiz_answers: false,
    quiz_time_limit: 0,
    randomize_questions: false,
    randomize_answers: false,
    passing_percentage: 70,
  });
  const [contentScormSettings, setContentScormSettings] = useState({
    default_scorm_version: '1.2',
    allow_scorm_content: true,
    track_scorm_progress: true,
    scorm_completion_threshold: 80,
    scorm_passing_score: 70,
    allow_scorm_resume: true,
    store_scorm_interactions: true,
  });
  
  const [isEditing, setIsEditing] = useState(false);

  // Course form modules (for inline editing)
  const [courseFormModules, setCourseFormModules] = useState([]);
  const [expandedFormModules, setExpandedFormModules] = useState({});

  // Content types for lessons
  const contentTypes = [
    { value: 'video', label: 'Video', icon: <VideoIcon /> },
    { value: 'video_embed', label: 'Video Embed (YouTube/Vimeo)', icon: <VideoIcon /> },
    { value: 'text', label: 'Text/Article', icon: <TextIcon /> },
    { value: 'quiz', label: 'Quiz', icon: <QuizIcon /> },
    { value: 'assignment', label: 'Assignment', icon: <AssignmentIcon /> },
    { value: 'pdf', label: 'PDF Document', icon: <TextIcon /> },
    { value: 'download', label: 'Downloadable Resource', icon: <UploadIcon /> },
    { value: 'scorm', label: 'SCORM 1.2 Package', icon: <ScormIcon /> },
    { value: 'scorm_2004', label: 'SCORM 2004 Package', icon: <ScormIcon /> },
  ];

  // Thumbnail upload handler
  const handleThumbnailUpload = async (event, target = 'courseForm') => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showError('Image size should be less than 5MB');
      return;
    }

    setThumbnailUploading(true);
    try {
      const result = await blogAdminApi.uploadMedia(file, 'course-thumbnails');
      const imageUrl = result.url || result.file_url;
      
      if (target === 'courseForm') {
        setCourseForm({ ...courseForm, thumbnail_url: imageUrl });
      } else {
        setContentCourseInfo({ ...contentCourseInfo, thumbnail_url: imageUrl });
      }
      showSuccess('Thumbnail uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      showError('Failed to upload thumbnail');
    } finally {
      setThumbnailUploading(false);
    }
  };

  // Handle media selection from library
  const handleMediaSelect = (media) => {
    const imageUrl = media.url || media.file_url;
    if (thumbnailTarget === 'courseForm') {
      setCourseForm({ ...courseForm, thumbnail_url: imageUrl });
    } else {
      setContentCourseInfo({ ...contentCourseInfo, thumbnail_url: imageUrl });
    }
    setMediaLibraryOpen(false);
    showSuccess('Image selected!');
  };

  // Open media library for specific target
  const openMediaLibrary = (target) => {
    setThumbnailTarget(target);
    setMediaLibraryOpen(true);
  };

  // Video upload handler for lessons
  const handleVideoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validVideoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'];
    if (!validVideoTypes.includes(file.type)) {
      showError('Please select a valid video file (MP4, WebM, OGG, MOV, AVI)');
      return;
    }

    // Allow up to 500MB for videos
    if (file.size > 500 * 1024 * 1024) {
      showError('Video size should be less than 500MB');
      return;
    }

    setVideoUploading(true);
    setVideoUploadProgress(0);
    
    // Simulate progress for better UX during upload
    const progressInterval = setInterval(() => {
      setVideoUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 500);
    
    try {
      const result = await blogAdminApi.uploadMedia(file, 'lesson-videos');
      clearInterval(progressInterval);
      setVideoUploadProgress(100);
      const videoUrl = result.url || result.file_url;
      setLessonForm({ ...lessonForm, video_url: videoUrl });
      showSuccess('Video uploaded successfully!');
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Video upload error:', error);
      showError('Failed to upload video');
    } finally {
      setVideoUploading(false);
      setVideoUploadProgress(0);
    }
  };

  // Fetch data
  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/courses/admin/all');
      const data = Array.isArray(response) ? response : (response.data?.courses || response.courses || []);
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      try {
        const response = await apiClient.get('/courses');
        const data = Array.isArray(response) ? response : (response.data?.courses || response.courses || []);
        setCourses(data);
      } catch (err) {
        showError('Failed to load courses');
      }
    } finally {
      setLoading(false);
    }
  }, [showError]);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await apiClient.get('/courses/categories');
      const data = Array.isArray(response) ? response : (response.data?.categories || response.categories || []);
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, []);

  const fetchCourseModules = useCallback(async (courseId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/courses/${courseId}/modules`);
      const data = Array.isArray(response) ? response : (response.data?.modules || response.modules || []);
      setModules(data);
    } catch (error) {
      console.error('Failed to fetch modules:', error);
      setModules([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, [fetchCourses, fetchCategories]);

  // Course content view handlers
  const handleManageContent = async (course) => {
    try {
      // Fetch the full course details with quizzes and modules
      const response = await apiClient.get(`/courses/id/${course.id}?include_modules=true&include_quizzes=true`);
      const fullCourse = response.data?.course || response.course || response;
      const quizzesData = response.data?.quizzes || response.quizzes || (fullCourse.quizzes || []);
      const modulesData = response.data?.modules || response.modules || (fullCourse.modules || []);
      
      setSelectedCourseForContent(fullCourse);
      setContentViewTab(0); // Reset to first tab
      // Initialize course info for editing
      setContentCourseInfo({
        title: fullCourse.title || '',
        description: fullCourse.description || '',
        short_description: fullCourse.short_description || '',
        category_id: fullCourse.category_id || '',
        price: fullCourse.price || 0,
        discounted_price: fullCourse.discounted_price || null,
        level: fullCourse.level || 'beginner',
        language: fullCourse.language || 'English',
        thumbnail_url: fullCourse.thumbnail_url || '',
        preview_video_url: fullCourse.preview_video_url || '',
        is_published: fullCourse.is_published || false,
        is_featured: fullCourse.is_featured || false,
        is_free: fullCourse.is_free || false,
      });
      // Load quizzes and modules from the full course data
      setQuizzes(quizzesData || []);
      setCourseFormModules(modulesData || []);
      setViewMode('content');
      // Set modules for the modules/lessons display
      setModules(modulesData || []);
    } catch (error) {
      console.error('Failed to fetch course details:', error);
      showError('Failed to load course details');
    }
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedCourseForContent(null);
    setModules([]);
    setContentViewTab(0);
  };

  // Save content course info
  const handleSaveContentCourseInfo = async () => {
    try {
      await apiClient.put(`/courses/${selectedCourseForContent.id}`, contentCourseInfo);
      showSuccess('Course updated successfully!');
      // Update the selected course
      setSelectedCourseForContent({ ...selectedCourseForContent, ...contentCourseInfo });
      fetchCourses();
    } catch (error) {
      console.error('Failed to save course:', error);
      showError(error.response?.data?.detail || 'Failed to save course');
    }
  };

  // Module expansion toggle
  const toggleModuleExpand = (moduleId) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  // Course handlers
  const handleOpenCourseDialog = async (course = null) => {
    if (course) {
      try {
        setIsEditing(true);
        
        // Fetch the full course details with quizzes and modules (not just the list view)
        // Use the course ID to fetch complete data from detail endpoint
        const response = await apiClient.get(`/courses/id/${course.id}?include_modules=true&include_quizzes=true`);
        const fullCourse = response.data?.course || response.course || response;
        const quizzesData = response.data?.quizzes || response.quizzes || (fullCourse.quizzes || []);
        const modulesData = response.data?.modules || response.modules || (fullCourse.modules || []);
        
        setCourseForm({
          title: fullCourse.title || '',
          description: fullCourse.description || '',
          short_description: fullCourse.short_description || '',
          category_id: fullCourse.category_id || '',
          price: fullCourse.price || 0,
          discounted_price: fullCourse.discounted_price || null,
          level: fullCourse.level || 'beginner',
          language: fullCourse.language || 'English',
          thumbnail_url: fullCourse.thumbnail_url || '',
          preview_video_url: fullCourse.preview_video_url || '',
          is_published: fullCourse.is_published || false,
          is_featured: fullCourse.is_featured || false,
          is_free: fullCourse.is_free || false,
        });
        // Load quizzes and modules from the full course data
        setQuizzes(quizzesData || []);
        setCourseFormModules(modulesData || []);
        setSelectedCourse(fullCourse);
      } catch (error) {
        console.error('Failed to fetch course details:', error);
        showError('Failed to load course details');
      }
    } else {
      setIsEditing(false);
      setCourseForm({
        title: '',
        description: '',
        short_description: '',
        category_id: '',
        price: 0,
        discounted_price: null,
        level: 'beginner',
        language: 'English',
        thumbnail_url: '',
        preview_video_url: '',
        is_published: false,
        is_featured: false,
        is_free: false,
      });
      // Reset quizzes and modules
      setQuizzes([]);
      setCourseFormModules([]);
      setSelectedCourse(null);
    }
    setViewMode('course-form');
  };

  const handleSaveCourse = async () => {
    try {
      // Validate course data
      if (!courseForm.title) {
        showError('Course title is required');
        return;
      }

      // Prepare course data with quizzes and modules
      const courseData = {
        ...courseForm,
        quizzes: quizzes && quizzes.length > 0 ? quizzes : undefined,
        modules: courseFormModules && courseFormModules.length > 0 ? courseFormModules : undefined,
      };

      console.log('=== COURSE SAVE START ===');
      console.log('Saving course with data:', courseData);
      console.log('Quizzes count:', quizzes?.length);
      console.log('Quizzes data:', JSON.stringify(quizzes, null, 2));
      console.log('Modules count:', courseFormModules?.length);

      if (isEditing && selectedCourse) {
        console.log(`Updating course ${selectedCourse.id}...`);
        const response = await apiClient.put(`/courses/${selectedCourse.id}`, courseData);
        console.log('Course update response:', response);
        showSuccess('Course updated successfully!');
      } else {
        console.log('Creating new course...');
        const response = await apiClient.post('/courses', courseData);
        console.log('Course create response:', response);
        showSuccess('Course created successfully!');
      }
      console.log('=== COURSE SAVE SUCCESS ===');
      setViewMode('list');
      fetchCourses();
    } catch (error) {
      console.error('=== COURSE SAVE ERROR ===');
      console.error('Error object:', error);
      console.error('Error message:', error.message);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      const errorDetail = error.response?.data?.detail || error.message || 'Failed to save course';
      console.error('Final error message:', errorDetail);
      showError(errorDetail);
    }
  };

  const handleTogglePublish = async (course) => {
    try {
      await apiClient.put(`/courses/${course.id}`, {
        is_published: !course.is_published,
      });
      showSuccess(`Course ${!course.is_published ? 'published' : 'unpublished'} successfully!`);
      fetchCourses();
    } catch (error) {
      showError('Failed to update course status');
    }
  };

  const handleToggleFeatured = async (course) => {
    try {
      await apiClient.put(`/courses/${course.id}`, {
        is_featured: !course.is_featured,
      });
      showSuccess(`Course ${!course.is_featured ? 'featured' : 'unfeatured'} successfully!`);
      fetchCourses();
    } catch (error) {
      showError('Failed to update course');
    }
  };

  // Module handlers
  const handleOpenModuleDialog = (module = null) => {
    if (module) {
      setIsEditing(true);
      setModuleForm({
        title: module.title || '',
        description: module.description || '',
        sort_order: module.sort_order || 0,
        is_published: module.is_published || false,
        is_free_preview: module.is_free_preview || false,
      });
      setSelectedModule(module);
    } else {
      setIsEditing(false);
      setModuleForm({
        title: '',
        description: '',
        sort_order: modules.length,
        is_published: false,
        is_free_preview: false,
      });
      setSelectedModule(null);
    }
    setModuleDialogOpen(true);
  };

  const handleSaveModule = async () => {
    try {
      if (isEditing && selectedModule) {
        await apiClient.put(`/courses/modules/${selectedModule.id}`, moduleForm);
        showSuccess('Module updated successfully!');
      } else {
        await apiClient.post(`/courses/${selectedCourseForContent.id}/modules`, moduleForm);
        showSuccess('Module created successfully!');
      }
      setModuleDialogOpen(false);
      fetchCourseModules(selectedCourseForContent.id);
    } catch (error) {
      console.error('Failed to save module:', error);
      showError(error.response?.data?.detail || 'Failed to save module');
    }
  };

  // Lesson handlers
  const handleOpenLessonDialog = (module, lesson = null) => {
    setSelectedModule(module);
    if (lesson) {
      setIsEditing(true);
      setLessonForm({
        title: lesson.title || '',
        description: lesson.description || '',
        content_type: lesson.content_type || 'video',
        sort_order: lesson.sort_order || 0,
        duration_seconds: lesson.duration_seconds || 0,
        is_published: lesson.is_published || false,
        is_free_preview: lesson.is_free_preview || false,
        is_mandatory: lesson.is_mandatory !== false,
        video_url: lesson.video_url || '',
        text_content: lesson.text_content || '',
        // SCORM fields
        scorm_package_url: lesson.scorm_package_url || '',
        scorm_version: lesson.scorm_version || '1.2',
        scorm_entry_point: lesson.scorm_entry_point || '',
        // Progress tracking settings
        min_watch_percentage: lesson.min_watch_percentage || 80,
        requires_completion: lesson.requires_completion !== false,
        requires_quiz_pass: lesson.requires_quiz_pass || false,
        passing_score: lesson.passing_score || 70,
      });
      setSelectedLesson(lesson);
    } else {
      setIsEditing(false);
      const lessonCount = module.lessons?.length || 0;
      setLessonForm({
        title: '',
        description: '',
        content_type: 'video',
        sort_order: lessonCount,
        duration_seconds: 0,
        is_published: false,
        is_free_preview: false,
        is_mandatory: true,
        video_url: '',
        text_content: '',
        // SCORM fields
        scorm_package_url: '',
        scorm_version: '1.2',
        scorm_entry_point: '',
        // Progress tracking settings
        min_watch_percentage: 80,
        requires_completion: true,
        requires_quiz_pass: false,
        passing_score: 70,
      });
      setSelectedLesson(null);
    }
    setLessonDialogOpen(true);
  };

  const handleSaveLesson = async () => {
    try {
      const payload = {
        ...lessonForm,
        slug: lessonForm.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      };
      
      if (isEditing && selectedLesson) {
        await apiClient.put(`/courses/lessons/${selectedLesson.id}`, payload);
        showSuccess('Lesson updated successfully!');
      } else {
        await apiClient.post(`/courses/modules/${selectedModule.id}/lessons`, payload);
        showSuccess('Lesson created successfully!');
      }
      setLessonDialogOpen(false);
      fetchCourseModules(selectedCourseForContent.id);
    } catch (error) {
      console.error('Failed to save lesson:', error);
      showError(error.response?.data?.detail || 'Failed to save lesson');
    }
  };

  // Category handlers
  const handleOpenCategoryDialog = (category = null) => {
    if (category) {
      setIsEditing(true);
      setCategoryForm({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        icon: category.icon || '',
        is_active: category.is_active !== false,
      });
      setSelectedCourse(category);
    } else {
      setIsEditing(false);
      setCategoryForm({
        name: '',
        slug: '',
        description: '',
        icon: '',
        is_active: true,
      });
      setSelectedCourse(null);
    }
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = async () => {
    try {
      const slug = categoryForm.slug || categoryForm.name.toLowerCase().replace(/\s+/g, '-');
      const payload = { ...categoryForm, slug };
      
      if (isEditing && selectedCourse) {
        await apiClient.put(`/courses/categories/${selectedCourse.id}`, payload);
        showSuccess('Category updated successfully!');
      } else {
        await apiClient.post('/courses/categories', payload);
        showSuccess('Category created successfully!');
      }
      setCategoryDialogOpen(false);
      fetchCategories();
    } catch (error) {
      console.error('Failed to save category:', error);
      showError(error.response?.data?.detail || 'Failed to save category');
    }
  };

  // Delete handlers
  const handleDelete = (item, type) => {
    setItemToDelete(item);
    setDeleteType(type);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      switch (deleteType) {
        case 'course':
          await apiClient.delete(`/courses/${itemToDelete.id}`);
          showSuccess('Course deleted successfully!');
          fetchCourses();
          break;
        case 'category':
          await apiClient.delete(`/courses/categories/${itemToDelete.id}`);
          showSuccess('Category deleted successfully!');
          fetchCategories();
          break;
        case 'module':
          await apiClient.delete(`/courses/modules/${itemToDelete.id}`);
          showSuccess('Module deleted successfully!');
          fetchCourseModules(selectedCourseForContent.id);
          break;
        case 'lesson':
          await apiClient.delete(`/courses/lessons/${itemToDelete.id}`);
          showSuccess('Lesson deleted successfully!');
          fetchCourseModules(selectedCourseForContent.id);
          break;
        default:
          break;
      }
    } catch (error) {
      showError(`Failed to delete ${deleteType}`);
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  // Toggle module/lesson publish status
  const handleToggleModulePublish = async (module) => {
    try {
      await apiClient.put(`/courses/modules/${module.id}`, {
        is_published: !module.is_published,
      });
      showSuccess(`Module ${!module.is_published ? 'published' : 'unpublished'}!`);
      fetchCourseModules(selectedCourseForContent.id);
    } catch (error) {
      showError('Failed to update module');
    }
  };

  const handleToggleLessonPublish = async (lesson) => {
    try {
      await apiClient.put(`/courses/lessons/${lesson.id}`, {
        is_published: !lesson.is_published,
      });
      showSuccess(`Lesson ${!lesson.is_published ? 'published' : 'unpublished'}!`);
      fetchCourseModules(selectedCourseForContent.id);
    } catch (error) {
      showError('Failed to update lesson');
    }
  };

  // Format duration
  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins >= 60) {
      const hrs = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return `${hrs}:${remainingMins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate course stats
  const getCourseStats = () => {
    const totalModules = modules.length;
    const totalLessons = modules.reduce((sum, m) => sum + (m.lessons?.length || 0), 0);
    const publishedLessons = modules.reduce((sum, m) => 
      sum + (m.lessons?.filter(l => l.is_published)?.length || 0), 0);
    const totalDuration = modules.reduce((sum, m) => 
      sum + (m.lessons?.reduce((s, l) => s + (l.duration_seconds || 0), 0) || 0), 0);
    
    return { totalModules, totalLessons, publishedLessons, totalDuration };
  };

  // Render Content View - Course Info Tab
  const renderContentCourseInfoTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          label="Course Title"
          value={contentCourseInfo.title || ''}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, title: e.target.value })}
          fullWidth
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          label="Short Description"
          value={contentCourseInfo.short_description || ''}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, short_description: e.target.value })}
          fullWidth
          multiline
          rows={2}
          helperText="A brief summary that appears in course cards"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          label="Full Description"
          value={contentCourseInfo.description || ''}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, description: e.target.value })}
          fullWidth
          multiline
          rows={5}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel>Category</InputLabel>
          <Select
            value={contentCourseInfo.category_id || ''}
            label="Category"
            onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, category_id: e.target.value })}
          >
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel>Level</InputLabel>
          <Select
            value={contentCourseInfo.level || 'beginner'}
            label="Level"
            onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, level: e.target.value })}
          >
            <MenuItem value="beginner">Beginner</MenuItem>
            <MenuItem value="intermediate">Intermediate</MenuItem>
            <MenuItem value="advanced">Advanced</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          label="Price (₹)"
          type="number"
          value={contentCourseInfo.price || 0}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, price: parseInt(e.target.value) || 0 })}
          fullWidth
          InputProps={{
            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
          }}
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          label="Discounted Price (₹)"
          type="number"
          value={contentCourseInfo.discounted_price || ''}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, discounted_price: parseInt(e.target.value) || null })}
          fullWidth
          InputProps={{
            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
          }}
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          label="Language"
          value={contentCourseInfo.language || 'English'}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, language: e.target.value })}
          fullWidth
        />
      </Grid>
      <Grid item xs={12}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
          Course Thumbnail
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <TextField
              label="Thumbnail URL"
              value={contentCourseInfo.thumbnail_url || ''}
              onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, thumbnail_url: e.target.value })}
              fullWidth
              placeholder="https://example.com/image.jpg"
              size="small"
            />
          </Box>
          <Button
            variant="outlined"
            component="label"
            disabled={thumbnailUploading}
            startIcon={thumbnailUploading ? <CircularProgress size={16} /> : <UploadIcon />}
            size="small"
          >
            Upload
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={(e) => handleThumbnailUpload(e, 'contentCourseInfo')}
            />
          </Button>
          <Button
            variant="outlined"
            onClick={() => openMediaLibrary('contentCourseInfo')}
            size="small"
          >
            Library
          </Button>
        </Box>
        {contentCourseInfo.thumbnail_url && (
          <Box sx={{ mt: 2, position: 'relative', display: 'inline-block' }}>
            <img
              src={contentCourseInfo.thumbnail_url}
              alt="Thumbnail preview"
              style={{ maxWidth: 200, maxHeight: 120, borderRadius: 8, objectFit: 'cover' }}
            />
            <IconButton
              size="small"
              sx={{
                position: 'absolute',
                top: -8,
                right: -8,
                bgcolor: 'background.paper',
                boxShadow: 1,
              }}
              onClick={() => setContentCourseInfo({ ...contentCourseInfo, thumbnail_url: '' })}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Preview Video URL"
          value={contentCourseInfo.preview_video_url || ''}
          onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, preview_video_url: e.target.value })}
          fullWidth
          placeholder="https://youtube.com/watch?v=..."
        />
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          Course Settings
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <FormControlLabel
            control={
              <Switch
                checked={contentCourseInfo.is_free || false}
                onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, is_free: e.target.checked })}
              />
            }
            label="Free Course"
          />
          <FormControlLabel
            control={
              <Switch
                checked={contentCourseInfo.is_published || false}
                onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, is_published: e.target.checked })}
              />
            }
            label="Published"
          />
          <FormControlLabel
            control={
              <Switch
                checked={contentCourseInfo.is_featured || false}
                onChange={(e) => setContentCourseInfo({ ...contentCourseInfo, is_featured: e.target.checked })}
              />
            }
            label="Featured"
          />
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            onClick={handleSaveContentCourseInfo}
            startIcon={<SaveIcon />}
          >
            Save Course Info
          </Button>
        </Box>
      </Grid>
    </Grid>
  );

  // Render Content View - Curriculum Tab (Sections & Lessons)
  const renderContentCurriculumTab = () => {
    const stats = getCourseStats();
    
    return (
      <Box>
        {/* Stats Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} color="primary">
                  {stats.totalModules}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sections
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} color="primary">
                  {stats.totalLessons}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Lessons
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} color="success.main">
                  {stats.publishedLessons}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Published
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} color="info.main">
                  {formatDuration(stats.totalDuration)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Duration
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Add Section Button */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModuleDialog()}
          >
            Add Section
          </Button>
        </Box>

        {/* Modules/Sections List */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : modules.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50' }}>
            <FolderIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Sections Yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Create sections to organize your course content
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenModuleDialog()}
            >
              Add First Section
            </Button>
          </Paper>
        ) : (
          <Box>
            {modules.map((module, moduleIndex) => (
              <Card key={module.id} sx={{ mb: 2 }}>
                {/* Module Header */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    p: 2,
                    bgcolor: 'grey.50',
                    borderBottom: expandedModules[module.id] ? 1 : 0,
                    borderColor: 'divider',
                    cursor: 'pointer',
                  }}
                  onClick={() => toggleModuleExpand(module.id)}
                >
                  <IconButton size="small" sx={{ mr: 1 }}>
                    <DragIcon />
                  </IconButton>
                  <IconButton size="small" sx={{ mr: 1 }}>
                    {expandedModules[module.id] ? <FolderOpenIcon color="primary" /> : <FolderIcon />}
                  </IconButton>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Section {moduleIndex + 1}: {module.title}
                      </Typography>
                      <Chip
                        label={module.is_published ? 'Published' : 'Draft'}
                        size="small"
                        color={module.is_published ? 'success' : 'default'}
                        icon={module.is_published ? <PublishedIcon /> : <DraftIcon />}
                      />
                      {module.is_free_preview && (
                        <Chip label="Free Preview" size="small" color="info" />
                      )}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {module.lessons?.length || 0} lessons
                      {module.description && ` • ${module.description.substring(0, 50)}${module.description.length > 50 ? '...' : ''}`}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="Add Lesson">
                      <IconButton 
                        size="small" 
                        color="primary"
                        onClick={(e) => { e.stopPropagation(); handleOpenLessonDialog(module); }}
                      >
                        <AddIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Section">
                      <IconButton 
                        size="small"
                        onClick={(e) => { e.stopPropagation(); handleOpenModuleDialog(module); }}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={module.is_published ? 'Unpublish' : 'Publish'}>
                      <IconButton 
                        size="small"
                        onClick={(e) => { e.stopPropagation(); handleToggleModulePublish(module); }}
                      >
                        {module.is_published ? <ViewIcon color="success" /> : <HideIcon />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Section">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={(e) => { e.stopPropagation(); handleDelete(module, 'module'); }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                    <IconButton size="small">
                      {expandedModules[module.id] ? <CollapseIcon /> : <ExpandIcon />}
                    </IconButton>
                  </Box>
                </Box>

                {/* Lessons List */}
                <Collapse in={expandedModules[module.id]}>
                  <Box sx={{ p: 0 }}>
                    {(!module.lessons || module.lessons.length === 0) ? (
                      <Box sx={{ p: 3, textAlign: 'center' }}>
                        <Typography color="text.secondary" sx={{ mb: 2 }}>
                          No lessons in this section yet
                        </Typography>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={() => handleOpenLessonDialog(module)}
                        >
                          Add Lesson
                        </Button>
                      </Box>
                    ) : (
                      <List disablePadding>
                        {module.lessons.map((lesson, lessonIndex) => (
                          <ListItem
                            key={lesson.id}
                            sx={{
                              borderBottom: lessonIndex < module.lessons.length - 1 ? 1 : 0,
                              borderColor: 'divider',
                              '&:hover': { bgcolor: 'action.hover' },
                            }}
                          >
                            <ListItemIcon sx={{ minWidth: 36 }}>
                              <DragIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                            </ListItemIcon>
                            <ListItemIcon sx={{ minWidth: 36 }}>
                              {lesson.content_type === 'video' || lesson.content_type === 'video_embed' ? (
                                <VideoIcon color="primary" />
                              ) : lesson.content_type === 'text' ? (
                                <TextIcon color="info" />
                              ) : lesson.content_type === 'quiz' ? (
                                <QuizIcon color="warning" />
                              ) : lesson.content_type === 'assignment' ? (
                                <AssignmentIcon color="secondary" />
                              ) : lesson.content_type === 'scorm' || lesson.content_type === 'scorm_2004' ? (
                                <ScormIcon color="success" />
                              ) : (
                                <LessonIcon />
                              )}
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Typography variant="body2" fontWeight={500} component="span">
                                    {moduleIndex + 1}.{lessonIndex + 1} {lesson.title}
                                  </Typography>
                                  {lesson.is_free_preview && (
                                    <Chip label="Free" size="small" color="success" variant="outlined" />
                                  )}
                                  {!lesson.is_mandatory && (
                                    <Chip label="Optional" size="small" variant="outlined" />
                                  )}
                                </Box>
                              }
                              secondary={
                                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                                  <Chip 
                                    label={contentTypes.find(t => t.value === lesson.content_type)?.label || lesson.content_type} 
                                    size="small" 
                                    variant="outlined"
                                  />
                                  {lesson.duration_seconds > 0 && (
                                    <Typography variant="caption" color="text.secondary" component="span">
                                      {formatDuration(lesson.duration_seconds)}
                                    </Typography>
                                  )}
                                  <Chip
                                    label={lesson.is_published ? 'Published' : 'Draft'}
                                    size="small"
                                    color={lesson.is_published ? 'success' : 'default'}
                                  />
                                </Box>
                              }
                              secondaryTypographyProps={{ component: 'div' }}
                            />
                            <ListItemSecondaryAction>
                              <Tooltip title="Edit Lesson">
                                <IconButton 
                                  size="small"
                                  onClick={() => handleOpenLessonDialog(module, lesson)}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={lesson.is_published ? 'Unpublish' : 'Publish'}>
                                <IconButton 
                                  size="small"
                                  onClick={() => handleToggleLessonPublish(lesson)}
                                >
                                  {lesson.is_published ? (
                                    <ViewIcon fontSize="small" color="success" />
                                  ) : (
                                    <HideIcon fontSize="small" />
                                  )}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Lesson">
                                <IconButton 
                                  size="small" 
                                  color="error"
                                  onClick={() => handleDelete(lesson, 'lesson')}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                      </List>
                    )}
                    
                    {/* Add lesson and quiz buttons at bottom */}
                    {module.lessons && module.lessons.length > 0 && (
                      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenLessonDialog(module)}
                          >
                            Add Lesson
                          </Button>
                          <Button
                            size="small"
                            color="success"
                            startIcon={<QuizIcon />}
                            onClick={() => handleOpenQuizSelectionDialog(module.id)}
                            disabled={quizzes.length === 0}
                            title={quizzes.length === 0 ? 'Create a quiz in Quiz Management tab first' : 'Add a quiz as a lesson'}
                          >
                            Add Quiz
                          </Button>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Collapse>
              </Card>
            ))}
            
            {/* Add new section button */}
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => handleOpenModuleDialog()}
              sx={{ mt: 2 }}
              fullWidth
            >
              Add New Section
            </Button>
          </Box>
        )}
      </Box>
    );
  };

  // Render Content View - Quiz Settings Tab
  const renderContentQuizSettingsTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>Quiz Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure default quiz behavior for this course
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Attempt Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentQuizSettings.allow_quiz_retakes}
                      onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, allow_quiz_retakes: e.target.checked })}
                    />
                  }
                  label="Allow Quiz Retakes"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Maximum Attempts"
                  type="number"
                  value={contentQuizSettings.max_quiz_attempts}
                  onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, max_quiz_attempts: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  disabled={!contentQuizSettings.allow_quiz_retakes}
                  helperText="0 = Unlimited attempts"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Time Limit (minutes)"
                  type="number"
                  value={contentQuizSettings.quiz_time_limit}
                  onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, quiz_time_limit: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  helperText="0 = No time limit"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Passing Percentage"
                  type="number"
                  value={contentQuizSettings.passing_percentage}
                  onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, passing_percentage: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Display Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentQuizSettings.show_quiz_answers}
                      onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, show_quiz_answers: e.target.checked })}
                    />
                  }
                  label="Show Correct Answers After Submission"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentQuizSettings.randomize_questions}
                      onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, randomize_questions: e.target.checked })}
                    />
                  }
                  label="Randomize Question Order"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentQuizSettings.randomize_answers}
                      onChange={(e) => setContentQuizSettings({ ...contentQuizSettings, randomize_answers: e.target.checked })}
                    />
                  }
                  label="Randomize Answer Options"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={() => showSuccess('Quiz settings saved!')}
            >
              Save Quiz Settings
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );

  // Render Content View - SCORM Settings Tab
  const renderContentScormSettingsTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>SCORM Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure SCORM content behavior and tracking for this course
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              General SCORM Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentScormSettings.allow_scorm_content}
                      onChange={(e) => setContentScormSettings({ ...contentScormSettings, allow_scorm_content: e.target.checked })}
                    />
                  }
                  label="Enable SCORM Content"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Default SCORM Version</InputLabel>
                  <Select
                    value={contentScormSettings.default_scorm_version}
                    label="Default SCORM Version"
                    onChange={(e) => setContentScormSettings({ ...contentScormSettings, default_scorm_version: e.target.value })}
                  >
                    <MenuItem value="1.2">SCORM 1.2</MenuItem>
                    <MenuItem value="2004_3rd">SCORM 2004 (3rd Edition)</MenuItem>
                    <MenuItem value="2004_4th">SCORM 2004 (4th Edition)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Progress Tracking
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentScormSettings.track_scorm_progress}
                      onChange={(e) => setContentScormSettings({ ...contentScormSettings, track_scorm_progress: e.target.checked })}
                    />
                  }
                  label="Track SCORM Progress"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentScormSettings.store_scorm_interactions}
                      onChange={(e) => setContentScormSettings({ ...contentScormSettings, store_scorm_interactions: e.target.checked })}
                    />
                  }
                  label="Store SCORM Interactions"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Completion Threshold"
                  type="number"
                  value={contentScormSettings.scorm_completion_threshold}
                  onChange={(e) => setContentScormSettings({ ...contentScormSettings, scorm_completion_threshold: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                  helperText="Minimum progress to mark as complete"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Passing Score"
                  type="number"
                  value={contentScormSettings.scorm_passing_score}
                  onChange={(e) => setContentScormSettings({ ...contentScormSettings, scorm_passing_score: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                  helperText="Minimum score to pass SCORM content"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Session Management
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={contentScormSettings.allow_scorm_resume}
                      onChange={(e) => setContentScormSettings({ ...contentScormSettings, allow_scorm_resume: e.target.checked })}
                    />
                  }
                  label="Allow Resume (Save learner progress and allow resuming from where they left off)"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Alert severity="info">
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>SCORM Package Upload</Typography>
            <Typography variant="body2">
              SCORM packages can be uploaded when creating individual lessons. Go to the Curriculum tab, add a lesson, and select "SCORM 1.2 Package" or "SCORM 2004 Package" as the content type.
            </Typography>
          </Alert>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={() => showSuccess('SCORM settings saved!')}
            >
              Save SCORM Settings
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );

  // Render Content View - Quiz Management Tab (reuse the same function as create flow)
  const renderContentQuizManagementTab = () => renderQuizManagementTab();

  // Render course content management view with tabs
  const renderCourseContentView = () => {
    return (
      <Box>
        {/* Header with back button */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={handleBackToList} sx={{ mr: 2 }}>
            <BackIcon />
          </IconButton>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" fontWeight={700}>
              {selectedCourseForContent?.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage course content, curriculum, and settings
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip
              label={selectedCourseForContent?.is_published ? 'Published' : 'Draft'}
              color={selectedCourseForContent?.is_published ? 'success' : 'default'}
              icon={selectedCourseForContent?.is_published ? <PublishedIcon /> : <DraftIcon />}
            />
            <Button
              variant="outlined"
              startIcon={<PreviewIcon />}
              onClick={() => window.open(`/courses/${selectedCourseForContent?.slug}`, '_blank')}
            >
              Preview
            </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={contentViewTab}
            onChange={(e, v) => setContentViewTab(v)}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab icon={<CourseIcon />} iconPosition="start" label="Course Info" />
            <Tab icon={<ModuleIcon />} iconPosition="start" label="Curriculum" />
            <Tab icon={<QuizIcon />} iconPosition="start" label="Quiz Management" />
            <Tab icon={<ScormIcon />} iconPosition="start" label="SCORM Settings" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <Paper sx={{ p: 4 }}>
          {contentViewTab === 0 && renderContentCourseInfoTab()}
          {contentViewTab === 1 && renderContentCurriculumTab()}
          {contentViewTab === 2 && renderContentQuizManagementTab()}
          {contentViewTab === 3 && renderContentScormSettingsTab()}
        </Paper>
      </Box>
    );
  };

  // Render courses tab
  const renderCoursesTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">All Courses ({courses.length})</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<RefreshIcon />}
            onClick={fetchCourses}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenCourseDialog()}
          >
            Add Course
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <CourseIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Courses Yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Create your first course to get started
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenCourseDialog()}
            >
              Create Course
            </Button>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Course</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Stats</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {course.thumbnail_url ? (
                        <CardMedia
                          component="img"
                          sx={{ width: 80, height: 45, borderRadius: 1 }}
                          image={course.thumbnail_url}
                          alt={course.title}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: 80,
                            height: 45,
                            borderRadius: 1,
                            bgcolor: 'grey.200',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <CourseIcon color="disabled" />
                        </Box>
                      )}
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {course.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {course.slug}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={categories.find(c => c.id === course.category_id)?.name || 'Uncategorized'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {course.is_free ? (
                      <Chip label="Free" size="small" color="success" />
                    ) : (
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          ₹{course.price}
                        </Typography>
                        {course.discounted_price && (
                          <Typography variant="caption" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                            ₹{course.discounted_price}
                          </Typography>
                        )}
                      </Box>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={course.level}
                      size="small"
                      color={
                        course.level === 'beginner' ? 'success' :
                        course.level === 'intermediate' ? 'warning' : 'error'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexDirection: 'column' }}>
                      <Chip
                        label={course.is_published ? 'Published' : 'Draft'}
                        size="small"
                        color={course.is_published ? 'success' : 'default'}
                      />
                      {course.is_featured && (
                        <Chip label="Featured" size="small" color="primary" icon={<StarIcon />} />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Tooltip title="Enrollments">
                        <Chip
                          icon={<PeopleIcon />}
                          label={course.enrollment_count || 0}
                          size="small"
                          variant="outlined"
                        />
                      </Tooltip>
                      <Tooltip title="Rating">
                        <Chip
                          icon={<StarIcon />}
                          label={course.average_rating?.toFixed(1) || 'N/A'}
                          size="small"
                          variant="outlined"
                        />
                      </Tooltip>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <CourseActionsMenu
                      course={course}
                      onManageContent={() => handleManageContent(course)}
                      onTogglePublish={() => handleTogglePublish(course)}
                      onToggleFeatured={() => handleToggleFeatured(course)}
                      onDelete={() => handleDelete(course, 'course')}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );

  // Render categories tab
  const renderCategoriesTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Categories ({categories.length})</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenCategoryDialog()}
        >
          Add Category
        </Button>
      </Box>

      {categories.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <CategoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Categories Yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Create categories to organize your courses
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenCategoryDialog()}
            >
              Create Category
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Paper variant="outlined">
          <List disablePadding>
            {categories.map((category, index) => (
              <Box key={category.id}>
                {index > 0 && <Divider />}
                <ListItem
                  secondaryAction={
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton size="small" onClick={() => handleOpenCategoryDialog(category)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(category, 'category')}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  }
                >
                  <ListItemIcon>
                    <CategoryIcon color={category.is_active ? 'primary' : 'disabled'} />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1" fontWeight="medium">
                          {category.name}
                        </Typography>
                        <Chip
                          label={category.is_active ? 'Active' : 'Inactive'}
                          size="small"
                          color={category.is_active ? 'success' : 'default'}
                        />
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 0.5 }}>
                        <Typography variant="body2" color="text.secondary">
                          {category.description || 'No description'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {courses.filter(c => c.category_id === category.id).length} courses
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );

  // Toggle module expansion in course form
  const toggleFormModuleExpand = (moduleId) => {
    setExpandedFormModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  // Add module inline in course form
  const handleAddFormModule = () => {
    const newModule = {
      id: `temp-${Date.now()}`,
      title: '',
      description: '',
      sort_order: courseFormModules.length,
      is_published: false,
      is_free_preview: false,
      lessons: [],
      isNew: true,
    };
    setCourseFormModules([...courseFormModules, newModule]);
    setExpandedFormModules(prev => ({ ...prev, [newModule.id]: true }));
  };

  // Update module in course form
  const handleUpdateFormModule = (moduleId, field, value) => {
    setCourseFormModules(prev => prev.map(m => 
      m.id === moduleId ? { ...m, [field]: value } : m
    ));
  };

  // Delete module from course form
  const handleDeleteFormModule = (moduleId) => {
    setCourseFormModules(prev => prev.filter(m => m.id !== moduleId));
  };

  // Add lesson to module in course form
  const handleAddFormLesson = (moduleId) => {
    const newLesson = {
      id: `temp-lesson-${Date.now()}`,
      title: '',
      description: '',
      content_type: 'video',
      sort_order: 0,
      duration_seconds: 0,
      is_published: false,
      is_free_preview: false,
      video_url: '',
      isNew: true,
    };
    setCourseFormModules(prev => prev.map(m => {
      if (m.id === moduleId) {
        return {
          ...m,
          lessons: [...(m.lessons || []), newLesson],
        };
      }
      return m;
    }));
  };

  // Handle opening quiz selection dialog for adding quiz as lesson
  const handleOpenQuizSelectionDialog = (moduleId) => {
    if (quizzes.length === 0) {
      showError('No quizzes available. Create one in the Quiz Management tab first.');
      return;
    }
    setSelectedModuleForQuiz(moduleId);
    setQuizSelectionDialogOpen(true);
  };

  // Handle adding selected quiz to lesson
  const handleAddSelectedQuizLesson = async (quizIndex) => {
    if (!selectedModuleForQuiz) return;
    
    const quiz = quizzes[quizIndex];
    
    if (!quiz.id) {
      showError('Quiz must be saved to the database first. Please go to Quiz Management and ensure the quiz is saved.');
      return;
    }
    
    try {
      // Create lesson data for the quiz
      const lessonData = {
        title: quiz.title,
        description: quiz.description || '',
        content_type: 'quiz',
        quiz_id: quiz.id,
        sort_order: 0,
        is_published: false,
        is_free_preview: false,
        is_mandatory: true,
        requires_quiz_pass: true,
        passing_score: quiz.passing_score || 70,
      };
      
      console.log('Adding quiz lesson to module:', selectedModuleForQuiz);
      console.log('Lesson data:', lessonData);
      
      // Call API to add lesson to module
      await apiClient.post(`/courses/modules/${selectedModuleForQuiz}/lessons`, lessonData);
      
      showSuccess(`Quiz "${quiz.title}" added to section successfully!`);
      
      // Reload modules from the server
      if (selectedCourseForContent?.id) {
        const response = await apiClient.get(`/courses/id/${selectedCourseForContent.id}?include_modules=true`);
        const modulesData = response.data?.modules || response.modules || [];
        console.log('Reloaded modules:', modulesData);
        setCourseFormModules(modulesData);
        setModules(modulesData);  // Also update modules state
      } else if (selectedCourse?.id) {
        const response = await apiClient.get(`/courses/id/${selectedCourse.id}?include_modules=true`);
        const modulesData = response.data?.modules || response.modules || [];
        console.log('Reloaded modules:', modulesData);
        setCourseFormModules(modulesData);
        setModules(modulesData);  // Also update modules state
      }
      
      setQuizSelectionDialogOpen(false);
      setSelectedModuleForQuiz(null);
    } catch (error) {
      console.error('Failed to add quiz lesson:', error);
      showError(error.response?.data?.detail || 'Failed to add quiz to section');
    }
  };

  // Update lesson in course form
  const handleUpdateFormLesson = (moduleId, lessonId, field, value) => {
    setCourseFormModules(prev => prev.map(m => {
      if (m.id === moduleId) {
        const lessons = (m.lessons || []).map(l => 
          l.id === lessonId ? { ...l, [field]: value } : l
        );
        return { ...m, lessons };
      }
      return m;
    }));
  };

  // Delete lesson from course form
  const handleDeleteFormLesson = (moduleId, lessonId) => {
    setCourseFormModules(prev => prev.map(m => {
      if (m.id === moduleId) {
        const lessons = (m.lessons || []).filter(l => l.id !== lessonId);
        return { ...m, lessons };
      }
      return m;
    }));
  };

  // Render Basic Info Tab
  const renderBasicInfoTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          label="Course Title"
          value={courseForm.title}
          onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
          fullWidth
          required
          size="medium"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          label="Short Description"
          value={courseForm.short_description}
          onChange={(e) => setCourseForm({ ...courseForm, short_description: e.target.value })}
          fullWidth
          multiline
          rows={2}
          helperText="A brief summary that appears in course cards"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          label="Full Description"
          value={courseForm.description}
          onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
          fullWidth
          multiline
          rows={6}
          helperText="Detailed description of the course content"
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel>Category</InputLabel>
          <Select
            value={courseForm.category_id}
            label="Category"
            onChange={(e) => setCourseForm({ ...courseForm, category_id: e.target.value })}
          >
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel>Level</InputLabel>
          <Select
            value={courseForm.level}
            label="Level"
            onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
          >
            <MenuItem value="beginner">Beginner</MenuItem>
            <MenuItem value="intermediate">Intermediate</MenuItem>
            <MenuItem value="advanced">Advanced</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          label="Price (₹)"
          type="number"
          value={courseForm.price}
          onChange={(e) => setCourseForm({ ...courseForm, price: parseInt(e.target.value) || 0 })}
          fullWidth
          InputProps={{
            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
          }}
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          label="Discounted Price (₹)"
          type="number"
          value={courseForm.discounted_price || ''}
          onChange={(e) => setCourseForm({ ...courseForm, discounted_price: parseInt(e.target.value) || null })}
          fullWidth
          InputProps={{
            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
          }}
          helperText="Leave empty if no discount"
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          label="Language"
          value={courseForm.language}
          onChange={(e) => setCourseForm({ ...courseForm, language: e.target.value })}
          fullWidth
        />
      </Grid>
      <Grid item xs={12}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
          Course Thumbnail
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <TextField
              label="Thumbnail URL"
              value={courseForm.thumbnail_url}
              onChange={(e) => setCourseForm({ ...courseForm, thumbnail_url: e.target.value })}
              fullWidth
              placeholder="https://example.com/image.jpg"
              size="small"
              helperText="Course cover image URL"
            />
          </Box>
          <Button
            variant="outlined"
            component="label"
            disabled={thumbnailUploading}
            startIcon={thumbnailUploading ? <CircularProgress size={16} /> : <UploadIcon />}
            size="small"
          >
            Upload
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={(e) => handleThumbnailUpload(e, 'courseForm')}
            />
          </Button>
          <Button
            variant="outlined"
            onClick={() => openMediaLibrary('courseForm')}
            size="small"
          >
            Library
          </Button>
        </Box>
        {courseForm.thumbnail_url && (
          <Box sx={{ mt: 2, position: 'relative', display: 'inline-block' }}>
            <img
              src={courseForm.thumbnail_url}
              alt="Thumbnail preview"
              style={{ maxWidth: 200, maxHeight: 120, borderRadius: 8, objectFit: 'cover' }}
            />
            <IconButton
              size="small"
              sx={{
                position: 'absolute',
                top: -8,
                right: -8,
                bgcolor: 'background.paper',
                boxShadow: 1,
              }}
              onClick={() => setCourseForm({ ...courseForm, thumbnail_url: '' })}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Preview Video URL"
          value={courseForm.preview_video_url}
          onChange={(e) => setCourseForm({ ...courseForm, preview_video_url: e.target.value })}
          fullWidth
          placeholder="https://youtube.com/watch?v=..."
          helperText="Free preview video for the course"
        />
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          Course Settings
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <FormControlLabel
            control={
              <Switch
                checked={courseForm.is_free}
                onChange={(e) => setCourseForm({ ...courseForm, is_free: e.target.checked })}
              />
            }
            label="Free Course"
          />
          <FormControlLabel
            control={
              <Switch
                checked={courseForm.is_published}
                onChange={(e) => setCourseForm({ ...courseForm, is_published: e.target.checked })}
              />
            }
            label="Published"
          />
          <FormControlLabel
            control={
              <Switch
                checked={courseForm.is_featured}
                onChange={(e) => setCourseForm({ ...courseForm, is_featured: e.target.checked })}
              />
            }
            label="Featured"
          />
        </Box>
      </Grid>
    </Grid>
  );

  // Render Sections & Lessons Tab
  const renderSectionsLessonsTab = () => (
    <Box>
      {!isEditing && !selectedCourse ? (
        <Alert severity="info" sx={{ mb: 3 }}>
          Please save the course first before adding sections and lessons.
        </Alert>
      ) : (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Course Sections & Lessons</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddFormModule}
            >
              Add Section
            </Button>
          </Box>

          {courseFormModules.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50' }}>
              <ModuleIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No sections yet
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                Add sections to organize your course content
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddFormModule}
              >
                Add First Section
              </Button>
            </Paper>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {courseFormModules.map((module, moduleIndex) => (
                <Paper key={module.id} sx={{ overflow: 'hidden' }}>
                  {/* Module Header */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      p: 2,
                      bgcolor: 'grey.50',
                      cursor: 'pointer',
                    }}
                    onClick={() => toggleFormModuleExpand(module.id)}
                  >
                    <DragIcon sx={{ color: 'grey.400', mr: 1 }} />
                    <IconButton size="small" sx={{ mr: 1 }}>
                      {expandedFormModules[module.id] ? <CollapseIcon /> : <ExpandIcon />}
                    </IconButton>
                    <FolderIcon sx={{ color: 'primary.main', mr: 2 }} />
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        value={module.title}
                        onChange={(e) => handleUpdateFormModule(module.id, 'title', e.target.value)}
                        placeholder="Section Title"
                        variant="standard"
                        fullWidth
                        onClick={(e) => e.stopPropagation()}
                        InputProps={{ disableUnderline: !module.title }}
                        sx={{ 
                          '& input': { fontWeight: 600, fontSize: '1rem' },
                        }}
                      />
                    </Box>
                    <Chip
                      label={`${(module.lessons || []).length} lessons`}
                      size="small"
                      sx={{ mx: 2 }}
                    />
                    <Tooltip title="Delete Section">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={(e) => { e.stopPropagation(); handleDeleteFormModule(module.id); }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  {/* Module Content */}
                  <Collapse in={expandedFormModules[module.id]}>
                    <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                      <TextField
                        label="Section Description"
                        value={module.description || ''}
                        onChange={(e) => handleUpdateFormModule(module.id, 'description', e.target.value)}
                        fullWidth
                        multiline
                        rows={2}
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      
                      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={module.is_published || false}
                              onChange={(e) => handleUpdateFormModule(module.id, 'is_published', e.target.checked)}
                              size="small"
                            />
                          }
                          label="Published"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={module.is_free_preview || false}
                              onChange={(e) => handleUpdateFormModule(module.id, 'is_free_preview', e.target.checked)}
                              size="small"
                            />
                          }
                          label="Free Preview"
                        />
                      </Box>

                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                        Lessons
                      </Typography>

                      {/* Lessons List */}
                      {quizzes.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            No lessons in this section
                          </Typography>
                        </Box>
                      ) : (
                        <List dense sx={{ mb: 2 }}>
                          {(module.lessons || []).map((lesson, lessonIndex) => (
                            <ListItem
                              key={lesson.id}
                              sx={{
                                bgcolor: 'background.paper',
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1,
                                mb: 1,
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 36 }}>
                                {lesson.content_type === 'video' ? <VideoIcon color="primary" /> :
                                 lesson.content_type === 'text' ? <TextIcon color="info" /> :
                                 lesson.content_type === 'quiz' ? <QuizIcon color="warning" /> :
                                 lesson.content_type === 'scorm' ? <ScormIcon color="success" /> :
                                 <LessonIcon />}
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <TextField
                                    value={lesson.title}
                                    onChange={(e) => handleUpdateFormLesson(module.id, lesson.id, 'title', e.target.value)}
                                    placeholder="Lesson Title"
                                    variant="standard"
                                    size="small"
                                    fullWidth
                                  />
                                }
                                secondary={
                                  <Box sx={{ display: 'flex', gap: 1, mt: 1, alignItems: 'center' }}>
                                    <FormControl size="small" sx={{ minWidth: 150 }}>
                                      <Select
                                        value={lesson.content_type}
                                        onChange={(e) => handleUpdateFormLesson(module.id, lesson.id, 'content_type', e.target.value)}
                                        variant="standard"
                                      >
                                        {contentTypes.map(ct => (
                                          <MenuItem key={ct.value} value={ct.value}>{ct.label}</MenuItem>
                                        ))}
                                      </Select>
                                    </FormControl>
                                    {lesson.content_type === 'quiz' && quizzes.length > 0 && (
                                      <FormControl size="small" sx={{ minWidth: 150 }}>
                                        <Select
                                          value={lesson.quiz_id || ''}
                                          onChange={(e) => handleUpdateFormLesson(module.id, lesson.id, 'quiz_id', e.target.value)}
                                          variant="standard"
                                          displayEmpty
                                        >
                                          <MenuItem value="">Select a quiz...</MenuItem>
                                          {quizzes.map((quiz, idx) => (
                                            <MenuItem key={idx} value={idx}>{quiz.title}</MenuItem>
                                          ))}
                                        </Select>
                                      </FormControl>
                                    )}
                                    {lesson.content_type === 'quiz' && quizzes.length === 0 && (
                                      <Typography variant="caption" color="error">
                                        No quizzes available. Create one in the Quiz Management tab.
                                      </Typography>
                                    )}
                                  </Box>
                                }
                              />
                              <ListItemSecondaryAction>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDeleteFormLesson(module.id, lesson.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </ListItemSecondaryAction>
                            </ListItem>
                          ))}
                        </List>
                      )}

                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={() => handleAddFormLesson(module.id)}
                        >
                          Add Lesson
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          color="success"
                          startIcon={<QuizIcon />}
                          onClick={() => handleOpenQuizSelectionDialog(module.id)}
                          disabled={quizzes.length === 0}
                          title={quizzes.length === 0 ? 'Create a quiz in Quiz Management tab first' : 'Add a quiz as a lesson'}
                        >
                          Add Quiz
                        </Button>
                      </Box>
                    </Box>
                  </Collapse>
                </Paper>
              ))}
            </Box>
          )}
        </>
      )}
    </Box>
  );

  // Render Quiz Settings Tab
  const renderQuizSettingsTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>Quiz Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure default quiz behavior for this course
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Attempt Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={quizSettings.allow_quiz_retakes}
                      onChange={(e) => setQuizSettings({ ...quizSettings, allow_quiz_retakes: e.target.checked })}
                    />
                  }
                  label="Allow Quiz Retakes"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Maximum Attempts"
                  type="number"
                  value={quizSettings.max_quiz_attempts}
                  onChange={(e) => setQuizSettings({ ...quizSettings, max_quiz_attempts: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  disabled={!quizSettings.allow_quiz_retakes}
                  helperText="0 = Unlimited attempts"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Time Limit (minutes)"
                  type="number"
                  value={quizSettings.quiz_time_limit}
                  onChange={(e) => setQuizSettings({ ...quizSettings, quiz_time_limit: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  helperText="0 = No time limit"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Passing Percentage"
                  type="number"
                  value={quizSettings.passing_percentage}
                  onChange={(e) => setQuizSettings({ ...quizSettings, passing_percentage: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Display Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={quizSettings.show_quiz_answers}
                      onChange={(e) => setQuizSettings({ ...quizSettings, show_quiz_answers: e.target.checked })}
                    />
                  }
                  label="Show Correct Answers After Submission"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={quizSettings.randomize_questions}
                      onChange={(e) => setQuizSettings({ ...quizSettings, randomize_questions: e.target.checked })}
                    />
                  }
                  label="Randomize Question Order"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={quizSettings.randomize_answers}
                      onChange={(e) => setQuizSettings({ ...quizSettings, randomize_answers: e.target.checked })}
                    />
                  }
                  label="Randomize Answer Options"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  // Render SCORM Settings Tab
  const renderScormSettingsTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>SCORM Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure SCORM content behavior and tracking for this course
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              General SCORM Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={scormSettings.allow_scorm_content}
                      onChange={(e) => setScormSettings({ ...scormSettings, allow_scorm_content: e.target.checked })}
                    />
                  }
                  label="Enable SCORM Content"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Default SCORM Version</InputLabel>
                  <Select
                    value={scormSettings.default_scorm_version}
                    label="Default SCORM Version"
                    onChange={(e) => setScormSettings({ ...scormSettings, default_scorm_version: e.target.value })}
                  >
                    <MenuItem value="1.2">SCORM 1.2</MenuItem>
                    <MenuItem value="2004_3rd">SCORM 2004 (3rd Edition)</MenuItem>
                    <MenuItem value="2004_4th">SCORM 2004 (4th Edition)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Progress Tracking
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={scormSettings.track_scorm_progress}
                      onChange={(e) => setScormSettings({ ...scormSettings, track_scorm_progress: e.target.checked })}
                    />
                  }
                  label="Track SCORM Progress"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={scormSettings.store_scorm_interactions}
                      onChange={(e) => setScormSettings({ ...scormSettings, store_scorm_interactions: e.target.checked })}
                    />
                  }
                  label="Store SCORM Interactions"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Completion Threshold"
                  type="number"
                  value={scormSettings.scorm_completion_threshold}
                  onChange={(e) => setScormSettings({ ...scormSettings, scorm_completion_threshold: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                  helperText="Minimum progress to mark as complete"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Passing Score"
                  type="number"
                  value={scormSettings.scorm_passing_score}
                  onChange={(e) => setScormSettings({ ...scormSettings, scorm_passing_score: parseInt(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                  helperText="Minimum score to pass SCORM content"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Session Management
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={scormSettings.allow_scorm_resume}
                      onChange={(e) => setScormSettings({ ...scormSettings, allow_scorm_resume: e.target.checked })}
                    />
                  }
                  label="Allow Resume (Save learner progress and allow resuming from where they left off)"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Alert severity="info">
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>SCORM Package Upload</Typography>
            <Typography variant="body2">
              SCORM packages can be uploaded when creating individual lessons. Select "SCORM 1.2 Package" or "SCORM 2004 Package" as the content type in the Sections & Lessons tab.
            </Typography>
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );

  // Render Course Form View with Tabs
  const renderCourseFormView = () => (
    <Box>
      {/* Header with back button */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => { setViewMode('list'); setCourseFormTab(0); }} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {isEditing ? 'Edit Course' : 'Create New Course'}
        </Typography>
        {isEditing && selectedCourse && (
          <Chip
            label={selectedCourse.is_published ? 'Published' : 'Draft'}
            color={selectedCourse.is_published ? 'success' : 'default'}
            size="small"
            sx={{ ml: 2 }}
          />
        )}
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={courseFormTab}
          onChange={(e, v) => setCourseFormTab(v)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<CourseIcon />} iconPosition="start" label="Course Info" />
          <Tab icon={<ModuleIcon />} iconPosition="start" label="Curriculum" />
          <Tab icon={<QuizIcon />} iconPosition="start" label={`Quiz Management${quizzes.length > 0 ? ` (${quizzes.length})` : ''}`} />
          <Tab icon={<ScormIcon />} iconPosition="start" label="SCORM Settings" />
        </Tabs>
      </Paper>

      {/* Info Alert */}
      {courseFormTab === 2 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <strong>Quiz Flow:</strong> Create Quiz → Add Questions → Save Quiz (saves immediately to database)
        </Alert>
      )}

      {/* Tab Content */}
      <Paper sx={{ p: 4 }}>
        {courseFormTab === 0 && renderBasicInfoTab()}
        {courseFormTab === 1 && renderSectionsLessonsTab()}
        {courseFormTab === 2 && renderQuizManagementTab()}
        {courseFormTab === 3 && renderScormSettingsTab()}
      </Paper>

      {/* Action Buttons - Always visible */}
      <Paper sx={{ p: 2, mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button
          variant="outlined"
          onClick={() => { setViewMode('list'); setCourseFormTab(0); }}
          size="large"
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSaveCourse}
          size="large"
          startIcon={<SaveIcon />}
        >
          {isEditing ? 'Save Changes' : 'Create Course'}
          {quizzes.length > 0 && <Chip label={`${quizzes.length} Quiz${quizzes.length !== 1 ? 'zes' : ''}`} size="small" color="primary" sx={{ ml: 1, color: 'white' }} />}
        </Button>
      </Paper>
    </Box>
  );

  // Render Quiz Management Tab - Create and manage quizzes with questions
  const renderQuizManagementTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" gutterBottom>Quiz Management</Typography>
          <Typography variant="body2" color="text.secondary">
            Create quizzes and add questions that can be assigned to lessons in the Curriculum tab
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setQuizFormData({
              title: '',
              description: '',
              passing_score: 70,
              time_limit: 0,
              is_published: false,
              allow_retakes: false,
              max_attempts: 0,
              show_answers: false,
              randomize_questions: false,
              randomize_answers: false,
            });
            setQuestions([]);
            setCurrentQuiz(null);
            setQuizDialogOpen(true);
          }}
        >
          Create New Quiz
        </Button>
      </Box>

      {/* Quizzes List */}
      {quizzes.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <QuizIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="body1" color="text.secondary">
            No quizzes created yet. Create one to get started!
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {quizzes.map((quiz, idx) => (
            <Grid item xs={12} key={idx}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6">{quiz.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {quiz.description}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Chip label={`${quiz.questions?.length || 0} Questions`} size="small" />
                        <Chip label={`${quiz.passing_score}% Pass Score`} size="small" />
                        {quiz.time_limit > 0 && <Chip label={`${quiz.time_limit} min Time Limit`} size="small" />}
                        {quiz.is_published && <Chip label="Published" color="primary" size="small" />}
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        startIcon={<EditIcon />}
                        onClick={() => {
                          setCurrentQuiz(idx);
                          setQuizFormData({
                            title: quiz.title,
                            description: quiz.description,
                            passing_score: quiz.passing_score,
                            time_limit: quiz.time_limit,
                            is_published: quiz.is_published,
                            allow_retakes: quiz.allow_retakes || false,
                            max_attempts: quiz.max_attempts || 0,
                            show_answers: quiz.show_answers || false,
                            randomize_questions: quiz.randomize_questions || false,
                            randomize_answers: quiz.randomize_answers || false,
                          });
                          setQuestions(quiz.questions || []);
                          setQuizDialogOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => {
                          setQuizzes(quizzes.filter((_, i) => i !== idx));
                          showSuccess('Quiz deleted');
                        }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Quiz Creation Dialog */}
      <Dialog open={quizDialogOpen} onClose={() => setQuizDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {currentQuiz !== null ? `Edit Quiz` : 'Create New Quiz'}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Quiz Details */}
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                Quiz Details
              </Typography>
              <TextField
                label="Quiz Title"
                fullWidth
                value={quizFormData.title}
                onChange={(e) => setQuizFormData({ ...quizFormData, title: e.target.value })}
                size="small"
                sx={{ mb: 2 }}
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={3}
                value={quizFormData.description}
                onChange={(e) => setQuizFormData({ ...quizFormData, description: e.target.value })}
                size="small"
                sx={{ mb: 2 }}
              />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Passing Score (%)"
                    type="number"
                    fullWidth
                    value={quizFormData.passing_score}
                    onChange={(e) => setQuizFormData({ ...quizFormData, passing_score: parseInt(e.target.value) || 0 })}
                    inputProps={{ min: 0, max: 100 }}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Time Limit (minutes, 0 = no limit)"
                    type="number"
                    fullWidth
                    value={quizFormData.time_limit}
                    onChange={(e) => setQuizFormData({ ...quizFormData, time_limit: parseInt(e.target.value) || 0 })}
                    inputProps={{ min: 0 }}
                    size="small"
                  />
                </Grid>
              </Grid>
              <FormControlLabel
                control={
                  <Switch
                    checked={quizFormData.is_published}
                    onChange={(e) => setQuizFormData({ ...quizFormData, is_published: e.target.checked })}
                  />
                }
                label="Publish Quiz"
                sx={{ mt: 1, mb: 2 }}
              />
            </Box>

            <Divider />

            {/* Quiz Attempt Settings */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                Attempt Settings
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={quizFormData.allow_retakes}
                      onChange={(e) => setQuizFormData({ ...quizFormData, allow_retakes: e.target.checked })}
                    />
                  }
                  label="Allow Quiz Retakes"
                />
                <TextField
                  label="Maximum Attempts"
                  type="number"
                  fullWidth
                  value={quizFormData.max_attempts}
                  onChange={(e) => setQuizFormData({ ...quizFormData, max_attempts: parseInt(e.target.value) || 0 })}
                  size="small"
                  disabled={!quizFormData.allow_retakes}
                  helperText="0 = Unlimited attempts"
                  inputProps={{ min: 0 }}
                />
              </Box>
            </Box>

            <Divider />

            {/* Quiz Display Settings */}
            <Box sx={{ mt: 3, mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                Display Settings
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={quizFormData.show_answers}
                        onChange={(e) => setQuizFormData({ ...quizFormData, show_answers: e.target.checked })}
                      />
                    }
                    label="Show Correct Answers"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={quizFormData.randomize_questions}
                        onChange={(e) => setQuizFormData({ ...quizFormData, randomize_questions: e.target.checked })}
                      />
                    }
                    label="Randomize Questions"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={quizFormData.randomize_answers}
                        onChange={(e) => setQuizFormData({ ...quizFormData, randomize_answers: e.target.checked })}
                      />
                    }
                    label="Randomize Answers"
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider />

            {/* Questions Section */}
            <Box sx={{ mt: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Questions ({questions.length})
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setCurrentQuestion(null);
                    setQuestionFormData({
                      question_text: '',
                      question_type: 'multiple_choice',
                      options: ['', '', '', ''],
                      correct_answer: 0,
                      points: 1,
                    });
                    setQuestionDialogOpen(true);
                  }}
                >
                  Add Question
                </Button>
              </Box>

              {questions.length === 0 ? (
                <Alert severity="info">No questions added yet. Add your first question!</Alert>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {questions.map((q, idx) => (
                    <Paper key={idx} sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Q{idx + 1}: {q.question_text}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Type: {q.question_type} | Points: {q.points}
                          </Typography>
                          {q.question_type === 'multiple_choice' && (
                            <Box sx={{ mt: 1 }}>
                              {q.options.map((opt, optIdx) => (
                                <Typography key={optIdx} variant="caption" sx={{ display: 'block' }}>
                                  {optIdx === q.correct_answer ? '✓' : '○'} {opt}
                                </Typography>
                              ))}
                            </Box>
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setCurrentQuestion(idx);
                              setQuestionFormData(q);
                              setQuestionDialogOpen(true);
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setQuestions(questions.filter((_, i) => i !== idx));
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setQuizDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!quizFormData.title) {
                showError('Quiz title is required');
                return;
              }
              if (questions.length === 0) {
                showError('Add at least one question to the quiz');
                return;
              }
              
              try {
                console.log('=== QUIZ SAVE START ===');
                const quizPayload = {
                  ...quizFormData,
                  questions,
                };
                
                // Get the course ID from selectedCourseForContent
                const courseId = selectedCourseForContent?.id;
                
                if (!courseId) {
                  showError('No course selected. Please select a course first.');
                  return;
                }
                
                console.log('Saving quiz to course ID:', courseId);
                console.log('Quiz payload:', JSON.stringify(quizPayload, null, 2));
                
                // Call the API to save the quiz immediately
                const response = await apiClient.post(`/courses/${courseId}/quizzes`, quizPayload);
                
                console.log('Quiz save response:', response.data);
                showSuccess('Quiz saved to database successfully!');
                
                // Reload quizzes from the server
                const courseResponse = await apiClient.get(`/courses/id/${courseId}?include_quizzes=true`);
                const quizzesData = courseResponse.data?.quizzes || courseResponse.quizzes || [];
                console.log('Reloaded quizzes:', quizzesData);
                setQuizzes(quizzesData);
                
                console.log('=== QUIZ SAVE SUCCESS ===');
                setQuizDialogOpen(false);
              } catch (error) {
                console.error('Failed to save quiz:', error);
                showError(error.response?.data?.detail || 'Failed to save quiz to database');
              }
            }}
          >
            Save Quiz
          </Button>
        </DialogActions>
      </Dialog>

      {/* Question Dialog */}
      <Dialog open={questionDialogOpen} onClose={() => setQuestionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{currentQuestion !== null ? 'Edit Question' : 'Add Question'}</DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Question"
              fullWidth
              multiline
              rows={3}
              value={questionFormData.question_text}
              onChange={(e) => setQuestionFormData({ ...questionFormData, question_text: e.target.value })}
              size="small"
            />
            <FormControl fullWidth size="small">
              <InputLabel>Question Type</InputLabel>
              <Select
                value={questionFormData.question_type}
                onChange={(e) => {
                  const newType = e.target.value;
                  setQuestionFormData({
                    ...questionFormData,
                    question_type: newType,
                    options: newType === 'multiple_choice' ? ['', '', '', ''] : [],
                  });
                }}
                label="Question Type"
              >
                <MenuItem value="multiple_choice">Multiple Choice</MenuItem>
                <MenuItem value="true_false">True/False</MenuItem>
                <MenuItem value="short_answer">Short Answer</MenuItem>
              </Select>
            </FormControl>

            {questionFormData.question_type === 'multiple_choice' && (
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  Options
                </Typography>
                {questionFormData.options.map((opt, idx) => (
                  <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                    <Radio
                      checked={questionFormData.correct_answer === idx}
                      onClick={() => setQuestionFormData({ ...questionFormData, correct_answer: idx })}
                    />
                    <TextField
                      label={`Option ${idx + 1}`}
                      fullWidth
                      size="small"
                      value={opt}
                      onChange={(e) => {
                        const newOptions = [...questionFormData.options];
                        newOptions[idx] = e.target.value;
                        setQuestionFormData({ ...questionFormData, options: newOptions });
                      }}
                    />
                  </Box>
                ))}
              </Box>
            )}

            {questionFormData.question_type === 'true_false' && (
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Radio
                      checked={questionFormData.correct_answer === 0}
                      onClick={() => setQuestionFormData({ ...questionFormData, correct_answer: 0 })}
                    />
                  }
                  label="True"
                />
                <FormControlLabel
                  control={
                    <Radio
                      checked={questionFormData.correct_answer === 1}
                      onClick={() => setQuestionFormData({ ...questionFormData, correct_answer: 1 })}
                    />
                  }
                  label="False"
                />
              </Box>
            )}

            <TextField
              label="Points for this question"
              type="number"
              fullWidth
              value={questionFormData.points}
              onChange={(e) => setQuestionFormData({ ...questionFormData, points: parseInt(e.target.value) || 1 })}
              inputProps={{ min: 1 }}
              size="small"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setQuestionDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (!questionFormData.question_text) {
                showError('Question text is required');
                return;
              }
              if (questionFormData.question_type === 'multiple_choice' && questionFormData.options.some(o => !o)) {
                showError('All options must be filled');
                return;
              }
              if (currentQuestion !== null) {
                const updatedQuestions = [...questions];
                updatedQuestions[currentQuestion] = questionFormData;
                setQuestions(updatedQuestions);
              } else {
                setQuestions([...questions, questionFormData]);
              }
              setQuestionDialogOpen(false);
            }}
          >
            Save Question
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  return (
    <Box>
      {viewMode === 'course-form' ? (
        renderCourseFormView()
      ) : viewMode === 'content' && selectedCourseForContent ? (
        renderCourseContentView()
      ) : (
        <>
          {renderCoursesTab()}
        </>
      )}

      {/* Category Dialog */}
      <Dialog open={categoryDialogOpen} onClose={() => setCategoryDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? 'Edit Category' : 'Create New Category'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Category Name"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Slug"
              value={categoryForm.slug}
              onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
              fullWidth
              placeholder="auto-generated-from-name"
              helperText="Leave empty to auto-generate from name"
            />
            <TextField
              label="Description"
              value={categoryForm.description}
              onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
            <TextField
              label="Icon (emoji or icon name)"
              value={categoryForm.icon}
              onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
              fullWidth
              placeholder="📚 or school"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={categoryForm.is_active}
                  onChange={(e) => setCategoryForm({ ...categoryForm, is_active: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCategoryDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveCategory} variant="contained">
            {isEditing ? 'Save Changes' : 'Create Category'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Module Dialog */}
      <Dialog open={moduleDialogOpen} onClose={() => setModuleDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedModule ? 'Edit Section' : 'Create New Section'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Section Title"
              value={moduleForm.title}
              onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
              fullWidth
              required
              placeholder="e.g., Introduction to the Course"
            />
            <TextField
              label="Description"
              value={moduleForm.description}
              onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="What will students learn in this section?"
            />
            <TextField
              label="Sort Order"
              type="number"
              value={moduleForm.sort_order}
              onChange={(e) => setModuleForm({ ...moduleForm, sort_order: parseInt(e.target.value) || 0 })}
              fullWidth
              helperText="Lower numbers appear first"
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={moduleForm.is_published}
                    onChange={(e) => setModuleForm({ ...moduleForm, is_published: e.target.checked })}
                  />
                }
                label="Published"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={moduleForm.is_free_preview}
                    onChange={(e) => setModuleForm({ ...moduleForm, is_free_preview: e.target.checked })}
                  />
                }
                label="Free Preview"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModuleDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveModule} variant="contained">
            {selectedModule ? 'Save Changes' : 'Create Section'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lesson Dialog */}
      <Dialog open={lessonDialogOpen} onClose={() => setLessonDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedLesson ? 'Edit Lesson' : 'Create New Lesson'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Lesson Title"
                value={lessonForm.title}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                fullWidth
                required
                placeholder="e.g., Getting Started with..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Description"
                value={lessonForm.description}
                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                fullWidth
                multiline
                rows={2}
                placeholder="Brief description of this lesson"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Content Type</InputLabel>
                <Select
                  value={lessonForm.content_type}
                  label="Content Type"
                  onChange={(e) => setLessonForm({ ...lessonForm, content_type: e.target.value })}
                >
                  {contentTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {type.icon}
                        {type.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Duration (seconds)"
                type="number"
                value={lessonForm.duration_seconds}
                onChange={(e) => setLessonForm({ ...lessonForm, duration_seconds: parseInt(e.target.value) || 0 })}
                fullWidth
                helperText="Leave 0 if not applicable"
              />
            </Grid>
            
            {/* Video URL field - shown for video types */}
            {(lessonForm.content_type === 'video' || lessonForm.content_type === 'video_embed') && (
              <Grid item xs={12}>
                {lessonForm.content_type === 'video' ? (
                  // Direct video upload for 'video' type
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      Video File
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', mb: 1 }}>
                      <TextField
                        label="Video URL"
                        value={lessonForm.video_url}
                        onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                        fullWidth
                        placeholder="Direct video file URL or upload below"
                        helperText="Enter URL directly or upload a video file"
                        disabled={videoUploading}
                      />
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-msvideo"
                        style={{ display: 'none' }}
                        id="lesson-video-upload"
                        onChange={handleVideoUpload}
                      />
                      <label htmlFor="lesson-video-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          disabled={videoUploading}
                          startIcon={videoUploading ? <CircularProgress size={16} /> : <UploadIcon />}
                          sx={{ minWidth: 120, height: 56 }}
                        >
                          {videoUploading ? 'Uploading...' : 'Upload'}
                        </Button>
                      </label>
                    </Box>
                    {videoUploading && (
                      <Box sx={{ width: '100%', mt: 1 }}>
                        <LinearProgress variant="determinate" value={videoUploadProgress} />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                          Uploading: {videoUploadProgress}%
                        </Typography>
                      </Box>
                    )}
                    {lessonForm.video_url && !videoUploading && (
                      <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                          Video Preview
                        </Typography>
                        <video 
                          src={lessonForm.video_url} 
                          controls 
                          style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 4 }}
                        />
                        <Box sx={{ mt: 1 }}>
                          <Button
                            size="small"
                            color="error"
                            onClick={() => setLessonForm({ ...lessonForm, video_url: '' })}
                          >
                            Remove Video
                          </Button>
                        </Box>
                      </Box>
                    )}
                    <Alert severity="info" sx={{ mt: 2 }}>
                      Supported formats: MP4, WebM, OGG, MOV, AVI (max 500MB). Videos are stored in R2 storage for fast streaming.
                    </Alert>
                  </Box>
                ) : (
                  // Embed URL for 'video_embed' type
                  <TextField
                    label="Video Embed URL"
                    value={lessonForm.video_url}
                    onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                    fullWidth
                    placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                    helperText="YouTube, Vimeo, or other embed URL"
                  />
                )}
              </Grid>
            )}
            
            {/* Text content field - shown for text type */}
            {lessonForm.content_type === 'text' && (
              <Grid item xs={12}>
                <TextField
                  label="Text Content"
                  value={lessonForm.text_content}
                  onChange={(e) => setLessonForm({ ...lessonForm, text_content: e.target.value })}
                  fullWidth
                  multiline
                  rows={8}
                  placeholder="Enter your lesson content here... (supports markdown)"
                />
              </Grid>
            )}

            {/* SCORM fields - shown for SCORM types */}
            {(lessonForm.content_type === 'scorm' || lessonForm.content_type === 'scorm_2004') && (
              <>
                <Grid item xs={12}>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    SCORM packages are interactive e-learning content that track learner progress automatically.
                  </Alert>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="SCORM Package URL"
                    value={lessonForm.scorm_package_url}
                    onChange={(e) => setLessonForm({ ...lessonForm, scorm_package_url: e.target.value })}
                    fullWidth
                    placeholder="https://your-cdn.com/scorm-packages/course-123/index.html"
                    helperText="URL to the SCORM package entry point (usually index.html or imsmanifest.xml)"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>SCORM Version</InputLabel>
                    <Select
                      value={lessonForm.scorm_version}
                      label="SCORM Version"
                      onChange={(e) => setLessonForm({ ...lessonForm, scorm_version: e.target.value })}
                    >
                      <MenuItem value="1.2">SCORM 1.2</MenuItem>
                      <MenuItem value="2004">SCORM 2004 (3rd/4th Edition)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Entry Point (optional)"
                    value={lessonForm.scorm_entry_point}
                    onChange={(e) => setLessonForm({ ...lessonForm, scorm_entry_point: e.target.value })}
                    fullWidth
                    placeholder="index.html"
                    helperText="Leave empty for auto-detection from manifest"
                  />
                </Grid>
              </>
            )}

            {/* Progress Tracking Settings Section */}
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" sx={{ mb: 2, mt: 1, fontWeight: 600 }}>
                Progress Tracking Settings
              </Typography>
            </Grid>
            
            {(lessonForm.content_type === 'video' || lessonForm.content_type === 'video_embed') && (
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Minimum Watch Percentage"
                  type="number"
                  value={lessonForm.min_watch_percentage}
                  onChange={(e) => setLessonForm({ ...lessonForm, min_watch_percentage: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                  fullWidth
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                  helperText="Percentage of video required to watch for completion"
                />
              </Grid>
            )}

            {(lessonForm.content_type === 'quiz' || lessonForm.content_type === 'scorm' || lessonForm.content_type === 'scorm_2004') && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Passing Score"
                    type="number"
                    value={lessonForm.passing_score}
                    onChange={(e) => setLessonForm({ ...lessonForm, passing_score: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                    fullWidth
                    InputProps={{
                      endAdornment: <InputAdornment position="end">%</InputAdornment>,
                    }}
                    helperText="Minimum score required to pass"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={lessonForm.requires_quiz_pass}
                        onChange={(e) => setLessonForm({ ...lessonForm, requires_quiz_pass: e.target.checked })}
                      />
                    }
                    label="Require Passing Score"
                  />
                </Grid>
              </>
            )}
            
            <Grid item xs={12} sm={4}>
              <TextField
                label="Sort Order"
                type="number"
                value={lessonForm.sort_order}
                onChange={(e) => setLessonForm({ ...lessonForm, sort_order: parseInt(e.target.value) || 0 })}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={8}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={lessonForm.is_published}
                      onChange={(e) => setLessonForm({ ...lessonForm, is_published: e.target.checked })}
                    />
                  }
                  label="Published"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={lessonForm.is_free_preview}
                      onChange={(e) => setLessonForm({ ...lessonForm, is_free_preview: e.target.checked })}
                    />
                  }
                  label="Free Preview"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={lessonForm.is_mandatory}
                      onChange={(e) => setLessonForm({ ...lessonForm, is_mandatory: e.target.checked })}
                    />
                  }
                  label="Mandatory"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={lessonForm.requires_completion}
                      onChange={(e) => setLessonForm({ ...lessonForm, requires_completion: e.target.checked })}
                    />
                  }
                  label="Requires Completion"
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLessonDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveLesson} variant="contained">
            {selectedLesson ? 'Save Changes' : 'Create Lesson'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this {deleteType}? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Quiz Selection Dialog */}
      <Dialog open={quizSelectionDialogOpen} onClose={() => setQuizSelectionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Select a Quiz to Add</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {quizzes.length === 0 ? (
            <Alert severity="info">
              No quizzes available. Please create a quiz in the Quiz Management tab first.
            </Alert>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {quizzes.map((quiz, idx) => (
                <Paper
                  key={quiz.id || idx}
                  sx={{
                    p: 2,
                    cursor: quiz.id ? 'pointer' : 'not-allowed',
                    border: 1,
                    borderColor: quiz.id ? 'divider' : 'error.main',
                    borderRadius: 1,
                    transition: 'all 0.2s',
                    opacity: quiz.id ? 1 : 0.6,
                    '&:hover': quiz.id ? {
                      bgcolor: 'action.hover',
                      borderColor: 'primary.main',
                      boxShadow: 1,
                    } : {},
                  }}
                  onClick={() => quiz.id && handleAddSelectedQuizLesson(idx)}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {quiz.title}
                        {!quiz.id && <Chip label="Not Saved" color="error" size="small" sx={{ ml: 1 }} />}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {quiz.description}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label={`${quiz.questions?.length || 0} Questions`} size="small" />
                        <Chip label={`${quiz.passing_score}% Pass Score`} size="small" />
                        {quiz.time_limit > 0 && <Chip label={`${quiz.time_limit} min`} size="small" />}
                      </Box>
                    </Box>
                    <Box sx={{ ml: 2 }}>
                      <Button
                        variant="contained"
                        size="small"
                        disabled={!quiz.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          quiz.id && handleAddSelectedQuizLesson(idx);
                        }}
                      >
                        Select
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setQuizSelectionDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Media Library Dialog for Thumbnail Selection */}
      <MediaLibrary
        open={mediaLibraryOpen}
        onClose={() => setMediaLibraryOpen(false)}
        onSelect={handleMediaSelect}
        selectionMode={true}
        multiple={false}
        acceptTypes={['image']}
      />
    </Box>
  );
};

// Course Actions Menu Component
const CourseActionsMenu = ({ course, onManageContent, onTogglePublish, onToggleFeatured, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
        <MoreIcon />
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={() => { setAnchorEl(null); onManageContent(); }}>
          <ModuleIcon fontSize="small" sx={{ mr: 1 }} /> Manage Content
        </MenuItem>
        <MenuItem onClick={() => { setAnchorEl(null); onTogglePublish(); }}>
          {course.is_published ? <HideIcon fontSize="small" sx={{ mr: 1 }} /> : <ViewIcon fontSize="small" sx={{ mr: 1 }} />}
          {course.is_published ? 'Unpublish' : 'Publish'}
        </MenuItem>
        <MenuItem onClick={() => { setAnchorEl(null); onToggleFeatured(); }}>
          <StarIcon fontSize="small" sx={{ mr: 1 }} />
          {course.is_featured ? 'Remove Featured' : 'Make Featured'}
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => { setAnchorEl(null); onDelete(); }} sx={{ color: 'error.main' }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </>
  );
};

export default CourseManagement;
