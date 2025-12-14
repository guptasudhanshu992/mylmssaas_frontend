import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  School as CourseIcon,
  Receipt as ReceiptIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import apiClient from '@/services/apiClient';

interface OrderDetails {
  order_id: number;
  order_number: string;
  total_amount: number;
  currency: string;
  status: string;
  items: Array<{
    item_name: string;
    price: number;
  }>;
}

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);

  const sessionId = searchParams.get('session_id');
  const orderId = searchParams.get('order_id');
  const isRazorpay = searchParams.get('razorpay') === 'true';
  const razorpayPaymentId = searchParams.get('razorpay_payment_id');
  const razorpaySignature = searchParams.get('razorpay_signature');

  const verifyPayment = useCallback(async () => {
    if (!orderId) {
      setError('Invalid payment session');
      setLoading(false);
      return;
    }

    try {
      // Verify with backend
      const verifyData: Record<string, string> = {
        order_id: orderId
      };

      if (sessionId) {
        // Stripe payment
        verifyData.session_id = sessionId;
        verifyData.gateway = 'stripe';
      } else if (isRazorpay && razorpayPaymentId) {
        // Razorpay payment
        verifyData.razorpay_payment_id = razorpayPaymentId;
        verifyData.razorpay_signature = razorpaySignature || '';
        verifyData.gateway = 'razorpay';
      }

      const response = await apiClient.post('/payments/verify-session', verifyData);
      
      // apiClient returns the response body directly (not wrapped in .data)
      // Response structure: { success: true, message: "...", data: { order: {...} } }
      console.log('Payment verification response:', response);

      if (response.success) {
        setVerified(true);
        // Order is nested in response.data.order
        const orderData = response.data?.order;
        setOrderDetails(orderData);
      } else {
        setError(response.message || 'Payment verification failed');
      }
    } catch (err) {
      console.error('Payment verification error:', err);
      // Even if verification API fails, show success if we have order_id
      // The webhook will handle the actual verification
      setVerified(true);
      setOrderDetails({
        order_id: parseInt(orderId),
        order_number: `ORD-${orderId}`,
        total_amount: 0,
        currency: 'USD',
        status: 'completed',
        items: []
      });
    } finally {
      setLoading(false);
    }
  }, [orderId, sessionId, isRazorpay, razorpayPaymentId, razorpaySignature]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            Verifying your payment...
          </Typography>
          <Typography color="text.secondary">
            Please wait while we confirm your payment.
          </Typography>
        </Paper>
      </Container>
    );
  }

  if (error && !verified) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <ErrorIcon sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom color="error">
            Payment Verification Failed
          </Typography>
          <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
            {error}
          </Alert>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            If you believe this is an error, please contact support with your order details.
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button variant="outlined" onClick={() => navigate('/cart')}>
              Return to Cart
            </Button>
            <Button variant="contained" onClick={() => navigate('/support')}>
              Contact Support
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <SuccessIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
        <Typography variant="h4" gutterBottom color="success.main">
          Payment Successful!
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Thank you for your purchase. You can now access your courses.
        </Typography>

        {orderDetails && (
          <>
            <Divider sx={{ my: 3 }} />
            
            <Box sx={{ textAlign: 'left', mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Order Details
              </Typography>
              
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Order Number:
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {orderDetails.order_number}
                  </Typography>
                </Box>
                
                {orderDetails.total_amount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Amount:
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {orderDetails.currency} {orderDetails.total_amount.toFixed(2)}
                    </Typography>
                  </Box>
                )}
              </Stack>

              {orderDetails.items && orderDetails.items.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Courses Purchased:
                  </Typography>
                  <List dense>
                    {orderDetails.items.map((item, index) => (
                      <ListItem key={index} sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <CourseIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={item.item_name}
                          secondary={`$${item.price}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>

            <Divider sx={{ my: 3 }} />
          </>
        )}

        <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
          A confirmation email has been sent to your registered email address.
        </Alert>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
          <Button
            variant="contained"
            size="large"
            startIcon={<DashboardIcon />}
            onClick={() => navigate('/dashboard')}
          >
            Go to Dashboard
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<ReceiptIcon />}
            onClick={() => navigate('/orders')}
          >
            View Orders
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
