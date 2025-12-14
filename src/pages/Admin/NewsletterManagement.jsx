/**
 * Newsletter Management
 * 
 * Admin interface for managing blog newsletter subscribers and campaigns.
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
  Card,
  CardContent,
  InputAdornment,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  FormControlLabel,
  Switch,
  LinearProgress,
  useTheme,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Email as EmailIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Send as SendIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
  PersonAdd as SubscribeIcon,
  PersonRemove as UnsubscribeIcon
} from '@mui/icons-material';
import { blogAdminApi } from '../../services/api/blogApi';

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Add Subscriber Dialog
const AddSubscriberDialog = ({ open, onAdd, onClose }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email) {
      setError('Email is required');
      return;
    }
    
    setSaving(true);
    setError('');
    try {
      await onAdd({ email, name: name || undefined });
      setEmail('');
      setName('');
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add subscriber');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Subscriber</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
          <TextField
            label="Name (optional)"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>Cancel</Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={!email || saving}
        >
          {saving ? 'Adding...' : 'Add Subscriber'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Send Newsletter Dialog
const SendNewsletterDialog = ({ open, subscriberCount, onSend, onClose }) => {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [testSending, setTestSending] = useState(false);

  const handleSendTest = async () => {
    if (!testEmail || !subject || !content) return;
    setTestSending(true);
    try {
      await onSend({ subject, content, test_email: testEmail });
    } finally {
      setTestSending(false);
    }
  };

  const handleSend = async () => {
    if (!subject || !content) return;
    setSending(true);
    try {
      await onSend({ subject, content });
      setSubject('');
      setContent('');
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Send Newsletter</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <Alert severity="info">
            This will send to {subscriberCount} active subscriber{subscriberCount !== 1 ? 's' : ''}
          </Alert>
          
          <TextField
            label="Subject"
            fullWidth
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          
          <TextField
            label="Content"
            fullWidth
            multiline
            rows={10}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            helperText="You can use Markdown for formatting"
          />

          <Stack direction="row" spacing={2} alignItems="flex-end">
            <TextField
              label="Test Email"
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              sx={{ flex: 1 }}
              size="small"
            />
            <Button
              variant="outlined"
              onClick={handleSendTest}
              disabled={!testEmail || !subject || !content || testSending}
            >
              {testSending ? 'Sending...' : 'Send Test'}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={sending}>Cancel</Button>
        <Button 
          onClick={handleSend} 
          variant="contained"
          color="primary"
          startIcon={<SendIcon />}
          disabled={!subject || !content || sending}
        >
          {sending ? 'Sending...' : `Send to ${subscriberCount} Subscribers`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Main Component
const NewsletterManagement = () => {
  const theme = useTheme();
  
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [selected, setSelected] = useState([]);
  const [showActive, setShowActive] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await blogAdminApi.getSubscribers({
        page: page + 1,
        page_size: rowsPerPage,
        search: search || undefined,
        is_active: showActive ? true : undefined
      });
      setSubscribers(response.subscribers);
      setTotalCount(response.total);
    } catch (error) {
      console.error('Error fetching subscribers:', error);
      setSnackbar({ open: true, message: 'Failed to load subscribers', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, showActive]);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  const handleAdd = async (data) => {
    const added = await blogAdminApi.addSubscriber(data);
    setSubscribers(prev => [added, ...prev]);
    setTotalCount(prev => prev + 1);
    setSnackbar({ open: true, message: 'Subscriber added', severity: 'success' });
  };

  const handleToggleStatus = async (subscriber) => {
    try {
      const updated = await blogAdminApi.updateSubscriber(subscriber.id, {
        is_active: !subscriber.is_active
      });
      setSubscribers(prev => prev.map(s => 
        s.id === subscriber.id ? { ...s, ...updated } : s
      ));
      setSnackbar({ 
        open: true, 
        message: updated.is_active ? 'Subscriber activated' : 'Subscriber deactivated', 
        severity: 'success' 
      });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update subscriber', severity: 'error' });
    }
  };

  const handleDelete = async () => {
    try {
      await Promise.all(selected.map(id => blogAdminApi.deleteSubscriber(id)));
      setSubscribers(prev => prev.filter(s => !selected.includes(s.id)));
      setTotalCount(prev => prev - selected.length);
      setSelected([]);
      setSnackbar({ 
        open: true, 
        message: `${selected.length} subscriber(s) deleted`, 
        severity: 'success' 
      });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to delete subscribers', severity: 'error' });
    }
    setDeleteDialogOpen(false);
  };

  const handleExport = async () => {
    try {
      const blob = await blogAdminApi.exportSubscribers();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'subscribers.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      setSnackbar({ open: true, message: 'Subscribers exported', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to export', severity: 'error' });
    }
  };

  const handleSendNewsletter = async (data) => {
    try {
      await blogAdminApi.sendNewsletter(data);
      setSnackbar({ 
        open: true, 
        message: data.test_email ? 'Test email sent' : 'Newsletter sent', 
        severity: 'success' 
      });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to send newsletter', severity: 'error' });
      throw error;
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelected(subscribers.map(s => s.id));
    } else {
      setSelected([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelected(prev => 
      prev.includes(id) 
        ? prev.filter(x => x !== id)
        : [...prev, id]
    );
  };

  // Stats
  const activeCount = subscribers.filter(s => s.is_active).length;

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="body2" color="text.secondary">
            Manage subscribers and send newsletters
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
          >
            Export
          </Button>
          <Button
            variant="outlined"
            startIcon={<SendIcon />}
            onClick={() => setSendDialogOpen(true)}
            disabled={activeCount === 0}
          >
            Send Newsletter
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddDialogOpen(true)}
          >
            Add Subscriber
          </Button>
        </Stack>
      </Stack>

      {/* Stats Cards */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1}>
              <EmailIcon color="primary" />
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                  {totalCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Subscribers
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1}>
              <ActiveIcon color="success" />
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                  {activeCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 150 }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1}>
              <InactiveIcon color="error" />
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                  {subscribers.filter(s => !s.is_active).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Unsubscribed
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      {/* Toolbar */}
      <Paper sx={{ p: 2, mb: 2, borderRadius: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              placeholder="Search subscribers..."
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
              sx={{ width: 300 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={showActive}
                  onChange={(e) => setShowActive(e.target.checked)}
                />
              }
              label="Active only"
            />
          </Stack>
          {selected.length > 0 && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {selected.length} selected
              </Typography>
              <Button
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteDialogOpen(true)}
              >
                Delete
              </Button>
            </Stack>
          )}
        </Stack>
      </Paper>

      {/* Subscribers Table */}
      <Paper sx={{ borderRadius: 2 }}>
        {loading ? (
          <Box sx={{ p: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={50} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : subscribers.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <EmailIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No subscribers yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Add subscribers or wait for signups from the blog
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>
              Add Subscriber
            </Button>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={selected.length > 0 && selected.length < subscribers.length}
                        checked={subscribers.length > 0 && selected.length === subscribers.length}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Subscribed</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subscribers.map((subscriber) => (
                    <TableRow 
                      key={subscriber.id}
                      hover
                      selected={selected.includes(subscriber.id)}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selected.includes(subscriber.id)}
                          onChange={() => handleSelectOne(subscriber.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{subscriber.email}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {subscriber.name || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={subscriber.is_active ? <ActiveIcon /> : <InactiveIcon />}
                          label={subscriber.is_active ? 'Active' : 'Inactive'}
                          size="small"
                          color={subscriber.is_active ? 'success' : 'default'}
                          variant={subscriber.is_active ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(subscriber.created_at)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Tooltip title={subscriber.is_active ? 'Deactivate' : 'Activate'}>
                            <IconButton 
                              size="small" 
                              onClick={() => handleToggleStatus(subscriber)}
                            >
                              {subscriber.is_active ? (
                                <UnsubscribeIcon fontSize="small" />
                              ) : (
                                <SubscribeIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => {
                              setSelected([subscriber.id]);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50, 100]}
            />
          </>
        )}
      </Paper>

      {/* Add Dialog */}
      <AddSubscriberDialog
        open={addDialogOpen}
        onAdd={handleAdd}
        onClose={() => setAddDialogOpen(false)}
      />

      {/* Send Newsletter Dialog */}
      <SendNewsletterDialog
        open={sendDialogOpen}
        subscriberCount={activeCount}
        onSend={handleSendNewsletter}
        onClose={() => setSendDialogOpen(false)}
      />

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Subscriber{selected.length > 1 ? 's' : ''}</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete {selected.length} subscriber{selected.length > 1 ? 's' : ''}?
          </Typography>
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

export default NewsletterManagement;
