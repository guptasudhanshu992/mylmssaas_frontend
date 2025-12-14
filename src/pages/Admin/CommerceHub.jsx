/**
 * Commerce Hub - Unified commerce management interface
 * Combines: Orders/Payments, Reviews
 */

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Grid,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  CircularProgress,
  Rating,
  Avatar,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import StarIcon from '@mui/icons-material/Star';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import FlagIcon from '@mui/icons-material/Flag';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

// Import existing components
import PaymentManagement from './PaymentManagement';

const CommerceHub = ({ section = 'orders' }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { showSuccess, showError } = useSnackbar();
  
  // Map section prop to activeTab index
  const getSectionIndex = (sectionId) => {
    switch (sectionId) {
      case 'orders': return 0;
      case 'reviews': return 1;
      default: return 0;
    }
  };
  
  const [activeTab, setActiveTab] = useState(getSectionIndex(section));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewFilter, setReviewFilter] = useState('pending');
  const [selectedReview, setSelectedReview] = useState(null);
  const [reviewActionOpen, setReviewActionOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  // Update activeTab when section prop changes
  useEffect(() => {
    setActiveTab(getSectionIndex(section));
  }, [section]);

  // Fetch data based on active tab
  useEffect(() => {
    console.log('CommerceHub: activeTab changed to', activeTab, 'section prop:', section);
    if (activeTab === 1) {
      console.log('CommerceHub: Fetching reviews...');
      fetchReviews();
    }
  }, [activeTab, reviewFilter]);



  const fetchReviews = async () => {
    setLoading(true);
    try {
      let endpoint = '/reviews/admin/pending';
      if (reviewFilter === 'flagged') {
        endpoint = '/reviews/admin/flagged';
      } else if (reviewFilter === 'all') {
        endpoint = '/reviews/admin/all';
      }
      
      const response = await apiClient.get(endpoint);
      const data = response.data || response;
      setReviews(Array.isArray(data) ? data : data.reviews || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
      // Don't show error if endpoint doesn't exist yet
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  // ============ Reviews Functions ============
  const handleReviewAction = async () => {
    if (!selectedReview || !reviewAction) return;

    try {
      let endpoint = '';

      switch (reviewAction) {
        case 'approve':
          endpoint = `/reviews/admin/${selectedReview.id}/approve`;
          break;
        case 'reject':
          endpoint = `/reviews/admin/${selectedReview.id}/reject`;
          break;
        case 'feature':
          endpoint = `/reviews/admin/${selectedReview.id}/feature`;
          break;
        default:
          return;
      }

      await apiClient.post(endpoint, reviewAction === 'reject' ? { reason: rejectReason } : {});
      showSuccess(`Review ${reviewAction}d successfully!`);
      setReviewActionOpen(false);
      resetReviewAction();
      fetchReviews();
    } catch (err) {
      showError(err.response?.data?.detail || `Failed to ${reviewAction} review`);
    }
  };

  const openReviewAction = (review, action) => {
    setSelectedReview(review);
    setReviewAction(action);
    setReviewActionOpen(true);
  };

  const resetReviewAction = () => {
    setSelectedReview(null);
    setReviewAction('');
    setRejectReason('');
  };



  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" fontWeight={700}>
          {activeTab === 0 ? 'Payment Management' : 'Reviews & Feedback'}
        </Typography>
        {activeTab === 1 && (
          <Button
            startIcon={<RefreshIcon />}
            variant="outlined"
            onClick={fetchReviews}
            disabled={loading}
          >
            Refresh
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Orders Section - Uses existing PaymentManagement */}
      {activeTab === 0 && (
        <Box sx={{ pt: 3 }}>
        <PaymentManagement />
        </Box>
      )}

      {/* Reviews Section */}
      {activeTab === 1 && (
        <Box sx={{ pt: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* Filter */}
            <Box sx={{ mb: 3 }}>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Filter Reviews</InputLabel>
                <Select
                  value={reviewFilter}
                  label="Filter Reviews"
                  onChange={(e) => setReviewFilter(e.target.value)}
                >
                  <MenuItem value="pending">Pending Approval</MenuItem>
                  <MenuItem value="flagged">Flagged</MenuItem>
                  <MenuItem value="all">All Reviews</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Reviews Table */}
            <Card>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Course</TableCell>
                      <TableCell>Rating</TableCell>
                      <TableCell>Review</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reviews.map((review) => (
                      <TableRow key={review.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 32, height: 32 }}>
                              {review.user?.full_name?.[0] || 'U'}
                            </Avatar>
                            <Typography variant="body2">
                              {review.user?.full_name || review.user?.email || 'Unknown'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {review.course?.title || 'Unknown Course'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Rating value={review.rating} readOnly size="small" />
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              maxWidth: 250,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {review.comment || 'No comment'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={review.status || 'pending'}
                            size="small"
                            color={
                              review.status === 'approved'
                                ? 'success'
                                : review.status === 'rejected'
                                ? 'error'
                                : review.is_flagged
                                ? 'warning'
                                : 'default'
                            }
                            icon={review.is_flagged ? <FlagIcon /> : undefined}
                          />
                          {review.is_featured && (
                            <Chip
                              label="Featured"
                              size="small"
                              color="primary"
                              sx={{ ml: 0.5 }}
                            />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {review.status !== 'approved' && (
                            <Tooltip title="Approve">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => openReviewAction(review, 'approve')}
                              >
                                <CheckCircleIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {review.status !== 'rejected' && (
                            <Tooltip title="Reject">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => openReviewAction(review, 'reject')}
                              >
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {!review.is_featured && review.status === 'approved' && (
                            <Tooltip title="Feature">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => openReviewAction(review, 'feature')}
                              >
                                <StarIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {reviews.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">
                            No {reviewFilter === 'pending' ? 'pending' : reviewFilter === 'flagged' ? 'flagged' : ''} reviews found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </>
        )}
        </Box>
      )}

      {/* Review Action Dialog */}
      <Dialog open={reviewActionOpen} onClose={() => setReviewActionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {reviewAction === 'approve' && 'Approve Review'}
          {reviewAction === 'reject' && 'Reject Review'}
          {reviewAction === 'feature' && 'Feature Review'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {selectedReview && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Review by {selectedReview.user?.full_name || 'Unknown'}
                </Typography>
                <Rating value={selectedReview.rating} readOnly size="small" />
                <Typography variant="body2" sx={{ mt: 1 }}>
                  "{selectedReview.comment}"
                </Typography>
              </Box>
            )}

            {reviewAction === 'approve' && (
              <Typography>Are you sure you want to approve this review?</Typography>
            )}

            {reviewAction === 'reject' && (
              <TextField
                label="Rejection Reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                fullWidth
                multiline
                rows={2}
                sx={{ mt: 2 }}
              />
            )}

            {reviewAction === 'feature' && (
              <Typography>
                This review will be highlighted on the course page. Continue?
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewActionOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color={reviewAction === 'reject' ? 'error' : 'success'}
            onClick={handleReviewAction}
          >
            {reviewAction === 'approve' && 'Approve'}
            {reviewAction === 'reject' && 'Reject'}
            {reviewAction === 'feature' && 'Feature'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommerceHub;
