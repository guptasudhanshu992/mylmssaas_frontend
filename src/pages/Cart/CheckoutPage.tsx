import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Card,
  CardActionArea,
  Button,
  Divider,
  Alert,
  CircularProgress,
  Stack,
  List,
  ListItem,
  ListItemText,
  Stepper,
  Step,
  StepLabel,
  Collapse,
  IconButton,
  Chip,
  Skeleton
} from '@mui/material';
import {
  CreditCard as CardIcon,
  CheckCircle as CheckIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Payment as PaymentIcon,
  AccountBalance as BankIcon
} from '@mui/icons-material';
import { courseService, Cart } from '@/services/api/courseService';
import apiClient from '@/services/apiClient';

// Payment gateway icons (using text/emoji as fallback)
const GatewayIcons: Record<string, React.ReactNode> = {
  razorpay: <PaymentIcon sx={{ fontSize: 40, color: '#3395FF' }} />,
  stripe: <CardIcon sx={{ fontSize: 40, color: '#635BFF' }} />,
  paypal: <BankIcon sx={{ fontSize: 40, color: '#003087' }} />
};

interface PaymentGateway {
  id: string;
  name: string;
  supports_subscription: boolean;
  supported_currencies: string[];
  logo?: string;
}

const steps = ['Review Order', 'Select Payment', 'Confirmation'];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [gatewaysLoading, setGatewaysLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedGateway, setSelectedGateway] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [orderSummaryExpanded, setOrderSummaryExpanded] = useState(true);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [availableGateways, setAvailableGateways] = useState<PaymentGateway[]>([]);

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const response = await courseService.getCart();
      const cartData = response?.data || response;
      
      if (cartData && cartData.items && cartData.items.length > 0) {
        setCart(cartData as Cart);
      } else {
        navigate('/cart');
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const loadAvailableGateways = useCallback(async () => {
    setGatewaysLoading(true);
    try {
      const response = await apiClient.get('/payments/gateways');
      const gateways = response?.data?.gateways || response?.gateways || [];
      setAvailableGateways(gateways);
      
      // Auto-select first gateway if available
      if (gateways.length > 0) {
        setSelectedGateway(gateways[0].id);
      }
    } catch (error) {
      console.error('Failed to load payment gateways:', error);
      // Set default options if API fails
      setAvailableGateways([]);
    } finally {
      setGatewaysLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
    loadAvailableGateways();
  }, [loadCart, loadAvailableGateways]);

  // Card details are now collected on the payment gateway's checkout page
  // No card form is needed in our checkout flow

  const handleProceedToPaymentMethod = () => {
    setActiveStep(1);
  };

  const handleSelectGateway = (gatewayId: string) => {
    setSelectedGateway(gatewayId);
    setError('');
  };

  const handleProceedToPaymentDetails = async () => {
    if (!selectedGateway) {
      setError('Please select a payment method');
      return;
    }
    
    // For redirect-based gateways (Stripe, PayPal), proceed directly to payment
    // No need for Step 2 (card details) as gateway handles that
    await handleSubmitPayment();
  };

  const handleSubmitPayment = async () => {
    setError('');
    
    setProcessing(true);
    
    try {
      const response = await courseService.checkout({
        billing_name: 'Customer', // Name collected on gateway checkout page
        billing_email: '',
        payment_method: selectedGateway
      });
      
      const data = response.data || response;
      
      if (data && data.order_id) {
        setOrderId(data.order_id);
        
        // Check for checkout URL (Stripe, PayPal redirect flow)
        const checkoutUrl = data.checkout_url || data.gateway_data?.checkout_url || data.gateway_data?.approval_url;
        
        if (checkoutUrl) {
          // Redirect to payment gateway's checkout page
          window.location.href = checkoutUrl;
          return;
        }
        
        // For Razorpay - use their SDK popup
        if (selectedGateway === 'razorpay' && data.gateway_data?.order_id) {
          const gatewayData = data.gateway_data;
          
          // Load Razorpay script if not loaded
          if (!(window as any).Razorpay) {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            document.body.appendChild(script);
            await new Promise(resolve => script.onload = resolve);
          }
          
          const options = {
            key: gatewayData.key_id,
            amount: gatewayData.amount,
            currency: gatewayData.currency || 'INR',
            name: gatewayData.name || 'LMS Platform',
            description: gatewayData.description || `Order #${data.order_id}`,
            order_id: gatewayData.order_id,
            handler: async function (response: any) {
              // Payment successful - redirect to success page
              const params = new URLSearchParams({
                razorpay: 'true',
                order_id: String(data.order_id),
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              });
              window.location.href = `/payment/success?${params.toString()}`;
            },
            modal: {
              ondismiss: function() {
                setProcessing(false);
                setError('Payment was cancelled');
              }
            },
            prefill: gatewayData.prefill || {},
            theme: {
              color: '#3399cc'
            }
          };
          
          const rzp = new (window as any).Razorpay(options);
          rzp.open();
          return;
        }
        
        // Fallback - show success step (for development/testing)
        setActiveStep(2);
        setProcessing(false);
      } else {
        setError('Failed to create order');
        setProcessing(false);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error?.response?.data?.detail || 'Failed to process payment');
      setProcessing(false);
    }
  };

  const handleGoToCourses = () => {
    navigate('/dashboard');
  };

  const handleBack = () => {
    setActiveStep(prev => Math.max(0, prev - 1));
    setError('');
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning">
          Your cart is empty. <Button onClick={() => navigate('/cart')}>Go to Cart</Button>
        </Alert>
      </Container>
    );
  }

  const renderReviewOrder = () => (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Review Your Order
      </Typography>
      
      <List>
        {cart?.items.map((item) => (
          <ListItem key={item.id} sx={{ py: 2 }}>
            <ListItemText
              primary={item.item_name || item.course?.title || 'Course'}
              secondary={`By ${item.course?.instructor_name || 'Instructor'}`}
            />
            <Typography variant="h6">
              ${item.discounted_price || item.original_price}
            </Typography>
          </ListItem>
        ))}
      </List>
      
      <Divider sx={{ my: 2 }} />
      
      <Button
        fullWidth
        variant="contained"
        size="large"
        onClick={handleProceedToPaymentMethod}
      >
        Proceed to Payment
      </Button>
    </Paper>
  );

  const renderPaymentMethodSelection = () => (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Choose Payment Method
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Select your preferred payment provider
      </Typography>

      {gatewaysLoading ? (
        <Grid container spacing={2}>
          {[1, 2, 3].map((i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <>
          {/* Payment Gateways */}
          {availableGateways.length > 0 && (
            <Box>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
                Pay with Payment Gateway
              </Typography>
              <Grid container spacing={2}>
                {availableGateways.map((gateway) => (
                  <Grid item xs={12} sm={6} md={4} key={gateway.id}>
                    <Card
                      variant={selectedGateway === gateway.id && paymentMethod !== 'wallet' ? 'outlined' : 'elevation'}
                      sx={{
                        height: '100%',
                        border: selectedGateway === gateway.id && paymentMethod !== 'wallet' ? 2 : 1,
                        borderColor: selectedGateway === gateway.id && paymentMethod !== 'wallet' ? 'primary.main' : 'divider',
                        transition: 'all 0.2s',
                        '&:hover': {
                          borderColor: 'primary.light',
                          boxShadow: 2
                        }
                      }}
                    >
                      <CardActionArea
                        onClick={() => {
                          handleSelectGateway(gateway.id);
                          setPaymentMethod('card');
                        }}
                        sx={{ 
                          height: '100%',
                          p: 2,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 1
                        }}
                      >
                        <Box sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          bgcolor: 'grey.100',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {GatewayIcons[gateway.id] || <PaymentIcon sx={{ fontSize: 40 }} />}
                        </Box>
                        <Typography variant="subtitle1" fontWeight="medium" textAlign="center">
                          {gateway.name}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center' }}>
                          {gateway.supported_currencies.slice(0, 3).map((currency) => (
                            <Chip
                              key={currency}
                              label={currency}
                              size="small"
                              variant="outlined"
                              sx={{ fontSize: '0.7rem', height: 20 }}
                            />
                          ))}
                        </Box>
                        {selectedGateway === gateway.id && (
                          <CheckIcon color="primary" sx={{ position: 'absolute', top: 8, right: 8 }} />
                        )}
                      </CardActionArea>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {availableGateways.length === 0 && (
            <Alert severity="info">
              No payment methods are currently available. Please contact support.
            </Alert>
          )}
        </>
      )}
      
      <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
        <Button variant="outlined" onClick={handleBack} disabled={processing}>
          Back
        </Button>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleProceedToPaymentDetails}
          disabled={!selectedGateway || processing}
          startIcon={processing ? <CircularProgress size={20} color="inherit" /> : undefined}
        >
          {processing ? 'Processing...' : 'Checkout'}
        </Button>
      </Box>
    </Paper>
  );

  const renderConfirmation = () => (
    <Paper sx={{ p: 4, textAlign: 'center' }}>
      <CheckIcon color="success" sx={{ fontSize: 80, mb: 2 }} />
      
      <Typography variant="h4" gutterBottom>
        Payment Successful!
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Thank you for your purchase. You now have access to your courses.
      </Typography>
      
      {orderId && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Order ID: #{orderId}
        </Typography>
      )}
      
      <Alert severity="success" sx={{ mb: 3, textAlign: 'left' }}>
        <Typography variant="subtitle2" gutterBottom>
          What's next?
        </Typography>
        <List dense disablePadding>
          <ListItem disableGutters>
            • Your courses are now available in your dashboard
          </ListItem>
          <ListItem disableGutters>
            • Start learning right away!
          </ListItem>
          <ListItem disableGutters>
            • A receipt has been sent to your email
          </ListItem>
        </List>
      </Alert>
      
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button
          variant="contained"
          size="large"
          onClick={handleGoToCourses}
        >
          Go to My Courses
        </Button>
        <Button
          variant="outlined"
          size="large"
          onClick={() => navigate('/courses')}
        >
          Browse More Courses
        </Button>
      </Stack>
    </Paper>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Checkout
      </Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          {activeStep === 0 && renderReviewOrder()}
          {activeStep === 1 && renderPaymentMethodSelection()}
          {activeStep === 2 && renderConfirmation()}
        </Grid>

        {/* Order Summary Sidebar */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: 'sticky', top: 80 }}>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              onClick={() => setOrderSummaryExpanded(!orderSummaryExpanded)}
            >
              <Typography variant="h6">
                Order Summary
              </Typography>
              <IconButton size="small">
                {orderSummaryExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>
            
            <Collapse in={orderSummaryExpanded}>
              <List dense sx={{ mt: 1 }}>
                {cart?.items.map((item) => (
                  <ListItem key={item.id} disableGutters>
                    <ListItemText
                      primary={item.item_name || item.course?.title || 'Course'}
                      primaryTypographyProps={{
                        variant: 'body2',
                        noWrap: true
                      }}
                    />
                    <Typography variant="body2" fontWeight="medium">
                      ${item.discounted_price || item.original_price}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Collapse>
            
            <Divider sx={{ my: 2 }} />
            
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Subtotal:</Typography>
                <Typography>${cart?.subtotal?.toFixed(2)}</Typography>
              </Box>
              
              {cart?.discount ? (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="success.main">Discount:</Typography>
                  <Typography color="success.main">-${cart.discount.toFixed(2)}</Typography>
                </Box>
              ) : null}
              
              <Divider />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Total:</Typography>
                <Typography variant="h6">${cart?.total?.toFixed(2)}</Typography>
              </Box>
            </Stack>
            
            {selectedGateway && activeStep >= 1 && (
              <Box sx={{ mt: 2, p: 1.5, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Payment Method:
                </Typography>
                <Typography variant="body2" fontWeight="medium">
                  {availableGateways.find(g => g.id === selectedGateway)?.name || selectedGateway}
                </Typography>
              </Box>
            )}
            
            <Alert severity="info" sx={{ mt: 3 }} icon={false}>
              <Typography variant="caption">
                By completing your purchase you agree to these Terms of Service.
              </Typography>
            </Alert>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
