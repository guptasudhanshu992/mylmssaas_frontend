/**
 * Category Management
 * 
 * Admin interface for managing blog categories with hierarchical support.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
  Alert,
  Snackbar,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  useTheme,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Category as CategoryIcon,
  ArrowRight as ArrowRightIcon,
  DragIndicator as DragIcon
} from '@mui/icons-material';
import { blogAdminApi } from '../../services/api/blogApi';

// Category Form Component
const CategoryForm = ({ category, categories, onSave, onCancel, saving }) => {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    parent_id: null,
    meta_title: '',
    meta_description: ''
  });
  const [autoSlug, setAutoSlug] = useState(true);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        parent_id: category.parent_id || null,
        meta_title: category.meta_title || '',
        meta_description: category.meta_description || ''
      });
      setAutoSlug(false);
    }
  }, [category]);

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData(prev => ({
      ...prev,
      name,
      ...(autoSlug ? { slug: generateSlug(name) } : {})
    }));
  };

  const handleSlugChange = (e) => {
    setAutoSlug(false);
    setFormData(prev => ({ ...prev, slug: e.target.value }));
  };

  const handleSubmit = () => {
    onSave(formData);
  };

  // Filter out current category and its children from parent options
  const availableParents = categories.filter(c => 
    c.id !== category?.id && c.parent_id !== category?.id
  );

  return (
    <Stack spacing={3}>
      <TextField
        label="Category Name"
        fullWidth
        required
        value={formData.name}
        onChange={handleNameChange}
        autoFocus
      />
      
      <TextField
        label="Slug"
        fullWidth
        required
        value={formData.slug}
        onChange={handleSlugChange}
        helperText="URL-friendly identifier"
      />
      
      <TextField
        label="Description"
        fullWidth
        multiline
        rows={3}
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />
      
      <FormControl fullWidth>
        <InputLabel>Parent Category</InputLabel>
        <Select
          value={formData.parent_id || ''}
          label="Parent Category"
          onChange={(e) => setFormData({ ...formData, parent_id: e.target.value || null })}
        >
          <MenuItem value="">None (Top Level)</MenuItem>
          {availableParents.map(cat => (
            <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>
        SEO Settings
      </Typography>
      
      <TextField
        label="Meta Title"
        fullWidth
        value={formData.meta_title}
        onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
        helperText="Leave blank to use category name"
      />
      
      <TextField
        label="Meta Description"
        fullWidth
        multiline
        rows={2}
        value={formData.meta_description}
        onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
        inputProps={{ maxLength: 160 }}
        helperText={`${formData.meta_description.length}/160 characters`}
      />

      <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          disabled={!formData.name || !formData.slug || saving}
        >
          {saving ? 'Saving...' : (category ? 'Update' : 'Create')}
        </Button>
      </Stack>
    </Stack>
  );
};

// Category Row Component
const CategoryRow = ({ 
  category, 
  depth = 0, 
  children, 
  onEdit, 
  onDelete,
  expanded,
  onToggle 
}) => {
  const theme = useTheme();
  const hasChildren = children && children.length > 0;

  return (
    <>
      <TableRow 
        hover
        sx={{ 
          '&:hover': { 
            bgcolor: alpha(theme.palette.primary.main, 0.02) 
          }
        }}
      >
        <TableCell sx={{ pl: 2 + depth * 3 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            {hasChildren && (
              <IconButton size="small" onClick={() => onToggle(category.id)}>
                <ArrowRightIcon 
                  sx={{ 
                    transform: expanded ? 'rotate(90deg)' : 'none',
                    transition: 'transform 0.2s'
                  }} 
                />
              </IconButton>
            )}
            {!hasChildren && <Box sx={{ width: 28 }} />}
            <CategoryIcon fontSize="small" color="action" />
            <Typography>{category.name}</Typography>
          </Stack>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary">
            {category.slug}
          </Typography>
        </TableCell>
        <TableCell align="center">
          <Chip 
            label={category.post_count || 0} 
            size="small"
            sx={{ minWidth: 40 }}
          />
        </TableCell>
        <TableCell align="right">
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <IconButton size="small" onClick={() => onEdit(category)}>
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton 
              size="small" 
              color="error" 
              onClick={() => onDelete(category)}
              disabled={hasChildren}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        </TableCell>
      </TableRow>
      {hasChildren && expanded && children.map(child => (
        <CategoryRow
          key={child.id}
          category={child}
          depth={depth + 1}
          children={child.children}
          onEdit={onEdit}
          onDelete={onDelete}
          expanded={expanded}
          onToggle={onToggle}
        />
      ))}
    </>
  );
};

// Main Component
const CategoryManagement = () => {
  const theme = useTheme();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await blogAdminApi.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setSnackbar({ open: true, message: 'Failed to load categories', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Build hierarchical structure
  const buildTree = (items, parentId = null) => {
    return items
      .filter(item => item.parent_id === parentId)
      .map(item => ({
        ...item,
        children: buildTree(items, item.id)
      }));
  };

  const categoryTree = buildTree(categories);

  const handleToggle = (id) => {
    setExpandedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleCreate = () => {
    setSelectedCategory(null);
    setDialogOpen(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setDialogOpen(true);
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (selectedCategory) {
        const updated = await blogAdminApi.updateCategory(selectedCategory.id, data);
        setCategories(prev => prev.map(c => 
          c.id === selectedCategory.id ? { ...c, ...updated } : c
        ));
        setSnackbar({ open: true, message: 'Category updated', severity: 'success' });
      } else {
        const created = await blogAdminApi.createCategory(data);
        setCategories(prev => [...prev, created]);
        setSnackbar({ open: true, message: 'Category created', severity: 'success' });
      }
      setDialogOpen(false);
    } catch (error) {
      console.error('Error saving category:', error);
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Failed to save category', 
        severity: 'error' 
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await blogAdminApi.deleteCategory(categoryToDelete.id);
      setCategories(prev => prev.filter(c => c.id !== categoryToDelete.id));
      setSnackbar({ open: true, message: 'Category deleted', severity: 'success' });
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Failed to delete category', 
        severity: 'error' 
      });
    }
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  };

  // Stats
  const totalPosts = categories.reduce((sum, c) => sum + (c.post_count || 0), 0);
  const topLevelCount = categories.filter(c => !c.parent_id).length;

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="body2" color="text.secondary">
            Organize your blog posts into categories
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Add Category
        </Button>
      </Stack>

      {/* Stats Cards */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {categories.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Categories
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {topLevelCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Top Level
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {totalPosts}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Posts Tagged
            </Typography>
          </CardContent>
        </Card>
      </Stack>

      {/* Categories Table */}
      <Paper sx={{ borderRadius: 2 }}>
        {loading ? (
          <Box sx={{ p: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={50} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : categories.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CategoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No categories yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Create your first category to organize blog posts
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
              Add Category
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Slug</TableCell>
                  <TableCell align="center">Posts</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categoryTree.map(category => (
                  <CategoryRow
                    key={category.id}
                    category={category}
                    children={category.children}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                    expanded={expandedIds.has(category.id)}
                    onToggle={handleToggle}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedCategory ? 'Edit Category' : 'Create Category'}
        </DialogTitle>
        <DialogContent dividers>
          <CategoryForm
            category={selectedCategory}
            categories={categories}
            onSave={handleSave}
            onCancel={() => setDialogOpen(false)}
            saving={saving}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{categoryToDelete?.name}"?
          </Typography>
          {categoryToDelete?.post_count > 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              This category has {categoryToDelete.post_count} post(s). 
              They will be uncategorized.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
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
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default CategoryManagement;
