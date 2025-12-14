import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Paper,
  Button,
  Stack,
  Alert
} from '@mui/material';
import {
  Cancel as CancelIcon,
  ShoppingCart as CartIcon,
  Home as HomeIcon
} from '@mui/icons-material';

export default function PaymentCancel() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const orderId = searchParams.get('order_id');

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <CancelIcon sx={{ fontSize: 80, color: 'warning.main', mb: 2 }} />
        
        <Typography variant="h4" gutterBottom>
          Payment Cancelled
        </Typography>
        
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Your payment was cancelled. Don't worry, no charges were made.
        </Typography>

        {orderId && (
          <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
            Order #{orderId} has been saved. You can complete the payment later from your cart.
          </Alert>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          If you experienced any issues during checkout, please contact our support team.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
          <Button
            variant="contained"
            size="large"
            startIcon={<CartIcon />}
            onClick={() => navigate('/cart')}
          >
            Return to Cart
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<HomeIcon />}
            onClick={() => navigate('/')}
          >
            Go to Home
          </Button>
        </Stack>

        <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            Need help? <Button size="small" onClick={() => navigate('/support')}>Contact Support</Button>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}
