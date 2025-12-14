/**
 * Blog Post Editor
 * 
 * Modern, clean, and professional post editor with Material UI.
 * Features: Markdown support, media upload, SEO settings, and autosave.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  Button,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Snackbar,
  CircularProgress,
  Tabs,
  Tab,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Collapse,
  useTheme,
  alpha,
  Fade,
  Breadcrumbs,
  Link,
  InputAdornment,
  Badge,
  Skeleton,
  LinearProgress,
  useMediaQuery
} from '@mui/material';
import {
  Save as SaveIcon,
  Publish as PublishIcon,
  Visibility as PreviewIcon,
  ArrowBack as BackIcon,
  Image as ImageIcon,
  Schedule as ScheduleIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  FormatBold as BoldIcon,
  FormatItalic as ItalicIcon,
  Code as CodeIcon,
  FormatQuote as QuoteIcon,
  FormatListBulleted as ListIcon,
  FormatListNumbered as NumberedListIcon,
  Link as LinkIcon,
  Title as HeadingIcon,
  History as HistoryIcon,
  CloudDone as SavedIcon,
  CloudUpload as SavingIcon,
  Settings as SettingsIcon,
  Category as CategoryIcon,
  LocalOffer as TagIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Check as CheckIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  PhotoCamera as CameraIcon,
  Fullscreen as FullscreenIcon,
  FormatStrikethrough as StrikeIcon,
  HorizontalRule as HrIcon,
  TableChart as TableIcon
} from '@mui/icons-material';
import { blogAdminApi, blogApi } from '../../services/api/blogApi';
import MediaLibrary from './MediaLibrary';

// Tab Panel Component
const TabPanel = ({ children, value, index, ...other }) => (
  <Box
    role="tabpanel"
    hidden={value !== index}
    {...other}
    sx={{ py: 3 }}
  >
    {value === index && children}
  </Box>
);

// Markdown Toolbar Button
const ToolbarButton = ({ icon, title, onClick, active = false }) => {
  const theme = useTheme();
  return (
    <Tooltip title={title} arrow>
      <IconButton 
        size="small" 
        onClick={onClick}
        sx={{
          borderRadius: 1,
          bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
          color: active ? theme.palette.primary.main : 'inherit',
          '&:hover': {
            bgcolor: alpha(theme.palette.primary.main, 0.08)
          }
        }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
};

// Modern Markdown Editor Component
const MarkdownEditor = ({ value, onChange, onImageUpload, minRows = 25 }) => {
  const textareaRef = useRef(null);
  const theme = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const insertMarkdown = (before, after = '', placeholder = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || placeholder;
    const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
    
    onChange(newText);
    
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const toolbarItems = [
    { icon: <BoldIcon fontSize="small" />, title: 'Bold (Ctrl+B)', action: () => insertMarkdown('**', '**', 'bold text') },
    { icon: <ItalicIcon fontSize="small" />, title: 'Italic (Ctrl+I)', action: () => insertMarkdown('*', '*', 'italic text') },
    { icon: <StrikeIcon fontSize="small" />, title: 'Strikethrough', action: () => insertMarkdown('~~', '~~', 'strikethrough') },
    { divider: true },
    { icon: <HeadingIcon fontSize="small" />, title: 'Heading 2', action: () => insertMarkdown('\n## ', '\n', 'Heading') },
    { icon: <Typography sx={{ fontSize: 14, fontWeight: 700 }}>H3</Typography>, title: 'Heading 3', action: () => insertMarkdown('\n### ', '\n', 'Subheading') },
    { divider: true },
    { icon: <ListIcon fontSize="small" />, title: 'Bullet List', action: () => insertMarkdown('\n- ', '', 'list item') },
    { icon: <NumberedListIcon fontSize="small" />, title: 'Numbered List', action: () => insertMarkdown('\n1. ', '', 'list item') },
    { icon: <QuoteIcon fontSize="small" />, title: 'Quote', action: () => insertMarkdown('\n> ', '', 'quote') },
    { divider: true },
    { icon: <CodeIcon fontSize="small" />, title: 'Inline Code', action: () => insertMarkdown('`', '`', 'code') },
    { icon: <Box sx={{ border: '1px solid', borderRadius: 0.5, p: 0.25 }}><CodeIcon sx={{ fontSize: 14 }} /></Box>, title: 'Code Block', action: () => insertMarkdown('\n```\n', '\n```\n', 'code block') },
    { divider: true },
    { icon: <LinkIcon fontSize="small" />, title: 'Link', action: () => insertMarkdown('[', '](url)', 'link text') },
    { icon: <ImageIcon fontSize="small" />, title: 'Image', action: onImageUpload || (() => insertMarkdown('![', '](image-url)', 'alt text')) },
    { icon: <HrIcon fontSize="small" />, title: 'Horizontal Rule', action: () => insertMarkdown('\n---\n', '', '') },
  ];

  const editorContent = (
    <Box
      sx={{
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: theme.palette.background.paper,
        ...(isFullscreen && {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: theme.zIndex.modal,
          borderRadius: 0,
        })
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 0.5,
          p: 1.5,
          bgcolor: alpha(theme.palette.grey[500], 0.04),
          borderBottom: `1px solid ${theme.palette.divider}`
        }}
      >
        {toolbarItems.map((item, index) => 
          item.divider ? (
            <Divider key={index} orientation="vertical" flexItem sx={{ mx: 0.5, height: 24, alignSelf: 'center' }} />
          ) : (
            <ToolbarButton 
              key={index}
              icon={item.icon} 
              title={item.title} 
              onClick={item.action} 
            />
          )
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
          <IconButton size="small" onClick={() => setIsFullscreen(!isFullscreen)}>
            <FullscreenIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Editor */}
      <TextField
        inputRef={textareaRef}
        fullWidth
        multiline
        minRows={isFullscreen ? 35 : minRows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start writing your content in Markdown...

# Heading 1
## Heading 2
### Heading 3

**Bold text** and *italic text*

- Bullet point
1. Numbered list

> Blockquote

`inline code` or code blocks with triple backticks

[Link text](url)"
        sx={{
          '& .MuiOutlinedInput-root': {
            border: 'none',
            borderRadius: 0,
            '& fieldset': { border: 'none' },
          },
          '& .MuiInputBase-input': {
            fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
            fontSize: '0.9rem',
            lineHeight: 1.75,
            p: 2.5,
          }
        }}
      />

      {/* Status Bar */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 2,
          py: 1,
          bgcolor: alpha(theme.palette.grey[500], 0.04),
          borderTop: `1px solid ${theme.palette.divider}`,
          fontSize: '0.75rem',
          color: theme.palette.text.secondary
        }}
      >
        <span>Markdown supported</span>
        <span>{value.length} characters • ~{Math.ceil(value.split(/\s+/).length / 200)} min read</span>
      </Box>
    </Box>
  );

  return editorContent;
};

// Section Header Component
const SectionHeader = ({ icon, title, subtitle, action }) => {
  const theme = useTheme();
  return (
    <Box sx={{ mb: 2.5 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.palette.primary.main
              }}
            >
              {icon}
            </Box>
          )}
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        {action}
      </Stack>
    </Box>
  );
};

// Settings Card Component
const SettingsCard = ({ children, sx = {} }) => {
  const theme = useTheme();
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        ...sx
      }}
    >
      {children}
    </Paper>
  );
};

// Main Post Editor Component
const PostEditor = () => {
  const { id: postId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isEditing = Boolean(postId);
  const autosaveTimeout = useRef(null);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved', 'saving', 'unsaved'
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
  const [revisionsOpen, setRevisionsOpen] = useState(false);
  const [revisions, setRevisions] = useState([]);
  const [lastSaved, setLastSaved] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [seoExpanded, setSeoExpanded] = useState(false);

  const [post, setPost] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    status: 'draft',
    scheduled_at: null,
    cover_image_id: null,
    cover_image: null,
    cover_image_alt: '',
    is_featured: false,
    is_pinned: false,
    allow_comments: true,
    category_ids: [],
    tag_ids: [],
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    canonical_url: '',
    og_title: '',
    og_description: '',
    og_image_url: ''
  });

  // Fetch post data if editing
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, tagsData] = await Promise.all([
          blogApi.getCategories(),
          blogApi.getTags()
        ]);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        setTags(Array.isArray(tagsData) ? tagsData : []);

        if (postId) {
          const postData = await blogAdminApi.getPost(parseInt(postId));
          setPost({
            ...postData,
            category_ids: postData.categories?.map(c => c.id) || [],
            tag_ids: postData.tags?.map(t => t.id) || []
          });
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setSnackbar({ open: true, message: 'Failed to load data', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [postId]);

  // Track unsaved changes
  useEffect(() => {
    if (post.title || post.content) {
      setSaveStatus('unsaved');
    }
  }, [post.title, post.content, post.excerpt]);

  // Autosave
  useEffect(() => {
    if (!isEditing || !post.title) return;

    if (autosaveTimeout.current) {
      clearTimeout(autosaveTimeout.current);
    }

    autosaveTimeout.current = setTimeout(async () => {
      try {
        setSaveStatus('saving');
        await blogAdminApi.autosavePost(parseInt(postId), {
          title: post.title,
          content: post.content,
          excerpt: post.excerpt
        });
        setLastSaved(new Date());
        setSaveStatus('saved');
      } catch (error) {
        console.error('Autosave failed:', error);
        setSaveStatus('unsaved');
      }
    }, 30000);

    return () => {
      if (autosaveTimeout.current) {
        clearTimeout(autosaveTimeout.current);
      }
    };
  }, [post.title, post.content, post.excerpt, isEditing, postId]);

  const handleChange = (field, value) => {
    setPost(prev => ({ ...prev, [field]: value }));
  };

  const handleMediaSelect = (selectedMedia) => {
    // Handle single media selection for cover image
    if (selectedMedia) {
      handleChange('cover_image_id', selectedMedia.id);
      handleChange('cover_image', selectedMedia);
      handleChange('cover_image_alt', selectedMedia.alt_text || '');
    }
    setMediaDialogOpen(false);
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 100);
  };

  const handleTitleChange = (title) => {
    handleChange('title', title);
    if (!isEditing || !post.slug) {
      handleChange('slug', generateSlug(title));
    }
  };

  const handleSave = async (publish = false) => {
    if (!post.title.trim()) {
      setSnackbar({ open: true, message: 'Please enter a title', severity: 'warning' });
      return;
    }

    if (!post.content.trim()) {
      setSnackbar({ open: true, message: 'Please add some content', severity: 'warning' });
      return;
    }

    setSaving(true);
    setSaveStatus('saving');
    
    try {
      const saveData = {
        ...post,
        status: publish ? 'published' : post.status
      };

      if (isEditing) {
        await blogAdminApi.updatePost(parseInt(postId), saveData);
      } else {
        const newPost = await blogAdminApi.createPost(saveData);
        navigate(`/admin/blog/edit/${newPost.id}`, { replace: true });
      }

      setSnackbar({ 
        open: true, 
        message: publish ? 'Post published successfully!' : 'Post saved successfully!', 
        severity: 'success' 
      });
      setLastSaved(new Date());
      setSaveStatus('saved');
    } catch (error) {
      console.error('Save error:', error);
      setSnackbar({ open: true, message: 'Failed to save post', severity: 'error' });
      setSaveStatus('unsaved');
    } finally {
      setSaving(false);
    }
  };

  const fetchRevisions = async () => {
    if (!postId) return;
    try {
      const data = await blogAdminApi.getRevisions(parseInt(postId));
      setRevisions(data.revisions || []);
      setRevisionsOpen(true);
    } catch (error) {
      console.error('Error fetching revisions:', error);
    }
  };

  const handleRollback = async (revisionId) => {
    try {
      await blogAdminApi.rollbackPost(parseInt(postId), revisionId);
      setSnackbar({ open: true, message: 'Restored previous version', severity: 'success' });
      const postData = await blogAdminApi.getPost(parseInt(postId));
      setPost({
        ...postData,
        category_ids: postData.categories?.map(c => c.id) || [],
        tag_ids: postData.tags?.map(t => t.id) || []
      });
      setRevisionsOpen(false);
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to restore version', severity: 'error' });
    }
  };

  // Loading State
  if (loading) {
    return (
      <Box sx={{ maxWidth: 1400, mx: 'auto', p: 3 }}>
        <Stack spacing={3}>
          <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 2 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Skeleton variant="rectangular" height={500} sx={{ borderRadius: 2 }} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack spacing={2}>
                <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
                <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', pb: 4 }}>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          bgcolor: alpha(theme.palette.background.default, 0.95),
          backdropFilter: 'blur(8px)',
          borderBottom: `1px solid ${theme.palette.divider}`,
          mb: 4,
          mx: -3,
          px: 3,
          py: 2
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton 
              onClick={() => navigate('/admin')}
              sx={{ 
                bgcolor: alpha(theme.palette.grey[500], 0.08),
                '&:hover': { bgcolor: alpha(theme.palette.grey[500], 0.15) }
              }}
            >
              <BackIcon />
            </IconButton>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: -0.5 }}>
                {isEditing ? 'Edit Post' : 'Create New Post'}
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                {saveStatus === 'saved' && (
                  <Chip
                    icon={<SavedIcon sx={{ fontSize: 16 }} />}
                    label={lastSaved ? `Saved ${lastSaved.toLocaleTimeString()}` : 'All changes saved'}
                    size="small"
                    color="success"
                    variant="outlined"
                    sx={{ height: 24 }}
                  />
                )}
                {saveStatus === 'saving' && (
                  <Chip
                    icon={<SavingIcon sx={{ fontSize: 16 }} />}
                    label="Saving..."
                    size="small"
                    color="info"
                    variant="outlined"
                    sx={{ height: 24 }}
                  />
                )}
                {saveStatus === 'unsaved' && (
                  <Chip
                    label="Unsaved changes"
                    size="small"
                    color="warning"
                    variant="outlined"
                    sx={{ height: 24 }}
                  />
                )}
              </Stack>
            </Box>
          </Stack>
          
          <Stack direction="row" spacing={1.5}>
            {isEditing && (
              <Button
                variant="outlined"
                startIcon={<HistoryIcon />}
                onClick={fetchRevisions}
                sx={{ borderRadius: 2 }}
              >
                History
              </Button>
            )}
            <Button
              variant="outlined"
              startIcon={<PreviewIcon />}
              onClick={() => setPreviewOpen(true)}
              sx={{ borderRadius: 2 }}
            >
              Preview
            </Button>
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={() => handleSave(false)}
              disabled={saving}
              sx={{ borderRadius: 2 }}
            >
              Save Draft
            </Button>
            <Button
              variant="contained"
              startIcon={<PublishIcon />}
              onClick={() => handleSave(true)}
              disabled={saving}
              sx={{ 
                borderRadius: 2,
                px: 3,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              }}
            >
              Publish
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Grid container spacing={4}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Stack spacing={4}>
            {/* Title & Slug Section */}
            <SettingsCard>
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  value={post.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter your post title..."
                  variant="standard"
                  InputProps={{
                    disableUnderline: true,
                    sx: {
                      fontSize: '2rem',
                      fontWeight: 700,
                      letterSpacing: -0.5,
                      '&::placeholder': {
                        color: theme.palette.text.disabled
                      }
                    }
                  }}
                />
                <TextField
                  fullWidth
                  size="small"
                  value={post.slug}
                  onChange={(e) => handleChange('slug', generateSlug(e.target.value))}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                          /blog/
                        </Typography>
                      </InputAdornment>
                    ),
                    sx: { 
                      bgcolor: alpha(theme.palette.grey[500], 0.04),
                      borderRadius: 2,
                      '& fieldset': { border: 'none' }
                    }
                  }}
                />
              </Stack>
            </SettingsCard>

            {/* Content Editor */}
            <Box>
              <SectionHeader
                icon={<EditIcon fontSize="small" />}
                title="Content"
                subtitle="Write your post content using Markdown"
              />
              <MarkdownEditor
                value={post.content}
                onChange={(content) => handleChange('content', content)}
                onImageUpload={() => setMediaDialogOpen(true)}
              />
            </Box>

            {/* Excerpt */}
            <SettingsCard>
              <SectionHeader
                title="Excerpt"
                subtitle="A brief summary shown in post previews"
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                value={post.excerpt}
                onChange={(e) => handleChange('excerpt', e.target.value)}
                placeholder="Write a compelling summary of your post..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {post.excerpt.length}/300 characters recommended
              </Typography>
            </SettingsCard>

            {/* SEO Settings */}
            <SettingsCard>
              <Stack 
                direction="row" 
                justifyContent="space-between" 
                alignItems="center"
                onClick={() => setSeoExpanded(!seoExpanded)}
                sx={{ cursor: 'pointer' }}
              >
                <SectionHeader
                  icon={<SearchIcon fontSize="small" />}
                  title="SEO Settings"
                  subtitle="Optimize for search engines"
                />
                <IconButton size="small">
                  {seoExpanded ? <CollapseIcon /> : <ExpandIcon />}
                </IconButton>
              </Stack>
              
              <Collapse in={seoExpanded}>
                <Stack spacing={3} sx={{ mt: 2 }}>
                  <TextField
                    label="Meta Title"
                    fullWidth
                    value={post.meta_title}
                    onChange={(e) => handleChange('meta_title', e.target.value)}
                    helperText={`${post.meta_title.length}/70 characters`}
                    inputProps={{ maxLength: 70 }}
                  />
                  <TextField
                    label="Meta Description"
                    fullWidth
                    multiline
                    rows={2}
                    value={post.meta_description}
                    onChange={(e) => handleChange('meta_description', e.target.value)}
                    helperText={`${post.meta_description.length}/160 characters`}
                    inputProps={{ maxLength: 160 }}
                  />
                  <TextField
                    label="Keywords"
                    fullWidth
                    value={post.meta_keywords}
                    onChange={(e) => handleChange('meta_keywords', e.target.value)}
                    placeholder="keyword1, keyword2, keyword3"
                  />
                  <Divider />
                  <Typography variant="subtitle2" color="text.secondary">
                    Open Graph (Social Sharing)
                  </Typography>
                  <TextField
                    label="OG Title"
                    fullWidth
                    value={post.og_title}
                    onChange={(e) => handleChange('og_title', e.target.value)}
                  />
                  <TextField
                    label="OG Description"
                    fullWidth
                    multiline
                    rows={2}
                    value={post.og_description}
                    onChange={(e) => handleChange('og_description', e.target.value)}
                  />
                  <TextField
                    label="OG Image URL"
                    fullWidth
                    value={post.og_image_url}
                    onChange={(e) => handleChange('og_image_url', e.target.value)}
                    placeholder="https://..."
                  />
                </Stack>
              </Collapse>
            </SettingsCard>
          </Stack>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3} sx={{ position: 'sticky', top: 100 }}>
            {/* Status */}
            <SettingsCard>
              <SectionHeader
                icon={<SettingsIcon fontSize="small" />}
                title="Publishing"
              />
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={post.status}
                  label="Status"
                  onChange={(e) => handleChange('status', e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="draft">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'grey.400' }} />
                      <span>Draft</span>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="published">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                      <span>Published</span>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="scheduled">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                      <span>Scheduled</span>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="archived">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                      <span>Archived</span>
                    </Stack>
                  </MenuItem>
                </Select>
              </FormControl>

              {post.status === 'scheduled' && (
                <TextField
                  type="datetime-local"
                  fullWidth
                  size="small"
                  label="Schedule Date"
                  value={post.scheduled_at || ''}
                  onChange={(e) => handleChange('scheduled_at', e.target.value)}
                  sx={{ mt: 2 }}
                  InputLabelProps={{ shrink: true }}
                />
              )}

              <Divider sx={{ my: 2.5 }} />

              <Stack spacing={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={post.is_featured}
                      onChange={(e) => handleChange('is_featured', e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2">Featured Post</Typography>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={post.is_pinned}
                      onChange={(e) => handleChange('is_pinned', e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2">Pin to Top</Typography>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={post.allow_comments}
                      onChange={(e) => handleChange('allow_comments', e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2">Allow Comments</Typography>
                  }
                />
              </Stack>
            </SettingsCard>

            {/* Cover Image */}
            <SettingsCard>
              <SectionHeader
                icon={<CameraIcon fontSize="small" />}
                title="Cover Image"
                action={
                  post.cover_image_id && (
                    <IconButton 
                      size="small" 
                      onClick={() => {
                        handleChange('cover_image_id', null);
                        handleChange('cover_image', null);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  )
                }
              />
              
              {post.cover_image_id && post.cover_image ? (
                <Box>
                  <Box
                    component="img"
                    src={post.cover_image?.thumbnail_url || post.cover_image?.file_url}
                    sx={{
                      width: '100%',
                      height: 180,
                      objectFit: 'cover',
                      borderRadius: 2,
                      mb: 2
                    }}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label="Alt Text"
                    value={post.cover_image_alt}
                    onChange={(e) => handleChange('cover_image_alt', e.target.value)}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Box>
              ) : (
                <Box
                  onClick={() => setMediaDialogOpen(true)}
                  sx={{
                    height: 180,
                    border: `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
                    borderRadius: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      bgcolor: alpha(theme.palette.primary.main, 0.05)
                    }
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1.5
                    }}
                  >
                    <AddIcon sx={{ color: theme.palette.primary.main }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Click to upload cover image
                  </Typography>
                </Box>
              )}
            </SettingsCard>

            {/* Categories */}
            <SettingsCard>
              <SectionHeader
                icon={<CategoryIcon fontSize="small" />}
                title="Categories"
              />
              <Autocomplete
                multiple
                options={categories}
                getOptionLabel={(option) => option.name || ''}
                value={categories.filter(c => post.category_ids.includes(c.id))}
                onChange={(e, newValue) => {
                  handleChange('category_ids', newValue.map(c => c.id));
                }}
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    placeholder="Select categories..." 
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.id}
                      label={option.name}
                      size="small"
                      sx={{ borderRadius: 1.5 }}
                    />
                  ))
                }
              />
            </SettingsCard>

            {/* Tags */}
            <SettingsCard>
              <SectionHeader
                icon={<TagIcon fontSize="small" />}
                title="Tags"
              />
              <Autocomplete
                multiple
                freeSolo
                options={tags}
                getOptionLabel={(option) => typeof option === 'string' ? option : option.name || ''}
                value={tags.filter(t => post.tag_ids.includes(t.id))}
                onChange={(e, newValue) => {
                  const tagIds = newValue
                    .filter(v => typeof v !== 'string' && v.id)
                    .map(t => t.id);
                  handleChange('tag_ids', tagIds);
                }}
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    placeholder="Add tags..." 
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.id}
                      label={option.name}
                      size="small"
                      variant="outlined"
                      sx={{ borderRadius: 1.5 }}
                    />
                  ))
                }
              />
            </SettingsCard>
          </Stack>
        </Grid>
      </Grid>

      {/* Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Preview</Typography>
          <IconButton onClick={() => setPreviewOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {post.cover_image && (
            <Box
              component="img"
              src={post.cover_image?.file_url}
              sx={{
                width: '100%',
                height: 300,
                objectFit: 'cover',
                borderRadius: 2,
                mb: 3
              }}
            />
          )}
          <Typography variant="h3" sx={{ mb: 2, fontWeight: 700 }}>
            {post.title || 'Untitled Post'}
          </Typography>
          {post.excerpt && (
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
              {post.excerpt}
            </Typography>
          )}
          <Divider sx={{ mb: 3 }} />
          <Box
            sx={{
              '& h2': { fontSize: '1.75rem', fontWeight: 700, mt: 4, mb: 2 },
              '& h3': { fontSize: '1.5rem', fontWeight: 600, mt: 3, mb: 1.5 },
              '& p': { mb: 2, lineHeight: 1.8, fontSize: '1.05rem' },
              '& ul, & ol': { mb: 2, pl: 3 },
              '& li': { mb: 0.5 },
              '& pre': { 
                bgcolor: '#1e1e1e', 
                color: '#d4d4d4', 
                p: 2.5, 
                borderRadius: 2,
                overflow: 'auto',
                fontSize: '0.9rem'
              },
              '& code': { 
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                color: theme.palette.primary.dark,
                px: 0.75,
                py: 0.25,
                borderRadius: 1,
                fontSize: '0.9rem',
                fontFamily: 'monospace'
              },
              '& blockquote': {
                borderLeft: `4px solid ${theme.palette.primary.main}`,
                pl: 3,
                py: 1,
                my: 3,
                bgcolor: alpha(theme.palette.primary.main, 0.04),
                borderRadius: '0 8px 8px 0'
              },
              '& hr': {
                border: 'none',
                height: 1,
                bgcolor: theme.palette.divider,
                my: 4
              }
            }}
            dangerouslySetInnerHTML={{ 
              __html: post.content
                .replace(/^### (.+)$/gm, '<h3>$1</h3>')
                .replace(/^## (.+)$/gm, '<h2>$1</h2>')
                .replace(/^# (.+)$/gm, '<h1>$1</h1>')
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.+?)\*/g, '<em>$1</em>')
                .replace(/~~(.+?)~~/g, '<del>$1</del>')
                .replace(/`([^`]+)`/g, '<code>$1</code>')
                .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
                .replace(/^- (.+)$/gm, '<li>$1</li>')
                .replace(/^---$/gm, '<hr/>')
                .replace(/\n/g, '<br/>')
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Revisions Dialog */}
      <Dialog
        open={revisionsOpen}
        onClose={() => setRevisionsOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Revision History</Typography>
          <IconButton onClick={() => setRevisionsOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {revisions.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <HistoryIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography color="text.secondary">No revisions yet</Typography>
            </Box>
          ) : (
            <Stack spacing={2}>
              {revisions.map((rev, index) => (
                <Paper
                  key={rev.id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2 }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip 
                          label={`v${rev.version}`} 
                          size="small" 
                          color={index === 0 ? 'primary' : 'default'}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {new Date(rev.created_at).toLocaleString()}
                        </Typography>
                      </Stack>
                      {rev.change_summary && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                          {rev.change_summary}
                        </Typography>
                      )}
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleRollback(rev.id)}
                      sx={{ borderRadius: 2 }}
                    >
                      Restore
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </DialogContent>
      </Dialog>

      {/* Media Library Dialog */}
      <MediaLibrary
        open={mediaDialogOpen}
        onClose={() => setMediaDialogOpen(false)}
        onSelect={handleMediaSelect}
        selectionMode={true}
        multiple={false}
        acceptTypes={['image']}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          severity={snackbar.severity} 
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ borderRadius: 2 }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PostEditor;
