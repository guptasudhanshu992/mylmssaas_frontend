/**
 * Admin Blog Management
 * 
 * Comprehensive admin interface for managing blog posts, categories, tags.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Stack,
  Avatar,
  Tooltip,
  Checkbox,
  Alert,
  Snackbar,
  CircularProgress,
  useTheme,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  VisibilityOff as DraftIcon,
  MoreVert as MoreIcon,
  Publish as PublishIcon,
  Schedule as ScheduleIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Star as FeaturedIcon,
  StarBorder as NotFeaturedIcon,
  ContentCopy as DuplicateIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { blogAdminApi, blogApi } from '../../services/api/blogApi';

// Tab Panel Component
const TabPanel = ({ children, value, index, ...props }) => (
  <div hidden={value !== index} {...props}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

// Status Chip Component
const StatusChip = ({ status }) => {
  const statusConfig = {
    draft: { color: 'default', label: 'Draft' },
    published: { color: 'success', label: 'Published' },
    scheduled: { color: 'info', label: 'Scheduled' },
    archived: { color: 'warning', label: 'Archived' }
  };
  
  const config = statusConfig[status] || statusConfig.draft;
  
  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      sx={{ minWidth: 80 }}
    />
  );
};

// Posts Table Component
const PostsTable = ({ onEdit, onRefresh }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuPost, setMenuPost] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await blogAdminApi.getPosts({
        page: page + 1,
        page_size: rowsPerPage,
        search: search || undefined,
        status: statusFilter || undefined,
        sort_by: 'created_at',
        sort_order: 'desc'
      });
      setPosts(response.posts);
      setTotal(response.total);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setSnackbar({ open: true, message: 'Failed to load posts', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, statusFilter]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleMenuOpen = (event, post) => {
    setAnchorEl(event.currentTarget);
    setMenuPost(post);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuPost(null);
  };

  const handlePublish = async (postId) => {
    try {
      await blogAdminApi.publishPost(postId);
      setSnackbar({ open: true, message: 'Post published successfully', severity: 'success' });
      fetchPosts();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to publish post', severity: 'error' });
    }
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (!menuPost) return;
    try {
      await blogAdminApi.deletePost(menuPost.id);
      setSnackbar({ open: true, message: 'Post deleted successfully', severity: 'success' });
      fetchPosts();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to delete post', severity: 'error' });
    }
    setDeleteDialog(false);
    handleMenuClose();
  };

  const handleToggleFeatured = async (post) => {
    try {
      await blogAdminApi.updatePost(post.id, { is_featured: !post.is_featured });
      setSnackbar({ 
        open: true, 
        message: post.is_featured ? 'Post unfeatured' : 'Post featured', 
        severity: 'success' 
      });
      fetchPosts();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update post', severity: 'error' });
    }
  };

  const handleBulkDelete = async () => {
    if (selected.length === 0) return;
    try {
      await blogAdminApi.bulkDeletePosts(selected);
      setSnackbar({ 
        open: true, 
        message: `${selected.length} posts deleted`, 
        severity: 'success' 
      });
      setSelected([]);
      fetchPosts();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to delete posts', severity: 'error' });
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelected(posts.map(p => p.id));
    } else {
      setSelected([]);
    }
  };

  const handleSelectOne = (postId) => {
    setSelected(prev => 
      prev.includes(postId) 
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  return (
    <Box>
      {/* Toolbar */}
      <Stack 
        direction={{ xs: 'column', sm: 'row' }} 
        spacing={2} 
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        sx={{ mb: 3 }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            placeholder="Search posts..."
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
            sx={{ minWidth: 250 }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="published">Published</MenuItem>
              <MenuItem value="scheduled">Scheduled</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
            </Select>
          </FormControl>
        </Stack>
        <Stack direction="row" spacing={1}>
          {selected.length > 0 && (
            <Button
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleBulkDelete}
            >
              Delete ({selected.length})
            </Button>
          )}
          <IconButton onClick={fetchPosts}>
            <RefreshIcon />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => onEdit(null)}
          >
            New Post
          </Button>
        </Stack>
      </Stack>

      {/* Table */}
      <TableContainer component={Card}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selected.length > 0 && selected.length < posts.length}
                  checked={posts.length > 0 && selected.length === posts.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Views</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : posts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No posts found</Typography>
                </TableCell>
              </TableRow>
            ) : (
              posts.map((post) => (
                <TableRow 
                  key={post.id}
                  hover
                  selected={selected.includes(post.id)}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selected.includes(post.id)}
                      onChange={() => handleSelectOne(post.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      {post.cover_image && (
                        <Avatar
                          variant="rounded"
                          src={post.cover_image.thumbnail_url || post.cover_image.file_url}
                          sx={{ width: 48, height: 48 }}
                        />
                      )}
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {post.title}
                          </Typography>
                          {post.is_featured && (
                            <Tooltip title="Featured">
                              <FeaturedIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                            </Tooltip>
                          )}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          /{post.slug}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Avatar 
                        src={post.author?.avatar_url}
                        sx={{ width: 24, height: 24 }}
                      >
                        {post.author?.username?.[0]}
                      </Avatar>
                      <Typography variant="body2">
                        {post.author?.full_name || post.author?.username}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {post.categories?.[0] && (
                      <Chip 
                        label={post.categories[0].name} 
                        size="small"
                        sx={{ 
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main
                        }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusChip status={post.status} />
                  </TableCell>
                  <TableCell align="center">
                    {post.view_count.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(post.published_at || post.created_at).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, post)}
                    >
                      <MoreIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </TableContainer>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => { onEdit(menuPost); handleMenuClose(); }}>
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => { window.open(`/blog/${menuPost?.slug}`, '_blank'); handleMenuClose(); }}>
          <ViewIcon sx={{ mr: 1 }} /> View
        </MenuItem>
        <MenuItem onClick={() => { handleToggleFeatured(menuPost); handleMenuClose(); }}>
          {menuPost?.is_featured ? <FeaturedIcon sx={{ mr: 1 }} color="warning" /> : <NotFeaturedIcon sx={{ mr: 1 }} />}
          {menuPost?.is_featured ? 'Unfeature' : 'Feature'}
        </MenuItem>
        {menuPost?.status === 'draft' && (
          <MenuItem onClick={() => handlePublish(menuPost.id)}>
            <PublishIcon sx={{ mr: 1 }} /> Publish
          </MenuItem>
        )}
        <MenuItem onClick={() => { setDeleteDialog(true); }} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} color="error" /> Delete
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Post</DialogTitle>
        <DialogContent>
          Are you sure you want to delete "{menuPost?.title}"? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Categories Table Component
const CategoriesTable = () => {
  const theme = useTheme();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialog, setEditDialog] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', color: '#3b82f6' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await blogApi.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenDialog = (category = null) => {
    if (category) {
      setEditCategory(category);
      setFormData({
        name: category.name,
        description: category.description || '',
        color: category.color || '#3b82f6'
      });
    } else {
      setEditCategory(null);
      setFormData({ name: '', description: '', color: '#3b82f6' });
    }
    setEditDialog(true);
  };

  const handleSave = async () => {
    try {
      if (editCategory) {
        await blogAdminApi.updateCategory(editCategory.id, formData);
        setSnackbar({ open: true, message: 'Category updated', severity: 'success' });
      } else {
        await blogAdminApi.createCategory(formData);
        setSnackbar({ open: true, message: 'Category created', severity: 'success' });
      }
      setEditDialog(false);
      fetchCategories();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save category', severity: 'error' });
    }
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await blogAdminApi.deleteCategory(categoryId);
      setSnackbar({ open: true, message: 'Category deleted', severity: 'success' });
      fetchCategories();
    } catch (error) {
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to delete', severity: 'error' });
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h6">Categories</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Add Category
        </Button>
      </Stack>

      <TableContainer component={Card}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Description</TableCell>
              <TableCell align="center">Posts</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No categories yet</Typography>
                </TableCell>
              </TableRow>
            ) : (
              categories.map((category) => (
                <TableRow key={category.id} hover>
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          bgcolor: category.color || theme.palette.primary.main
                        }}
                      />
                      <Typography variant="subtitle2">{category.name}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {category.slug}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 300 }} noWrap>
                      {category.description || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={category.post_count} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleOpenDialog(category)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      onClick={() => handleDelete(category.id)}
                      disabled={category.post_count > 0}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editCategory ? 'Edit Category' : 'New Category'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <TextField
              label="Color"
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              sx={{ width: 100 }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={!formData.name}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

// Tags Table Component
const TagsTable = () => {
  const theme = useTheme();
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialog, setEditDialog] = useState(false);
  const [editTag, setEditTag] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', color: '#10b981' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchTags = async () => {
    setLoading(true);
    try {
      const data = await blogApi.getTags();
      setTags(data);
    } catch (error) {
      console.error('Error fetching tags:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleOpenDialog = (tag = null) => {
    if (tag) {
      setEditTag(tag);
      setFormData({
        name: tag.name,
        description: tag.description || '',
        color: tag.color || '#10b981'
      });
    } else {
      setEditTag(null);
      setFormData({ name: '', description: '', color: '#10b981' });
    }
    setEditDialog(true);
  };

  const handleSave = async () => {
    try {
      if (editTag) {
        await blogAdminApi.updateTag(editTag.id, formData);
        setSnackbar({ open: true, message: 'Tag updated', severity: 'success' });
      } else {
        await blogAdminApi.createTag(formData);
        setSnackbar({ open: true, message: 'Tag created', severity: 'success' });
      }
      setEditDialog(false);
      fetchTags();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save tag', severity: 'error' });
    }
  };

  const handleDelete = async (tagId) => {
    if (!window.confirm('Are you sure you want to delete this tag?')) return;
    try {
      await blogAdminApi.deleteTag(tagId);
      setSnackbar({ open: true, message: 'Tag deleted', severity: 'success' });
      fetchTags();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to delete tag', severity: 'error' });
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h6">Tags</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Add Tag
        </Button>
      </Stack>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {loading ? (
          <CircularProgress />
        ) : tags.length === 0 ? (
          <Typography color="text.secondary">No tags yet</Typography>
        ) : (
          tags.map((tag) => (
            <Chip
              key={tag.id}
              label={`${tag.name} (${tag.post_count})`}
              onClick={() => handleOpenDialog(tag)}
              onDelete={() => handleDelete(tag.id)}
              sx={{
                bgcolor: alpha(tag.color || theme.palette.success.main, 0.1),
                color: tag.color || theme.palette.success.main,
                '& .MuiChip-deleteIcon': {
                  color: 'inherit',
                  opacity: 0.7
                }
              }}
            />
          ))
        )}
      </Box>

      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editTag ? 'Edit Tag' : 'New Tag'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <TextField
              label="Color"
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              sx={{ width: 100 }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={!formData.name}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

// Main Blog Management Component
const BlogManagement = ({ initialTab = 0, embedded = false }) => {
  const [tab, setTab] = useState(initialTab);
  const navigate = useNavigate();

  const handleEditPost = (post) => {
    if (post) {
      navigate(`/admin/blog/edit/${post.id}`);
    } else {
      navigate('/admin/blog/new');
    }
  };

  // If embedded, render only the content for the specified tab
  if (embedded) {
    return <PostsTable onEdit={handleEditPost} />;
  }

  return (
    <Box>
      <PostsTable onEdit={handleEditPost} />
    </Box>
  );
};

export default BlogManagement;
