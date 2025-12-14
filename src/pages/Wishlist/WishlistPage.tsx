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
  CardActions,
  Button,
  IconButton,
  Skeleton,
  Rating,
  Chip,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Delete as DeleteIcon,
  ShoppingCart as CartIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon
} from '@mui/icons-material';
import { useCartStore } from '@/store/cartStore';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { 
    wishlist, 
    loading, 
    fetchWishlist, 
    removeFromWishlist, 
    moveToCart,
    moveAllToCart,
    error,
    clearError
  } = useCartStore();
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemove = async (courseId: number) => {
    await removeFromWishlist(courseId);
    setSnackbar({
      open: true,
      message: 'Removed from wishlist',
      severity: 'success'
    });
  };

  const handleMoveToCart = async (courseId: number) => {
    await moveToCart(courseId);
    setSnackbar({
      open: true,
      message: 'Moved to cart',
      severity: 'success'
    });
  };

  const handleMoveAllToCart = async () => {
    await moveAllToCart();
    setSnackbar({
      open: true,
      message: 'All items moved to cart',
      severity: 'success'
    });
  };

  if (loading && wishlist.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>My Wishlist</Typography>
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map(i => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Card>
                <Skeleton variant="rectangular" height={160} />
                <CardContent>
                  <Skeleton variant="text" height={32} />
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="text" width="40%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          <FavoriteIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'error.main' }} />
          My Wishlist
          {wishlist.length > 0 && (
            <Typography component="span" variant="body1" color="text.secondary" sx={{ ml: 2 }}>
              {wishlist.length} course{wishlist.length > 1 ? 's' : ''}
            </Typography>
          )}
        </Typography>
        
        {wishlist.length > 0 && (
          <Button
            variant="contained"
            startIcon={<CartIcon />}
            onClick={handleMoveAllToCart}
            disabled={loading}
          >
            Add All to Cart
          </Button>
        )}
      </Box>

      {wishlist.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <FavoriteBorderIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Your wishlist is empty
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Save courses you're interested in for later!
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/courses')}
          >
            Browse Courses
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {wishlist.map((item) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="160"
                  image={item.course?.thumbnail_url || '/placeholder-course.jpg'}
                  alt={item.course?.title}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/courses/${item.course?.slug}`)}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ 
                      cursor: 'pointer', 
                      '&:hover': { color: 'primary.main' },
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      minHeight: '3em'
                    }}
                    onClick={() => navigate(`/courses/${item.course?.slug}`)}
                  >
                    {item.course?.title}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    By {item.course?.instructor_name || 'Instructor'}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                    <Rating value={item.course?.average_rating || 0} size="small" readOnly precision={0.5} />
                    <Typography variant="caption" color="text.secondary">
                      ({item.course?.total_reviews || 0})
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                    <Chip 
                      label={item.course?.level || 'All Levels'} 
                      size="small" 
                      sx={{ textTransform: 'capitalize' }} 
                    />
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                    {item.course?.sale_price && item.course.sale_price < item.course.price ? (
                      <>
                        <Typography variant="h6" color="primary">
                          ${item.course.sale_price}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ textDecoration: 'line-through' }}
                        >
                          ${item.course.price}
                        </Typography>
                      </>
                    ) : (
                      <Typography variant="h6">
                        ${item.course?.price || 0}
                      </Typography>
                    )}
                  </Box>
                </CardContent>
                
                <CardActions sx={{ justifyContent: 'space-between', p: 2, pt: 0 }}>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<CartIcon />}
                    onClick={() => handleMoveToCart(item.course_id)}
                    disabled={loading}
                  >
                    Add to Cart
                  </Button>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemove(item.course_id)}
                    disabled={loading}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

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

      {error && (
        <Snackbar
          open={!!error}
          autoHideDuration={5000}
          onClose={clearError}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={clearError} severity="error" variant="filled">
            {error}
          </Alert>
        </Snackbar>
      )}
    </Container>
  );
}
