/**
 * Tag Management
 * 
 * Admin interface for managing blog tags with bulk operations.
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
  Grid,
  Card,
  CardContent,
  CardActions,
  InputAdornment,
  Tooltip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Tag as TagIcon,
  Search as SearchIcon,
  LocalOffer as OfferIcon,
  Merge as MergeIcon
} from '@mui/icons-material';
import { blogAdminApi } from '../../services/api/blogApi';

// Tag Card Component
const TagCard = ({ tag, onEdit, onDelete }) => {
  const theme = useTheme();
  
  return (
    <Card
      sx={{
        height: '100%',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: theme.shadows[4],
          transform: 'translateY(-2px)'
        }
      }}
    >
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
          <OfferIcon fontSize="small" color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            {tag.name}
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          /{tag.slug}
        </Typography>
        <Chip 
          label={`${tag.post_count || 0} posts`}
          size="small"
          sx={{ mt: 1 }}
        />
      </CardContent>
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <IconButton size="small" onClick={() => onEdit(tag)}>
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton 
          size="small" 
          color="error" 
          onClick={() => onDelete(tag)}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );
};

// Tag Form Component
const TagForm = ({ tag, onSave, onCancel, saving }) => {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: ''
  });
  const [autoSlug, setAutoSlug] = useState(true);

  useEffect(() => {
    if (tag) {
      setFormData({
        name: tag.name || '',
        slug: tag.slug || '',
        description: tag.description || ''
      });
      setAutoSlug(false);
    }
  }, [tag]);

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

  return (
    <Stack spacing={3}>
      <TextField
        label="Tag Name"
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
        rows={2}
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        helperText="Optional description for the tag"
      />

      <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={() => onSave(formData)}
          disabled={!formData.name || !formData.slug || saving}
        >
          {saving ? 'Saving...' : (tag ? 'Update' : 'Create')}
        </Button>
      </Stack>
    </Stack>
  );
};

// Merge Tags Dialog
const MergeDialog = ({ open, tags, onMerge, onClose }) => {
  const [sourceTag, setSourceTag] = useState('');
  const [targetTag, setTargetTag] = useState('');
  const [merging, setMerging] = useState(false);

  const handleMerge = async () => {
    if (!sourceTag || !targetTag || sourceTag === targetTag) return;
    setMerging(true);
    try {
      await onMerge(sourceTag, targetTag);
      onClose();
    } finally {
      setMerging(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Merge Tags</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Merge one tag into another. All posts with the source tag will be retagged with the target tag.
        </Typography>
        <Stack spacing={3}>
          <TextField
            select
            label="Source Tag (will be deleted)"
            fullWidth
            value={sourceTag}
            onChange={(e) => setSourceTag(e.target.value)}
            SelectProps={{ native: true }}
          >
            <option value="">Select source tag</option>
            {tags.filter(t => t.id !== targetTag).map(tag => (
              <option key={tag.id} value={tag.id}>
                {tag.name} ({tag.post_count || 0} posts)
              </option>
            ))}
          </TextField>
          
          <TextField
            select
            label="Target Tag (will keep)"
            fullWidth
            value={targetTag}
            onChange={(e) => setTargetTag(e.target.value)}
            SelectProps={{ native: true }}
          >
            <option value="">Select target tag</option>
            {tags.filter(t => t.id !== sourceTag).map(tag => (
              <option key={tag.id} value={tag.id}>
                {tag.name} ({tag.post_count || 0} posts)
              </option>
            ))}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={merging}>Cancel</Button>
        <Button 
          onClick={handleMerge} 
          variant="contained"
          disabled={!sourceTag || !targetTag || sourceTag === targetTag || merging}
        >
          {merging ? 'Merging...' : 'Merge Tags'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Main Component
const TagManagement = () => {
  const theme = useTheme();
  
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchTags = useCallback(async () => {
    setLoading(true);
    try {
      const data = await blogAdminApi.getTags();
      setTags(data);
    } catch (error) {
      console.error('Error fetching tags:', error);
      setSnackbar({ open: true, message: 'Failed to load tags', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  // Filter tags by search
  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(search.toLowerCase()) ||
    tag.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = () => {
    setSelectedTag(null);
    setDialogOpen(true);
  };

  const handleEdit = (tag) => {
    setSelectedTag(tag);
    setDialogOpen(true);
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (selectedTag) {
        const updated = await blogAdminApi.updateTag(selectedTag.id, data);
        setTags(prev => prev.map(t => 
          t.id === selectedTag.id ? { ...t, ...updated } : t
        ));
        setSnackbar({ open: true, message: 'Tag updated', severity: 'success' });
      } else {
        const created = await blogAdminApi.createTag(data);
        setTags(prev => [...prev, created]);
        setSnackbar({ open: true, message: 'Tag created', severity: 'success' });
      }
      setDialogOpen(false);
    } catch (error) {
      console.error('Error saving tag:', error);
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Failed to save tag', 
        severity: 'error' 
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (tag) => {
    setTagToDelete(tag);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!tagToDelete) return;
    try {
      await blogAdminApi.deleteTag(tagToDelete.id);
      setTags(prev => prev.filter(t => t.id !== tagToDelete.id));
      setSnackbar({ open: true, message: 'Tag deleted', severity: 'success' });
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Failed to delete tag', 
        severity: 'error' 
      });
    }
    setDeleteDialogOpen(false);
    setTagToDelete(null);
  };

  const handleMerge = async (sourceId, targetId) => {
    try {
      await blogAdminApi.mergeTags(sourceId, targetId);
      fetchTags(); // Refresh the list
      setSnackbar({ open: true, message: 'Tags merged successfully', severity: 'success' });
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Failed to merge tags', 
        severity: 'error' 
      });
    }
  };

  // Stats
  const totalPosts = tags.reduce((sum, t) => sum + (t.post_count || 0), 0);
  const unusedTags = tags.filter(t => !t.post_count || t.post_count === 0).length;

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="body2" color="text.secondary">
            Manage tags for your blog posts
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<MergeIcon />}
            onClick={() => setMergeDialogOpen(true)}
            disabled={tags.length < 2}
          >
            Merge Tags
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Add Tag
          </Button>
        </Stack>
      </Stack>

      {/* Stats Cards */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {tags.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Tags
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
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Typography variant="h4" sx={{ fontWeight: 600, color: unusedTags > 0 ? 'warning.main' : 'inherit' }}>
              {unusedTags}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Unused Tags
            </Typography>
          </CardContent>
        </Card>
      </Stack>

      {/* Search */}
      <TextField
        placeholder="Search tags..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          )
        }}
        sx={{ mb: 3, width: 300 }}
      />

      {/* Tags Grid */}
      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 1 }} />
            </Grid>
          ))}
        </Grid>
      ) : filteredTags.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <TagIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            {search ? 'No tags found' : 'No tags yet'}
          </Typography>
          {!search && (
            <>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Create your first tag to organize blog posts
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Add Tag
              </Button>
            </>
          )}
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {filteredTags.map(tag => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={tag.id}>
              <TagCard
                tag={tag}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedTag ? 'Edit Tag' : 'Create Tag'}
        </DialogTitle>
        <DialogContent dividers>
          <TagForm
            tag={selectedTag}
            onSave={handleSave}
            onCancel={() => setDialogOpen(false)}
            saving={saving}
          />
        </DialogContent>
      </Dialog>

      {/* Merge Dialog */}
      <MergeDialog
        open={mergeDialogOpen}
        tags={tags}
        onMerge={handleMerge}
        onClose={() => setMergeDialogOpen(false)}
      />

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Tag</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{tagToDelete?.name}"?
          </Typography>
          {tagToDelete?.post_count > 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              This tag is used by {tagToDelete.post_count} post(s). 
              It will be removed from all posts.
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

export default TagManagement;
