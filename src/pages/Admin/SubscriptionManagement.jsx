/**
 * Subscription Management Component for Admin Dashboard
 * Allows admins to manage subscription plans and user subscriptions
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Subscriptions as SubscriptionIcon,
  CardMembership as PlanIcon,
  People as PeopleIcon,
  Star as StarIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import { useSnackbar } from '../../contexts/SnackbarContext';
import apiClient from '../../services/apiClient';

const SubscriptionManagement = () => {
  const { showSuccess, showError } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  
  // Data states
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  
  // Dialog states
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form states
  const [planForm, setPlanForm] = useState({
    name: '',
    description: '',
    price: 0,
    billing_cycle: 'monthly',
    features: [],
    all_courses_access: false,
    trial_days: 0,
    is_active: true,
    is_featured: false,
  });
  const [newFeature, setNewFeature] = useState('');

  // Fetch data
  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/subscriptions/plans');
      const data = Array.isArray(response) ? response : (response.data?.plans || response.plans || []);
      setPlans(data);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSubscriptions = useCallback(async () => {
    try {
      const response = await apiClient.get('/subscriptions/admin/all');
      const data = Array.isArray(response) ? response : (response.data?.subscriptions || response.subscriptions || []);
      setSubscriptions(data);
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
      setSubscriptions([]);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
    fetchSubscriptions();
  }, [fetchPlans, fetchSubscriptions]);

  // Plan handlers
  const handleOpenPlanDialog = (plan = null) => {
    if (plan) {
      setIsEditing(true);
      setPlanForm({
        name: plan.name || '',
        description: plan.description || '',
        price: plan.price || 0,
        billing_cycle: plan.billing_interval || plan.billing_cycle || 'monthly',
        features: plan.features || [],
        all_courses_access: plan.access_all_courses || plan.all_courses_access || false,
        trial_days: plan.trial_days || 0,
        is_active: plan.is_active !== false,
        is_featured: plan.is_featured || false,
      });
      setSelectedPlan(plan);
    } else {
      setIsEditing(false);
      setPlanForm({
        name: '',
        description: '',
        price: 0,
        billing_cycle: 'monthly',
        features: [],
        all_courses_access: false,
        trial_days: 0,
        is_active: true,
        is_featured: false,
      });
      setSelectedPlan(null);
    }
    setPlanDialogOpen(true);
  };

  const handleSavePlan = async () => {
    try {
      const payload = {
        ...planForm,
        billing_interval: planForm.billing_cycle,
      };
      
      if (isEditing && selectedPlan) {
        await apiClient.put(`/subscriptions/admin/plans/${selectedPlan.id}`, payload);
        showSuccess('Plan updated successfully!');
      } else {
        await apiClient.post('/subscriptions/admin/plans', payload);
        showSuccess('Plan created successfully!');
      }
      setPlanDialogOpen(false);
      fetchPlans();
    } catch (error) {
      console.error('Failed to save plan:', error);
      showError(error.response?.data?.detail || 'Failed to save plan');
    }
  };

  const handleDeletePlan = async () => {
    try {
      await apiClient.delete(`/subscriptions/admin/plans/${selectedPlan.id}`);
      showSuccess('Plan deleted successfully!');
      setDeleteDialogOpen(false);
      fetchPlans();
    } catch (error) {
      showError('Failed to delete plan');
    }
  };

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setPlanForm({
        ...planForm,
        features: [...planForm.features, newFeature.trim()],
      });
      setNewFeature('');
    }
  };

  const handleRemoveFeature = (index) => {
    const newFeatures = [...planForm.features];
    newFeatures.splice(index, 1);
    setPlanForm({ ...planForm, features: newFeatures });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Render plans tab
  const renderPlansTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Subscription Plans ({plans.length})</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button startIcon={<RefreshIcon />} onClick={fetchPlans} disabled={loading}>
            Refresh
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenPlanDialog()}>
            Add Plan
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : plans.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <PlanIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Plans Yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Create subscription plans to offer recurring access to your courses
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenPlanDialog()}>
              Create Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {plans.map((plan) => (
            <Grid item xs={12} sm={6} md={4} key={plan.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                {plan.is_featured && (
                  <Chip
                    label="Featured"
                    color="primary"
                    size="small"
                    icon={<StarIcon />}
                    sx={{ position: 'absolute', top: 12, right: 12 }}
                  />
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h5" gutterBottom fontWeight={700}>
                    {plan.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                    {plan.description || 'No description'}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="h3" component="span" fontWeight={700}>
                      {formatCurrency(plan.price)}
                    </Typography>
                    <Typography variant="body2" component="span" color="text.secondary">
                      /{plan.billing_interval || plan.billing_cycle || 'month'}
                    </Typography>
                  </Box>
                  
                  {plan.features && plan.features.length > 0 && (
                    <List dense disablePadding>
                      {plan.features.slice(0, 5).map((feature, index) => (
                        <ListItem key={index} disableGutters sx={{ py: 0.5 }}>
                          <CheckIcon color="success" sx={{ fontSize: 18, mr: 1 }} />
                          <ListItemText primary={feature} primaryTypographyProps={{ variant: 'body2' }} />
                        </ListItem>
                      ))}
                      {plan.features.length > 5 && (
                        <Typography variant="caption" color="text.secondary">
                          +{plan.features.length - 5} more features
                        </Typography>
                      )}
                    </List>
                  )}
                  
                  <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                    <Chip
                      label={plan.is_active ? 'Active' : 'Inactive'}
                      size="small"
                      color={plan.is_active ? 'success' : 'default'}
                    />
                    {plan.trial_days > 0 && (
                      <Chip label={`${plan.trial_days} day trial`} size="small" variant="outlined" />
                    )}
                  </Box>
                </CardContent>
                
                <Divider />
                
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" color="text.secondary">
                    {plan.subscriber_count || 0} subscribers
                  </Typography>
                  <Box>
                    <IconButton size="small" onClick={() => handleOpenPlanDialog(plan)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => { setSelectedPlan(plan); setDeleteDialogOpen(true); }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  // Render subscriptions tab
  const renderSubscriptionsTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Active Subscriptions ({subscriptions.length})</Typography>
        <Button startIcon={<RefreshIcon />} onClick={fetchSubscriptions} disabled={loading}>
          Refresh
        </Button>
      </Box>

      {subscriptions.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <SubscriptionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Subscriptions Yet</Typography>
            <Typography color="text.secondary">
              User subscriptions will appear here when they subscribe to a plan
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Plan</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Started</TableCell>
                <TableCell>Expires</TableCell>
                <TableCell>Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subscriptions.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell>{sub.user_email || sub.user_id}</TableCell>
                  <TableCell>
                    <Chip label={sub.plan_name || 'Unknown'} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={sub.status}
                      size="small"
                      color={
                        sub.status === 'active' ? 'success' :
                        sub.status === 'trialing' ? 'info' :
                        sub.status === 'cancelled' ? 'error' : 'default'
                      }
                    />
                  </TableCell>
                  <TableCell>{formatDate(sub.current_period_start || sub.created_at)}</TableCell>
                  <TableCell>{formatDate(sub.current_period_end)}</TableCell>
                  <TableCell>{formatCurrency(sub.price)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );

  return (
    <Box>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab icon={<PlanIcon />} iconPosition="start" label="Plans" />
          <Tab icon={<PeopleIcon />} iconPosition="start" label="Subscriptions" />
        </Tabs>
      </Box>

      {activeTab === 0 && renderPlansTab()}
      {activeTab === 1 && renderSubscriptionsTab()}

      {/* Plan Dialog */}
      <Dialog open={planDialogOpen} onClose={() => setPlanDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Plan Name"
              value={planForm.name}
              onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={planForm.description}
              onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label="Price"
                  type="number"
                  value={planForm.price}
                  onChange={(e) => setPlanForm({ ...planForm, price: parseInt(e.target.value) || 0 })}
                  fullWidth
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Billing Cycle</InputLabel>
                  <Select
                    value={planForm.billing_cycle}
                    label="Billing Cycle"
                    onChange={(e) => setPlanForm({ ...planForm, billing_cycle: e.target.value })}
                  >
                    <MenuItem value="monthly">Monthly</MenuItem>
                    <MenuItem value="quarterly">Quarterly</MenuItem>
                    <MenuItem value="yearly">Yearly</MenuItem>
                    <MenuItem value="lifetime">Lifetime</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <TextField
              label="Trial Days"
              type="number"
              value={planForm.trial_days}
              onChange={(e) => setPlanForm({ ...planForm, trial_days: parseInt(e.target.value) || 0 })}
              fullWidth
            />
            
            {/* Features */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>Features</Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  size="small"
                  placeholder="Add a feature..."
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  fullWidth
                  onKeyPress={(e) => e.key === 'Enter' && handleAddFeature()}
                />
                <Button variant="outlined" onClick={handleAddFeature}>Add</Button>
              </Box>
              <List dense>
                {planForm.features.map((feature, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={feature} />
                    <ListItemSecondaryAction>
                      <IconButton edge="end" size="small" onClick={() => handleRemoveFeature(index)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={planForm.all_courses_access}
                    onChange={(e) => setPlanForm({ ...planForm, all_courses_access: e.target.checked })}
                  />
                }
                label="Access All Courses"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={planForm.is_featured}
                    onChange={(e) => setPlanForm({ ...planForm, is_featured: e.target.checked })}
                  />
                }
                label="Featured"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={planForm.is_active}
                    onChange={(e) => setPlanForm({ ...planForm, is_active: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlanDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePlan} variant="contained">
            {isEditing ? 'Save Changes' : 'Create Plan'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Plan</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{selectedPlan?.name}"? This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeletePlan} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SubscriptionManagement;
