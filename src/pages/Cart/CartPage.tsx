import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Card,
  CardMedia,
  CardContent,
  Button,
  Divider,
  TextField,
  Skeleton,
  Stack,
  Rating,
  Chip,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Delete as DeleteIcon,
  ShoppingCart as CartIcon,
  Favorite as FavoriteIcon,
  ArrowForward as ArrowForwardIcon,
  LocalOffer as CouponIcon
} from '@mui/icons-material';
import { useCartStore } from '@/store/cartStore';

export default function CartPage() {
  const navigate = useNavigate();
  const { 
    cart, 
    wishlist, 
    loading, 
    fetchCart, 
    fetchWishlist, 
    removeFromCart, 
    clearCart,
    applyCoupon,
    removeCoupon,
    addToWishlist,
    moveToCart
  } = useCartStore();
  
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  const handleRemoveFromCart = async (itemId: number) => {
    await removeFromCart(itemId);
    setSnackbar({ open: true, message: 'Item removed from cart', severity: 'success' });
  };

  const handleClearCart = async () => {
    await clearCart();
    setSnackbar({ open: true, message: 'Cart cleared', severity: 'success' });
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    setCouponLoading(true);
    setCouponError('');
    
    const result = await applyCoupon(couponCode);
    if (!result.success) {
      setCouponError(result.error || 'Invalid coupon code');
    } else {
      setSnackbar({ open: true, message: 'Coupon applied!', severity: 'success' });
    }
    setCouponLoading(false);
  };

  const handleRemoveCoupon = async () => {
    await removeCoupon();
    setCouponCode('');
    setSnackbar({ open: true, message: 'Coupon removed', severity: 'success' });
  };

  const handleMoveToWishlist = async (courseId: number, itemId: number) => {
    await addToWishlist(courseId);
    await removeFromCart(itemId);
    setSnackbar({ open: true, message: 'Moved to wishlist', severity: 'success' });
  };

  const handleAddToCartFromWishlist = async (courseId: number) => {
    await moveToCart(courseId);
    setSnackbar({ open: true, message: 'Added to cart', severity: 'success' });
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (loading && !cart) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>Shopping Cart</Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            {[1, 2].map(i => (
              <Paper key={i} sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Skeleton variant="rectangular" width={120} height={80} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" height={32} />
                    <Skeleton variant="text" width="60%" />
                    <Skeleton variant="text" width="40%" />
                  </Box>
                </Box>
              </Paper>
            ))}
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rectangular" height={300} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  const cartItems = cart?.items || [];
  const hasItems = cartItems.length > 0;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Shopping Cart
        {hasItems && (
          <Typography component="span" variant="body1" color="text.secondary" sx={{ ml: 2 }}>
            {cartItems.length} course{cartItems.length > 1 ? 's' : ''} in cart
          </Typography>
        )}
      </Typography>

      {!hasItems ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Your cart is empty
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Keep shopping to find a course!
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/courses')}
          >
            Keep Shopping
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {/* Cart Items */}
          <Grid item xs={12} md={8}>
            {cartItems.map((item) => (
              <Card key={item.id} sx={{ display: 'flex', mb: 2 }}>
                <CardMedia
                  component="img"
                  sx={{ width: 160, cursor: 'pointer' }}
                  image={item.course?.thumbnail_url || '/placeholder-course.jpg'}
                  alt={item.course?.title || 'Course'}
                  onClick={() => navigate(`/courses/${item.course?.slug}`)}
                />
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                        onClick={() => navigate(`/courses/${item.course?.slug}`)}
                      >
                        {item.course?.title || 'Course Title'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        By {item.course?.instructor_name || 'Instructor'}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <Rating value={item.course?.average_rating || 0} size="small" readOnly precision={0.5} />
                        <Typography variant="caption" color="text.secondary">
                          ({item.course?.total_reviews || 0})
                        </Typography>
                      </Box>
                      <Box sx={{ mt: 1 }}>
                        <Chip label={item.course?.level || 'All Levels'} size="small" sx={{ textTransform: 'capitalize' }} />
                        <Chip label={`${item.course?.duration_hours || 0}h`} size="small" sx={{ ml: 0.5 }} />
                      </Box>
                    </Box>
                    
                    <Box sx={{ textAlign: 'right' }}>
                      {item.discounted_price && item.discounted_price < item.original_price ? (
                        <>
                          <Typography variant="h6" color="primary">
                            ${item.discounted_price}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textDecoration: 'line-through' }}
                          >
                            ${item.original_price}
                          </Typography>
                        </>
                      ) : (
                        <Typography variant="h6">
                          ${item.original_price}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  
                  <Box sx={{ mt: 'auto', pt: 2, display: 'flex', gap: 2 }}>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleRemoveFromCart(item.id)}
                    >
                      Remove
                    </Button>
                    <Button
                      size="small"
                      startIcon={<FavoriteIcon />}
                      onClick={() => item.course_id && handleMoveToWishlist(item.course_id, item.id)}
                    >
                      Save for Later
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            ))}
            
            <Button
              variant="text"
              color="error"
              onClick={handleClearCart}
              sx={{ mt: 1 }}
            >
              Clear Cart
            </Button>
          </Grid>

          {/* Order Summary */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, position: 'sticky', top: 80 }}>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Subtotal:</Typography>
                  <Typography>${cart?.subtotal?.toFixed(2) || '0.00'}</Typography>
                </Box>
                
                {cart?.discount_amount && cart.discount_amount > 0 ? (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography color="success.main">Discount:</Typography>
                    <Typography color="success.main">-${cart.discount_amount.toFixed(2)}</Typography>
                  </Box>
                ) : null}
                
                <Divider />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Total:</Typography>
                  <Typography variant="h6">${cart?.total?.toFixed(2) || '0.00'}</Typography>
                </Box>
              </Stack>
              
              {/* Coupon */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  <CouponIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                  Apply Coupon
                </Typography>
                
                {cart?.coupon_code ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={cart.coupon_code}
                      onDelete={handleRemoveCoupon}
                      color="success"
                    />
                    <Typography variant="body2" color="success.main">
                      Applied!
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      placeholder="Enter coupon"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      error={!!couponError}
                      helperText={couponError}
                      fullWidth
                    />
                    <Button
                      variant="outlined"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                    >
                      Apply
                    </Button>
                  </Box>
                )}
              </Box>
              
              <Button
                fullWidth
                variant="contained"
                size="large"
                sx={{ mt: 3 }}
                onClick={handleCheckout}
                endIcon={<ArrowForwardIcon />}
              >
                Checkout
              </Button>
              
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>
                30-Day Money-Back Guarantee
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Wishlist Section */}
      {wishlist.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" gutterBottom>
            <FavoriteIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Saved for Later
          </Typography>
          
          <Grid container spacing={2}>
            {wishlist.map((item) => (
              <Grid item xs={12} sm={6} md={4} key={item.id}>
                <Card>
                  <CardMedia
                    component="img"
                    height="140"
                    image={item.course?.thumbnail_url || '/placeholder-course.jpg'}
                    alt={item.course?.title || 'Course'}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/courses/${item.course?.slug}`)}
                  />
                  <CardContent>
                    <Typography
                      variant="subtitle2"
                      sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                      onClick={() => navigate(`/courses/${item.course?.slug}`)}
                    >
                      {item.course?.title || 'Course Title'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      By {item.course?.instructor_name || 'Instructor'}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                      <Typography variant="h6">
                        ${item.course?.sale_price || item.course?.price || 0}
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleAddToCartFromWishlist(item.course_id)}
                      >
                        Add to Cart
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
