import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Chip,
  Rating,
  Pagination,
  Paper,
  IconButton,
  InputAdornment,
  Slider,
  Drawer,
  useMediaQuery,
  useTheme,
  Skeleton,
  Stack,
  Divider,
  alpha,
  Fade,
  Tooltip,
  Badge,
  Avatar
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  ShoppingCart as CartIcon,
  AccessTime as TimeIcon,
  People as PeopleIcon,
  TrendingUp as TrendingIcon,
  Verified as VerifiedIcon,
  PlayCircle as PlayIcon,
  Close as CloseIcon,
  TuneOutlined as TuneIcon,
  GridView as GridViewIcon,
  ViewList as ViewListIcon
} from '@mui/icons-material';
import { courseService, Course, Category, CourseFilters } from '@/services/api/courseService';
import PageHeader from '@/components/PageHeader';
import { useSnackbar } from '@/contexts/SnackbarContext';
import { useAuthContext } from '@/contexts/AuthContext';

const LEVELS = ['beginner', 'intermediate', 'advanced'];

export default function CoursesPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [searchParams, setSearchParams] = useSearchParams();
  const { showSuccess, showError, showWarning } = useSnackbar();
  const { isAuthenticated } = useAuthContext();
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filters from URL
  const [filters, setFilters] = useState<CourseFilters>({
    search: searchParams.get('search') || '',
    category_id: searchParams.get('category') ? Number(searchParams.get('category')) : undefined,
    level: searchParams.get('level') || undefined,
    min_price: searchParams.get('min_price') ? Number(searchParams.get('min_price')) : undefined,
    max_price: searchParams.get('max_price') ? Number(searchParams.get('max_price')) : undefined,
    sort_by: (searchParams.get('sort') as CourseFilters['sort_by']) || 'created_at',
    sort_order: (searchParams.get('order') as CourseFilters['sort_order']) || 'desc',
    page: searchParams.get('page') ? Number(searchParams.get('page')) : 1,
    per_page: 12
  });
  
  const [priceRange, setPriceRange] = useState<number[]>([
    filters.min_price || 0,
    filters.max_price || 500
  ]);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await courseService.getAllCourses(filters);
      // Handle both wrapped { success, data } and direct response
      const responseData = response.data || response;
      if (responseData) {
        setCourses(responseData.courses || []);
        setTotalPages(responseData.total_pages || 1);
      }
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadCategories = useCallback(async () => {
    try {
      const response = await courseService.getCategories();
      // Handle both wrapped { success, data } and direct response
      const responseData = response.data || response;
      if (responseData) {
        // Response might be { categories: [...] } or just [...]
        const cats = (responseData as { categories?: Category[] }).categories || responseData;
        setCategories(Array.isArray(cats) ? cats : []);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  }, []);

  const loadWishlist = useCallback(async () => {
    try {
      const response = await courseService.getWishlist();
      // Handle both wrapped { success, data } and direct response
      const responseData = response.data || response;
      if (responseData) {
        // Response might be { items: [...] } or just [...]
        const items = (responseData as { items?: { course_id: number }[] }).items || responseData;
        if (Array.isArray(items)) {
          setWishlist(items.map((item: { course_id: number }) => item.course_id));
        }
      }
    } catch {
      // User not logged in or wishlist empty
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    loadCategories();
    loadWishlist();
  }, [loadCategories, loadWishlist]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.category_id) params.set('category', String(filters.category_id));
    if (filters.level) params.set('level', filters.level);
    if (filters.min_price) params.set('min_price', String(filters.min_price));
    if (filters.max_price) params.set('max_price', String(filters.max_price));
    if (filters.sort_by !== 'created_at') params.set('sort', filters.sort_by || '');
    if (filters.sort_order !== 'desc') params.set('order', filters.sort_order || '');
    if (filters.page && filters.page > 1) params.set('page', String(filters.page));
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleFilterChange = (key: keyof CourseFilters, value: unknown) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePriceRangeChange = (_: Event, newValue: number | number[]) => {
    setPriceRange(newValue as number[]);
  };

  const handlePriceRangeCommit = () => {
    setFilters(prev => ({
      ...prev,
      min_price: priceRange[0] || undefined,
      max_price: priceRange[1] < 500 ? priceRange[1] : undefined,
      page: 1
    }));
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleWishlist = async (courseId: number) => {
    if (!isAuthenticated) {
      showWarning('Please log in to add items to your wishlist');
      navigate('/login', { state: { from: `/courses` } });
      return;
    }
    
    try {
      if (wishlist.includes(courseId)) {
        await courseService.removeFromWishlist(courseId);
        setWishlist(prev => prev.filter(id => id !== courseId));
        showSuccess('Removed from wishlist');
      } else {
        await courseService.addToWishlist(courseId);
        setWishlist(prev => [...prev, courseId]);
        showSuccess('Added to wishlist');
      }
    } catch (error: unknown) {
      console.error('Failed to update wishlist:', error);
      const message = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Failed to update wishlist';
      showError(message);
    }
  };

  const addToCart = async (courseId: number) => {
    if (!isAuthenticated) {
      showWarning('Please log in to add items to your cart');
      navigate('/login', { state: { from: `/courses` } });
      return;
    }
    
    try {
      await courseService.addToCart(courseId);
      showSuccess('Added to cart');
    } catch (error: unknown) {
      console.error('Failed to add to cart:', error);
      const message = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Failed to add to cart';
      showError(message);
    }
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      per_page: 12,
      sort_by: 'created_at',
      sort_order: 'desc'
    });
    setPriceRange([0, 500]);
  };

  // Count active filters
  useEffect(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.category_id) count++;
    if (filters.level) count++;
    if (filters.min_price || (filters.max_price && filters.max_price < 500)) count++;
    setActiveFiltersCount(count);
  }, [filters]);

  const FilterPanel = () => (
    <Paper 
      elevation={0}
      sx={{ 
        p: 2,
        mb: 4,
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        borderRadius: 0,
        background: alpha(theme.palette.background.paper, 0.6),
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* Main Filter Row */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 2 }}>
        {/* Search */}
        <TextField
          size="small"
          placeholder="Search courses..."
          value={filters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            sx: {
              borderRadius: 0,
              '& fieldset': { borderColor: alpha(theme.palette.divider, 0.2) }
            }
          }}
          sx={{ minWidth: 250, flex: { xs: '1 1 100%', sm: '1 1 auto' } }}
        />
        
        {/* Category */}
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <Select
            value={filters.category_id || ''}
            onChange={(e) => handleFilterChange('category_id', e.target.value || undefined)}
            displayEmpty
            sx={{ 
              borderRadius: 0,
              '& fieldset': { borderColor: alpha(theme.palette.divider, 0.2) }
            }}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map(cat => (
              <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        
        {/* Level Chips */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {LEVELS.map(level => (
            <Chip
              key={level}
              label={level.charAt(0).toUpperCase() + level.slice(1)}
              size="small"
              onClick={() => handleFilterChange('level', level)}
              color={filters.level === level ? 'primary' : 'default'}
              variant={filters.level === level ? 'filled' : 'outlined'}
              sx={{ textTransform: 'capitalize' }}
            />
          ))}
        </Box>

        <Box sx={{ ml: 'auto', display: 'flex', gap: 1, alignItems: 'center' }}>
          {/* Advanced Filters Toggle */}
          <Button
            size="small"
            startIcon={<TuneIcon />}
            onClick={() => setShowFilters(!showFilters)}
            variant={showFilters ? 'contained' : 'outlined'}
            sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
          >
            {showFilters ? 'Hide' : 'More'} Filters
            {activeFiltersCount > 0 && (
              <Chip 
                label={activeFiltersCount} 
                size="small" 
                color="primary"
                sx={{ ml: 1, height: 20, minWidth: 20 }}
              />
            )}
          </Button>
          
          {activeFiltersCount > 0 && (
            <Button 
              size="small" 
              onClick={clearFilters}
              startIcon={<CloseIcon />}
              sx={{ textTransform: 'none' }}
            >
              Clear
            </Button>
          )}
          
          {/* View Mode Toggle */}
          <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
          <Box
            sx={{
              display: 'flex',
              border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
              borderRadius: 0,
              overflow: 'hidden'
            }}
          >
            <Tooltip title="Grid View">
              <IconButton
                size="small"
                onClick={() => setViewMode('grid')}
                sx={{
                  borderRadius: 0,
                  bgcolor: viewMode === 'grid' ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  color: viewMode === 'grid' ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.15)
                  }
                }}
              >
                <GridViewIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Divider orientation="vertical" flexItem />
            <Tooltip title="List View">
              <IconButton
                size="small"
                onClick={() => setViewMode('list')}
                sx={{
                  borderRadius: 0,
                  bgcolor: viewMode === 'list' ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  color: viewMode === 'list' ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.15)
                  }
                }}
              >
                <ViewListIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Advanced Filters - Collapsible */}
      {showFilters && (
        <Fade in={showFilters}>
          <Box sx={{ pt: 3, borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
            <Grid container spacing={3}>
              {/* Price Range */}
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Price Range
                </Typography>
                <Box sx={{ px: 2 }}>
                  <Slider
                    value={priceRange}
                    onChange={handlePriceRangeChange}
                    onChangeCommitted={handlePriceRangeCommit}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `$${value}`}
                    min={0}
                    max={500}
                    sx={{
                      '& .MuiSlider-thumb': {
                        width: 16,
                        height: 16
                      }
                    }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      ${priceRange[0]}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ${priceRange[1] === 500 ? '500+' : priceRange[1]}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Fade>
      )}
    </Paper>
  );

  const CourseCard = ({ course }: { course: Course }) => {
    const isInWishlist = wishlist.includes(course.id);
    const discount = course.sale_price && course.price 
      ? Math.round(((course.price - course.sale_price) / course.price) * 100)
      : 0;

    if (viewMode === 'list') {
      return (
        <Fade in timeout={300}>
          <Card
            elevation={0}
            sx={{
              display: 'flex',
              mb: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 0,
              overflow: 'hidden',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              background: alpha(theme.palette.background.paper, 0.6),
              backdropFilter: 'blur(20px)',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.12)}`,
                borderColor: alpha(theme.palette.primary.main, 0.3)
              }
            }}
          >
            <Box
              sx={{
                position: 'relative',
                width: 280,
                flexShrink: 0,
                cursor: 'pointer'
              }}
              onClick={() => navigate(`/courses/${course.slug}`)}
            >
              <CardMedia
                component="img"
                image={course.thumbnail_url || '/placeholder-course.jpg'}
                alt={course.title}
                sx={{ 
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              {discount > 0 && (
                <Chip
                  label={`${discount}% OFF`}
                  size="small"
                  color="error"
                  sx={{ 
                    position: 'absolute', 
                    top: 12, 
                    left: 12,
                    fontWeight: 700
                  }}
                />
              )}
              {course.is_featured && (
                <Chip
                  icon={<TrendingIcon sx={{ fontSize: 16 }} />}
                  label="Trending"
                  size="small"
                  color="warning"
                  sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 600 }}
                />
              )}
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      cursor: 'pointer',
                      mb: 1,
                      '&:hover': { color: 'primary.main' }
                    }}
                    onClick={() => navigate(`/courses/${course.slug}`)}
                  >
                    {course.title}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Avatar sx={{ width: 24, height: 24 }}>
                      {course.instructor_name?.charAt(0)}
                    </Avatar>
                    <Typography variant="body2" color="text.secondary">
                      {course.instructor_name || 'Instructor'}
                    </Typography>
                    <VerifiedIcon sx={{ fontSize: 24, color: 'primary.main' }} />
                  </Box>
                </Box>

                <Tooltip title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}>
                  <IconButton
                    size="small"
                    onClick={() => toggleWishlist(course.id)}
                    sx={{
                      bgcolor: alpha(theme.palette.background.paper, 0.8),
                      '&:hover': { 
                        bgcolor: alpha(theme.palette.error.main, 0.1),
                        transform: 'scale(1.1)'
                      }
                    }}
                  >
                    {isInWishlist ? (
                      <FavoriteIcon color="error" fontSize="small" />
                    ) : (
                      <FavoriteBorderIcon fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={course.average_rating} precision={0.5} size="small" readOnly />
                  <Typography variant="body2" fontWeight={600}>
                    {course.average_rating?.toFixed(1)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ({course.total_reviews})
                  </Typography>
                </Box>

                <Divider orientation="vertical" flexItem />

                <Chip
                  label={course.level}
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: 'capitalize', fontWeight: 500 }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <TimeIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {course.duration_hours || 0} hours
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <PeopleIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {course.total_students} students
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
                <Box>
                  {course.sale_price ? (
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                      <Typography variant="h5" fontWeight={700} color="primary">
                        ${course.sale_price}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ textDecoration: 'line-through' }}
                      >
                        ${course.price}
                      </Typography>
                    </Box>
                  ) : course.price === 0 ? (
                    <Chip label="FREE" color="success" sx={{ fontWeight: 700 }} />
                  ) : (
                    <Typography variant="h5" fontWeight={700}>
                      ${course.price}
                    </Typography>
                  )}
                </Box>

                <Button
                  variant="contained"
                  startIcon={<CartIcon />}
                  onClick={() => addToCart(course.id)}
                  sx={{
                    borderRadius: 0,
                    textTransform: 'none',
                    px: 3,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
                  }}
                >
                  Add to Cart
                </Button>
              </Box>
            </Box>
          </Card>
        </Fade>
      );
    }

    // Grid View
    return (
      <Fade in timeout={300}>
        <Card
          elevation={0}
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            borderRadius: 0,
            overflow: 'hidden',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            background: alpha(theme.palette.background.paper, 0.6),
            backdropFilter: 'blur(20px)',
            '&:hover': {
              transform: 'translateY(-8px)',
              boxShadow: `0 20px 40px ${alpha(theme.palette.primary.main, 0.15)}`,
              borderColor: alpha(theme.palette.primary.main, 0.3),
              '& .course-image': {
                transform: 'scale(1.05)'
              },
              '& .play-overlay': {
                opacity: 1
              }
            }
          }}
        >
          <Box sx={{ position: 'relative', overflow: 'hidden' }}>
            <CardMedia
              component="img"
              height="200"
              image={course.thumbnail_url || '/placeholder-course.jpg'}
              alt={course.title}
              className="course-image"
              sx={{ 
                cursor: 'pointer',
                transition: 'transform 0.3s ease'
              }}
              onClick={() => navigate(`/courses/${course.slug}`)}
            />
            
            {/* Play Overlay */}
            <Box
              className="play-overlay"
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: alpha(theme.palette.common.black, 0.4),
                opacity: 0,
                transition: 'opacity 0.3s ease',
                cursor: 'pointer'
              }}
              onClick={() => navigate(`/courses/${course.slug}`)}
            >
              <PlayIcon sx={{ fontSize: 64, color: 'white' }} />
            </Box>

            {/* Wishlist Button */}
            <Tooltip title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}>
              <IconButton
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  bgcolor: alpha(theme.palette.background.paper, 0.95),
                  backdropFilter: 'blur(10px)',
                  '&:hover': { 
                    bgcolor: alpha(theme.palette.background.paper, 1),
                    transform: 'scale(1.1)'
                  }
                }}
                size="small"
                onClick={() => toggleWishlist(course.id)}
              >
                {isInWishlist ? (
                  <FavoriteIcon color="error" fontSize="small" />
                ) : (
                  <FavoriteBorderIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            {/* Badges */}
            <Box sx={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 1, flexDirection: 'column' }}>
              {course.is_featured && (
                <Chip
                  icon={<TrendingIcon sx={{ fontSize: 16 }} />}
                  label="Trending"
                  size="small"
                  color="warning"
                  sx={{ fontWeight: 600, backdropFilter: 'blur(10px)' }}
                />
              )}
              {discount > 0 && (
                <Chip
                  label={`${discount}% OFF`}
                  size="small"
                  color="error"
                  sx={{ fontWeight: 700, backdropFilter: 'blur(10px)' }}
                />
              )}
            </Box>
          </Box>
          
          <CardContent sx={{ flexGrow: 1, p: 2.5, pb: 1.5 }}>
            {/* Category */}
            <Typography
              variant="caption"
              sx={{
                color: 'primary.main',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              {categories.find(c => c.id === course.category_id)?.name || 'Course'}
            </Typography>

            {/* Title */}
            <Typography
              variant="h6"
              component="h2"
              sx={{
                fontWeight: 600,
                cursor: 'pointer',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                minHeight: '3.2em',
                mb: 1,
                fontSize: '1rem',
                lineHeight: 1.6,
                '&:hover': { color: 'primary.main' }
              }}
              onClick={() => navigate(`/courses/${course.slug}`)}
            >
              {course.title}
            </Typography>
            
            {/* Instructor */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                {course.instructor_name?.charAt(0)}
              </Avatar>
              <Typography variant="body2" color="text.secondary" noWrap>
                {course.instructor_name || 'Instructor'}
              </Typography>
              <VerifiedIcon sx={{ fontSize: 14, color: 'primary.main', ml: 'auto' }} />
            </Box>
            
            {/* Rating */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
              <Rating value={course.average_rating} precision={0.5} size="small" readOnly />
              <Typography variant="body2" fontWeight={600}>
                {course.average_rating?.toFixed(1)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ({course.total_reviews})
              </Typography>
            </Box>
            
            {/* Stats */}
            <Stack direction="row" spacing={2} sx={{ mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <TimeIcon fontSize="small" sx={{ color: 'text.secondary', fontSize: 16 }} />
                <Typography variant="caption" color="text.secondary">
                  {course.duration_hours || 0}h
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <PeopleIcon fontSize="small" sx={{ color: 'text.secondary', fontSize: 16 }} />
                <Typography variant="caption" color="text.secondary">
                  {course.total_students}
                </Typography>
              </Box>
            </Stack>
            
            {/* Level Badge */}
            <Chip
              label={course.level}
              size="small"
              variant="outlined"
              sx={{ 
                textTransform: 'capitalize',
                fontSize: '0.75rem',
                height: 24
              }}
            />
          </CardContent>
          
          <Divider />
          
          <CardActions sx={{ justifyContent: 'space-between', p: 2.5, pt: 2 }}>
            <Box>
              {course.sale_price ? (
                <Box>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    ${course.sale_price}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ textDecoration: 'line-through' }}
                  >
                    ${course.price}
                  </Typography>
                </Box>
              ) : course.price === 0 ? (
                <Chip label="FREE" color="success" size="small" sx={{ fontWeight: 700 }} />
              ) : (
                <Typography variant="h6" fontWeight={700}>
                  ${course.price}
                </Typography>
              )}
            </Box>
            <Button
              variant="contained"
              size="small"
              startIcon={<CartIcon fontSize="small" />}
              onClick={() => addToCart(course.id)}
              sx={{
                borderRadius: 0,
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                '&:hover': {
                  boxShadow: `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}`
                }
              }}
            >
              Add
            </Button>
          </CardActions>
        </Card>
      </Fade>
    );
  };

  const CourseCardSkeleton = () => (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        borderRadius: 0,
        background: alpha(theme.palette.background.paper, 0.4),
        backdropFilter: 'blur(20px)'
      }}
    >
      <Skeleton 
        variant="rectangular" 
        height={200} 
        sx={{ 
          bgcolor: alpha(theme.palette.action.hover, 0.3),
          borderRadius: 0
        }} 
      />
      <CardContent sx={{ p: 2.5 }}>
        <Skeleton variant="text" height={16} width="40%" sx={{ mb: 1 }} />
        <Skeleton variant="text" height={28} sx={{ mb: 1 }} />
        <Skeleton variant="text" height={28} width="80%" sx={{ mb: 1.5 }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Skeleton variant="circular" width={24} height={24} />
          <Skeleton variant="text" width={100} height={20} />
        </Box>
        <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1.5 }} />
        <Box sx={{ display: 'flex', gap: 2, mb: 1.5 }}>
          <Skeleton variant="text" width={60} height={20} />
          <Skeleton variant="text" width={60} height={20} />
        </Box>
        <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 0 }} />
      </CardContent>
      <Divider />
      <CardActions sx={{ p: 2.5 }}>
        <Skeleton variant="text" width={60} height={32} />
        <Skeleton variant="rectangular" width={90} height={32} sx={{ ml: 'auto', borderRadius: 0 }} />
      </CardActions>
    </Card>
  );

  return (
    <>
      <PageHeader
        title="Explore Courses"
        subtitle="Discover courses that will help you level up your skills"
        breadcrumbs={[{ label: 'Courses' }]}
        variant="courses"
      />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Filters - Desktop */}
        {!isMobile && <FilterPanel />}
        
        {/* Main Content */}
        <Box>
          {/* Mobile Filter Button */}
          {isMobile && (
            <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search courses..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0
                  }
                }}
              />
              <Badge badgeContent={activeFiltersCount} color="primary">
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => setFilterDrawerOpen(true)}
                  sx={{
                    borderRadius: 0,
                    textTransform: 'none',
                    fontWeight: 600
                  }}
                >
                  Filters
                </Button>
              </Badge>
            </Box>
          )}
          
          {/* Courses Display */}
          {loading ? (
            <Grid container spacing={3}>
              {Array.from(new Array(8)).map((_, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <CourseCardSkeleton />
                </Grid>
              ))}
            </Grid>
          ) : courses.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 6,
                textAlign: 'center',
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                background: alpha(theme.palette.background.paper, 0.4),
                backdropFilter: 'blur(20px)',
                borderRadius: 0
              }}
            >
              <SearchIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" fontWeight={600} gutterBottom>
                No courses found
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Try adjusting your filters or search terms
              </Typography>
              <Button
                variant="contained"
                onClick={clearFilters}
                startIcon={<CloseIcon />}
                sx={{
                  borderRadius: 0,
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 4
                }}
              >
                Clear All Filters
              </Button>
            </Paper>
          ) : viewMode === 'list' ? (
            // List View
            <Box>
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </Box>
          ) : (
            // Grid View
            <Grid container spacing={3}>
              {courses.map((course) => (
                <Grid item xs={12} sm={6} md={4} key={course.id}>
                  <CourseCard course={course} />
                </Grid>
              ))}
            </Grid>
          )}
          
          {/* Pagination */}
          {totalPages > 1 && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 4,
                pt: 3
              }}
            >
              <Pagination
                count={totalPages}
                page={filters.page || 1}
                onChange={handlePageChange}
                color="primary"
                size={isMobile ? 'small' : 'medium'}
                showFirstButton
                showLastButton
                sx={{
                  '& .MuiPaginationItem-root': {
                    borderRadius: 0,
                    fontWeight: 600,
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    background: alpha(theme.palette.background.paper, 0.6),
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`
                    }
                  },
                  '& .Mui-selected': {
                    background: theme.palette.primary.main,
                    color: 'white',
                    '&:hover': {
                      background: theme.palette.primary.dark
                    }
                  }
                }}
              />
            </Box>
          )}
        </Box>
      
      {/* Mobile Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '85%', sm: 360 },
            background: alpha(theme.palette.background.default, 0.95),
            backdropFilter: 'blur(20px)'
          }
        }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Drawer Header */}
          <Box
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              Filters
            </Typography>
            <IconButton size="small" onClick={() => setFilterDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Drawer Content */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
            <FilterPanel />
          </Box>

          {/* Drawer Actions */}
          <Box
            sx={{
              p: 2,
              borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              display: 'flex',
              gap: 2
            }}
          >
            <Button
              variant="outlined"
              fullWidth
              onClick={clearFilters}
              sx={{
                borderRadius: 0,
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Clear All
            </Button>
            <Button
              variant="contained"
              fullWidth
              onClick={() => setFilterDrawerOpen(false)}
              sx={{
                borderRadius: 0,
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Show Results
            </Button>
          </Box>
        </Box>
      </Drawer>
    </Container>
    </>
  );
}
