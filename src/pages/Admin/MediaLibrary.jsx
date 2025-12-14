/**
 * Media Library
 * 
 * Full-featured media management with upload, browse, organize capabilities.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
  Checkbox,
  LinearProgress,
  Alert,
  Snackbar,
  Skeleton,
  Pagination,
  Tooltip,
  Drawer,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Search as SearchIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Close as CloseIcon,
  Folder as FolderIcon,
  Image as ImageIcon,
  VideoFile as VideoIcon,
  AudioFile as AudioIcon,
  Description as DocIcon,
  CheckCircle as SelectedIcon,
  GridView as GridIcon,
  ViewList as ListIcon,
  CreateNewFolder as NewFolderIcon,
  ContentCopy as CopyIcon
} from '@mui/icons-material';
import { blogAdminApi } from '../../services/api/blogApi';

// Media Type Icon
const MediaTypeIcon = ({ type, size = 'medium' }) => {
  const iconSize = size === 'small' ? 20 : 40;
  const iconProps = { sx: { fontSize: iconSize } };
  
  switch (type) {
    case 'image': return <ImageIcon {...iconProps} color="primary" />;
    case 'video': return <VideoIcon {...iconProps} color="error" />;
    case 'audio': return <AudioIcon {...iconProps} color="warning" />;
    case 'document': return <DocIcon {...iconProps} color="info" />;
    default: return <DocIcon {...iconProps} />;
  }
};

// Format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Upload Dropzone Component
const UploadDropzone = ({ onUpload, uploading, progress }) => {
  const theme = useTheme();
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer?.files;
    if (files?.length > 0) {
      onUpload(Array.from(files));
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files?.length > 0) {
      onUpload(Array.from(files));
    }
    e.target.value = ''; // Reset input
  };

  return (
    <Box
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      sx={{
        border: `2px dashed ${dragActive ? theme.palette.primary.main : theme.palette.divider}`,
        borderRadius: 2,
        p: 4,
        textAlign: 'center',
        cursor: 'pointer',
        bgcolor: dragActive ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
        transition: 'all 0.2s',
        '&:hover': {
          borderColor: theme.palette.primary.main,
          bgcolor: alpha(theme.palette.primary.main, 0.02)
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      
      {uploading ? (
        <Box>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Uploading...
          </Typography>
          <LinearProgress variant="determinate" value={progress} sx={{ mb: 1 }} />
          <Typography variant="caption" color="text.secondary">
            {progress}% complete
          </Typography>
        </Box>
      ) : (
        <>
          <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>
            Drop files here or click to upload
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Supports images, videos, audio, and documents
          </Typography>
        </>
      )}
    </Box>
  );
};

// Media Card Component
const MediaCard = ({ media, selected, onSelect, onEdit, onDelete, selectionMode }) => {
  const theme = useTheme();
  const isImage = media.media_type === 'image';

  return (
    <Card
      sx={{
        position: 'relative',
        cursor: 'pointer',
        border: selected ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: theme.shadows[4],
          '& .media-overlay': {
            opacity: 1
          }
        }
      }}
      onClick={() => onSelect(media)}
    >
      {isImage ? (
        <CardMedia
          component="img"
          height="150"
          image={media.thumbnail_url || media.file_url}
          alt={media.alt_text || media.filename}
          sx={{ objectFit: 'cover' }}
        />
      ) : (
        <Box
          sx={{
            height: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(theme.palette.grey[500], 0.1)
          }}
        >
          <MediaTypeIcon type={media.media_type} />
        </Box>
      )}
      
      {/* Selection indicator */}
      {selected && (
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            bgcolor: theme.palette.primary.main,
            borderRadius: '50%',
            p: 0.5
          }}
        >
          <SelectedIcon sx={{ color: 'white', fontSize: 16 }} />
        </Box>
      )}

      {/* Hover overlay */}
      <Box
        className="media-overlay"
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          bgcolor: 'rgba(0,0,0,0.7)',
          p: 1,
          opacity: 0,
          transition: 'opacity 0.2s'
        }}
      >
        <Typography variant="caption" sx={{ color: 'white' }} noWrap>
          {media.filename}
        </Typography>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" sx={{ color: 'grey.400' }}>
            {formatFileSize(media.file_size)}
          </Typography>
          {!selectionMode && (
            <Stack direction="row" spacing={0.5}>
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); onEdit(media); }}>
                <EditIcon sx={{ fontSize: 16, color: 'white' }} />
              </IconButton>
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDelete(media); }}>
                <DeleteIcon sx={{ fontSize: 16, color: 'white' }} />
              </IconButton>
            </Stack>
          )}
        </Stack>
      </Box>
    </Card>
  );
};

// Media Details Sidebar
const MediaDetails = ({ media, onClose, onUpdate, onDelete }) => {
  const theme = useTheme();
  const [editData, setEditData] = useState({
    alt_text: media?.alt_text || '',
    caption: media?.caption || ''
  });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (media) {
      setEditData({
        alt_text: media.alt_text || '',
        caption: media.caption || ''
      });
    }
  }, [media]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(media.id, editData);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(media.cdn_url || media.file_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!media) return null;

  return (
    <Box sx={{ width: 350, p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6">Details</Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Stack>

      {/* Preview */}
      {media.media_type === 'image' ? (
        <Box
          component="img"
          src={media.cdn_url || media.file_url}
          alt={media.alt_text}
          sx={{
            width: '100%',
            maxHeight: 200,
            objectFit: 'contain',
            borderRadius: 1,
            bgcolor: alpha(theme.palette.grey[500], 0.1),
            mb: 2
          }}
        />
      ) : (
        <Box
          sx={{
            height: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(theme.palette.grey[500], 0.1),
            borderRadius: 1,
            mb: 2
          }}
        >
          <MediaTypeIcon type={media.media_type} />
        </Box>
      )}

      {/* File Info */}
      <Stack spacing={1} sx={{ mb: 2 }}>
        <Typography variant="subtitle2">{media.filename}</Typography>
        <Typography variant="body2" color="text.secondary">
          {media.mime_type} • {formatFileSize(media.file_size)}
        </Typography>
        {media.width && media.height && (
          <Typography variant="body2" color="text.secondary">
            {media.width} × {media.height} pixels
          </Typography>
        )}
        <Typography variant="body2" color="text.secondary">
          Uploaded: {new Date(media.created_at).toLocaleDateString()}
        </Typography>
      </Stack>

      {/* URL */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>URL</Typography>
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            fullWidth
            value={media.cdn_url || media.file_url}
            InputProps={{ readOnly: true }}
          />
          <Tooltip title={copied ? 'Copied!' : 'Copy URL'}>
            <IconButton onClick={handleCopyUrl}>
              <CopyIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Edit Fields */}
      <Stack spacing={2}>
        <TextField
          label="Alt Text"
          fullWidth
          value={editData.alt_text}
          onChange={(e) => setEditData({ ...editData, alt_text: e.target.value })}
          helperText="Describe the image for accessibility"
        />
        <TextField
          label="Caption"
          fullWidth
          multiline
          rows={2}
          value={editData.caption}
          onChange={(e) => setEditData({ ...editData, caption: e.target.value })}
        />
      </Stack>

      <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saving}
          fullWidth
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button
          variant="outlined"
          color="error"
          onClick={() => onDelete(media)}
        >
          Delete
        </Button>
      </Stack>
    </Box>
  );
};

// Main Media Library Component
const MediaLibrary = ({ 
  open, 
  onClose, 
  onSelect, 
  selectionMode = false,
  multiple = false,
  acceptTypes = null // ['image', 'video', 'audio', 'document']
}) => {
  const theme = useTheme();
  
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [folderFilter, setFolderFilter] = useState('');
  const [folders, setFolders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState([]);
  const [detailsMedia, setDetailsMedia] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [mediaToDelete, setMediaToDelete] = useState(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const response = await blogAdminApi.getMedia({
        page,
        page_size: 24,
        search: search || undefined,
        media_type: typeFilter || undefined,
        folder: folderFilter || undefined
      });
      setMedia(response.media);
      setFolders(response.folders);
      setTotalPages(Math.ceil(response.total / 24));
    } catch (error) {
      console.error('Error fetching media:', error);
      setSnackbar({ open: true, message: 'Failed to load media', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, folderFilter]);

  useEffect(() => {
    // Fetch media when component opens (dialog mode) or when mounted (standalone mode)
    if (open === undefined || open) {
      fetchMedia();
    }
  }, [open, fetchMedia]);

  const handleUpload = async (files) => {
    setUploading(true);
    setUploadProgress(0);
    
    const total = files.length;
    let completed = 0;

    for (const file of files) {
      try {
        const uploaded = await blogAdminApi.uploadMedia(file, folderFilter || undefined);
        setMedia(prev => [uploaded, ...prev]);
        completed++;
        setUploadProgress(Math.round((completed / total) * 100));
      } catch (error) {
        console.error('Upload error:', error);
        setSnackbar({ 
          open: true, 
          message: `Failed to upload ${file.name}`, 
          severity: 'error' 
        });
      }
    }

    setUploading(false);
    setUploadDialogOpen(false);
    setSnackbar({ open: true, message: `${completed} file(s) uploaded`, severity: 'success' });
  };

  const handleSelect = (mediaItem) => {
    if (selectionMode) {
      if (multiple) {
        setSelected(prev => 
          prev.find(m => m.id === mediaItem.id)
            ? prev.filter(m => m.id !== mediaItem.id)
            : [...prev, mediaItem]
        );
      } else {
        setSelected([mediaItem]);
      }
    } else {
      setDetailsMedia(mediaItem);
    }
  };

  const handleConfirmSelection = () => {
    if (onSelect) {
      onSelect(multiple ? selected : selected[0]);
    }
    onClose();
  };

  const handleUpdate = async (mediaId, data) => {
    try {
      const updated = await blogAdminApi.updateMedia(mediaId, data);
      setMedia(prev => prev.map(m => m.id === mediaId ? { ...m, ...updated } : m));
      setSnackbar({ open: true, message: 'Media updated', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update', severity: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!mediaToDelete) return;
    try {
      await blogAdminApi.deleteMedia(mediaToDelete.id);
      setMedia(prev => prev.filter(m => m.id !== mediaToDelete.id));
      setDetailsMedia(null);
      setSnackbar({ open: true, message: 'Media deleted', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to delete', severity: 'error' });
    }
    setDeleteDialogOpen(false);
    setMediaToDelete(null);
  };

  const confirmDelete = (mediaItem) => {
    setMediaToDelete(mediaItem);
    setDeleteDialogOpen(true);
  };

  // Filter media by accepted types
  const filteredMedia = acceptTypes 
    ? media.filter(m => acceptTypes.includes(m.media_type))
    : media;

  const content = (
    <Box sx={{ display: 'flex', height: '100%' }}>
      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Toolbar */}
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
            <Stack direction="row" spacing={2} alignItems="center">
              <TextField
                placeholder="Search media..."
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
                sx={{ width: 250 }}
              />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={typeFilter}
                  label="Type"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="image">Images</MenuItem>
                  <MenuItem value="video">Videos</MenuItem>
                  <MenuItem value="audio">Audio</MenuItem>
                  <MenuItem value="document">Documents</MenuItem>
                </Select>
              </FormControl>
              {folders.length > 0 && (
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Folder</InputLabel>
                  <Select
                    value={folderFilter}
                    label="Folder"
                    onChange={(e) => setFolderFilter(e.target.value)}
                  >
                    <MenuItem value="">All Folders</MenuItem>
                    {folders.map(folder => (
                      <MenuItem key={folder} value={folder}>{folder}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Stack>
            <Button
              variant="contained"
              startIcon={<UploadIcon />}
              onClick={() => setUploadDialogOpen(true)}
            >
              Upload
            </Button>
          </Stack>
        </Box>

        {/* Media Grid */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {loading ? (
            <Grid container spacing={2}>
              {Array.from({ length: 12 }).map((_, i) => (
                <Grid item xs={6} sm={4} md={3} lg={2} key={i}>
                  <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 1 }} />
                </Grid>
              ))}
            </Grid>
          ) : filteredMedia.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <ImageIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No media found
              </Typography>
              <Button
                variant="contained"
                startIcon={<UploadIcon />}
                onClick={() => setUploadDialogOpen(true)}
                sx={{ mt: 2 }}
              >
                Upload Files
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {filteredMedia.map((item) => (
                <Grid item xs={6} sm={4} md={3} lg={2} key={item.id}>
                  <MediaCard
                    media={item}
                    selected={selected.some(s => s.id === item.id)}
                    onSelect={handleSelect}
                    onEdit={(m) => setDetailsMedia(m)}
                    onDelete={confirmDelete}
                    selectionMode={selectionMode}
                  />
                </Grid>
              ))}
            </Grid>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(e, p) => setPage(p)}
                color="primary"
              />
            </Box>
          )}
        </Box>

        {/* Selection Footer */}
        {selectionMode && selected.length > 0 && (
          <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography>
                {selected.length} file{selected.length > 1 ? 's' : ''} selected
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button onClick={() => setSelected([])}>Clear</Button>
                <Button variant="contained" onClick={handleConfirmSelection}>
                  Select
                </Button>
              </Stack>
            </Stack>
          </Box>
        )}
      </Box>

      {/* Details Sidebar */}
      {detailsMedia && !selectionMode && (
        <Box sx={{ borderLeft: `1px solid ${theme.palette.divider}` }}>
          <MediaDetails
            media={detailsMedia}
            onClose={() => setDetailsMedia(null)}
            onUpdate={handleUpdate}
            onDelete={confirmDelete}
          />
        </Box>
      )}

      {/* Upload Dialog */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => !uploading && setUploadDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Upload Files</DialogTitle>
        <DialogContent>
          <UploadDropzone
            onUpload={handleUpload}
            uploading={uploading}
            progress={uploadProgress}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)} disabled={uploading}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Media</DialogTitle>
        <DialogContent>
          Are you sure you want to delete "{mediaToDelete?.filename}"? This cannot be undone.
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

  // If used as a dialog (selectionMode)
  if (selectionMode) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Select Media</Typography>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0, height: '60vh' }}>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  // Standalone page
  return content;
};

export default MediaLibrary;
