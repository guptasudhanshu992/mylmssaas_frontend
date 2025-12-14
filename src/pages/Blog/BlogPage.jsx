/**
 * Blog Landing Page
 * 
 * Main blog page with featured posts, recent posts, and sidebar.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Chip,
  Skeleton,
  Pagination,
  TextField,
  InputAdornment,
  Button,
  Avatar,
  Stack,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import {
  Search as SearchIcon,
  AccessTime as TimeIcon,
  Visibility as ViewIcon,
  ArrowForward as ArrowIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { blogApi } from '../../services/api/blogApi';
import PageHeader from '../../components/PageHeader';

// Featured Post Card (Large)
const FeaturedPostCard = ({ post, onClick }) => {
  const theme = useTheme();
  
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        '&:hover .cover-image': {
          transform: 'scale(1.05)'
        }
      }}
      onClick={() => onClick(post.slug)}
    >
      <Box sx={{ position: 'relative', paddingTop: '56.25%' }}>
        <CardMedia
          className="cover-image"
          component="img"
          image={post.cover_image?.cdn_url || post.cover_image?.file_url || '/images/placeholder-blog.jpg'}
          alt={post.title}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.3s ease'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
            p: 2,
            color: 'white'
          }}
        >
          {post.categories?.[0] && (
            <Chip
              label={post.categories[0].name}
              size="small"
              sx={{
                bgcolor: theme.palette.primary.main,
                color: 'white',
                mb: 1
              }}
            />
          )}
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
            {post.title}
          </Typography>
        </Box>
      </Box>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {post.excerpt?.substring(0, 150)}...
        </Typography>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Avatar
              src={post.author?.avatar_url}
              sx={{ width: 32, height: 32 }}
            >
              {post.author?.full_name?.[0] || post.author?.username?.[0]}
            </Avatar>
            <Typography variant="caption" color="text.secondary">
              {post.author?.full_name || post.author?.username}
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            <TimeIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
            {post.reading_time_minutes} min read
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
};

// Regular Post Card
const PostCard = ({ post, onClick }) => {
  const theme = useTheme();
  
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        '&:hover': {
          boxShadow: theme.shadows[4]
        }
      }}
      onClick={() => onClick(post.slug)}
    >
      <CardMedia
        component="img"
        height="180"
        image={post.cover_image?.thumbnail_url || post.cover_image?.file_url || '/images/placeholder-blog.jpg'}
        alt={post.title}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
          {post.categories?.slice(0, 2).map(cat => (
            <Chip
              key={cat.id}
              label={cat.name}
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                fontSize: '0.7rem'
              }}
            />
          ))}
        </Stack>
        <Typography
          variant="h6"
          component="h3"
          sx={{
            fontWeight: 600,
            mb: 1,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {post.title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {post.excerpt}
        </Typography>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mt: 'auto' }}
        >
          <Typography variant="caption" color="text.secondary">
            <CalendarIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
            {new Date(post.published_at || post.created_at).toLocaleDateString()}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Typography variant="caption" color="text.secondary">
              <TimeIcon sx={{ fontSize: 14, mr: 0.25, verticalAlign: 'middle' }} />
              {post.reading_time_minutes}m
            </Typography>
            <Typography variant="caption" color="text.secondary">
              <ViewIcon sx={{ fontSize: 14, mr: 0.25, verticalAlign: 'middle' }} />
              {post.view_count}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

// Sidebar Component
const BlogSidebar = ({ categories, tags, recentPosts, onCategoryClick, onTagClick, onPostClick }) => {
  const theme = useTheme();
  
  return (
    <Box>
      {/* Search */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Search
        </Typography>
        <TextField
          fullWidth
          placeholder="Search posts..."
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />
      </Card>

      {/* Categories */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Categories
        </Typography>
        <Stack spacing={1}>
          {categories?.slice(0, 8).map(cat => (
            <Box
              key={cat.id}
              onClick={() => onCategoryClick(cat.slug)}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                py: 0.5,
                cursor: 'pointer',
                '&:hover': {
                  color: theme.palette.primary.main
                }
              }}
            >
              <Typography variant="body2">{cat.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                ({cat.post_count})
              </Typography>
            </Box>
          ))}
        </Stack>
      </Card>

      {/* Tags */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Popular Tags
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {tags?.slice(0, 15).map(tag => (
            <Chip
              key={tag.id}
              label={tag.name}
              size="small"
              onClick={() => onTagClick(tag.slug)}
              sx={{
                cursor: 'pointer',
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.15)
                }
              }}
            />
          ))}
        </Box>
      </Card>

      {/* Recent Posts */}
      <Card sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Recent Posts
        </Typography>
        <Stack spacing={2}>
          {recentPosts?.slice(0, 5).map(post => (
            <Box
              key={post.id}
              onClick={() => onPostClick(post.slug)}
              sx={{
                display: 'flex',
                gap: 1.5,
                cursor: 'pointer',
                '&:hover .post-title': {
                  color: theme.palette.primary.main
                }
              }}
            >
              <Box
                component="img"
                src={post.cover_image?.thumbnail_url || '/images/placeholder-blog.jpg'}
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: 1,
                  objectFit: 'cover'
                }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  className="post-title"
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    transition: 'color 0.2s'
                  }}
                >
                  {post.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(post.published_at || post.created_at).toLocaleDateString()}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </Card>
    </Box>
  );
};

// Main Blog Page Component
const BlogPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  
  const page = parseInt(searchParams.get('page') || '1');
  const category = searchParams.get('category');
  const tag = searchParams.get('tag');
  const search = searchParams.get('search');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [postsRes, featuredRes, recentRes, categoriesRes, tagsRes] = await Promise.all([
          blogApi.getPosts({ category, tag, search, page, page_size: 9 }),
          page === 1 && !category && !tag && !search ? blogApi.getFeaturedPosts(3) : Promise.resolve([]),
          blogApi.getRecentPosts(5),
          blogApi.getCategories(),
          blogApi.getPopularTags(20)
        ]);
        
        setPosts(postsRes.posts);
        setTotalPages(postsRes.total_pages);
        setFeaturedPosts(featuredRes);
        setRecentPosts(recentRes);
        setCategories(categoriesRes);
        setTags(tagsRes);
      } catch (error) {
        console.error('Error fetching blog data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [page, category, tag, search]);

  const handlePostClick = (slug) => {
    navigate(`/blog/${slug}`);
  };

  const handleCategoryClick = (slug) => {
    setSearchParams({ category: slug });
  };

  const handleTagClick = (slug) => {
    setSearchParams({ tag: slug });
  };

  const handlePageChange = (event, value) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', value.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageHeader
        title="Blog"
        subtitle="Insights, tutorials, and updates from our team"
        breadcrumbs={[{ label: 'Blog' }]}
        variant="blog"
      />
      
      <Box sx={{ py: 4 }}>
        <Container maxWidth="lg">
          {/* Active Filters */}
          {(category || tag || search) && (
          <Box sx={{ mb: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Filtering by:
              </Typography>
              {category && (
                <Chip
                  label={`Category: ${category}`}
                  onDelete={() => {
                    const params = new URLSearchParams(searchParams);
                    params.delete('category');
                    setSearchParams(params);
                  }}
                  size="small"
                />
              )}
              {tag && (
                <Chip
                  label={`Tag: ${tag}`}
                  onDelete={() => {
                    const params = new URLSearchParams(searchParams);
                    params.delete('tag');
                    setSearchParams(params);
                  }}
                  size="small"
                />
              )}
              {search && (
                <Chip
                  label={`Search: ${search}`}
                  onDelete={() => {
                    const params = new URLSearchParams(searchParams);
                    params.delete('search');
                    setSearchParams(params);
                  }}
                  size="small"
                />
              )}
            </Stack>
          </Box>
        )}

        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Featured Posts (only on first page without filters) */}
            {featuredPosts.length > 0 && page === 1 && !category && !tag && !search && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
                  Featured
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    {loading ? (
                      <Skeleton variant="rectangular" height={350} sx={{ borderRadius: 2 }} />
                    ) : (
                      featuredPosts[0] && (
                        <FeaturedPostCard post={featuredPosts[0]} onClick={handlePostClick} />
                      )
                    )}
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={2}>
                      {loading ? (
                        <>
                          <Skeleton variant="rectangular" height={165} sx={{ borderRadius: 2 }} />
                          <Skeleton variant="rectangular" height={165} sx={{ borderRadius: 2 }} />
                        </>
                      ) : (
                        featuredPosts.slice(1, 3).map(post => (
                          <Card
                            key={post.id}
                            sx={{
                              display: 'flex',
                              height: 165,
                              cursor: 'pointer'
                            }}
                            onClick={() => handlePostClick(post.slug)}
                          >
                            <CardMedia
                              component="img"
                              sx={{ width: 150, objectFit: 'cover' }}
                              image={post.cover_image?.thumbnail_url || '/images/placeholder-blog.jpg'}
                              alt={post.title}
                            />
                            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                {post.title}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                  flex: 1,
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden'
                                }}
                              >
                                {post.excerpt}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {post.reading_time_minutes} min read
                              </Typography>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </Stack>
                  </Grid>
                </Grid>
                <Divider sx={{ my: 4 }} />
              </Box>
            )}

            {/* All Posts */}
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
              {category ? `Posts in ${category}` : tag ? `Posts tagged with ${tag}` : 'Latest Posts'}
            </Typography>
            
            <Grid container spacing={3}>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Grid item xs={12} sm={6} key={i}>
                    <Card>
                      <Skeleton variant="rectangular" height={180} />
                      <CardContent>
                        <Skeleton variant="text" width="60%" height={32} />
                        <Skeleton variant="text" />
                        <Skeleton variant="text" width="40%" />
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              ) : posts.length > 0 ? (
                posts.map(post => (
                  <Grid item xs={12} sm={6} key={post.id}>
                    <PostCard post={post} onClick={handlePostClick} />
                  </Grid>
                ))
              ) : (
                <Grid item xs={12}>
                  <Box
                    sx={{
                      py: 8,
                      textAlign: 'center',
                      color: 'text.secondary'
                    }}
                  >
                    <Typography variant="h6">No posts found</Typography>
                    <Typography variant="body2">
                      Try adjusting your search or filter criteria
                    </Typography>
                    {(category || tag || search) && (
                      <Button
                        sx={{ mt: 2 }}
                        onClick={() => setSearchParams({})}
                      >
                        Clear Filters
                      </Button>
                    )}
                  </Box>
                </Grid>
              )}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <BlogSidebar
              categories={categories}
              tags={tags}
              recentPosts={recentPosts}
              onCategoryClick={handleCategoryClick}
              onTagClick={handleTagClick}
              onPostClick={handlePostClick}
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
    </>
  );
};

export default BlogPage;
