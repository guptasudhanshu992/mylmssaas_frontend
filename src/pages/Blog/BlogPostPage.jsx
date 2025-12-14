/**
 * Single Blog Post Page
 * 
 * Displays a full blog post with content, author info, related posts.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Avatar,
  Stack,
  Divider,
  Button,
  IconButton,
  Skeleton,
  Breadcrumbs,
  Link,
  Tooltip,
  LinearProgress,
  useTheme,
  alpha
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  AccessTime as TimeIcon,
  Visibility as ViewIcon,
  CalendarToday as CalendarIcon,
  Share as ShareIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  ContentCopy as CopyIcon,
  NavigateNext as NextIcon
} from '@mui/icons-material';
import { blogApi } from '../../services/api/blogApi';

// Share buttons component
const ShareButtons = ({ title, url }) => {
  const [copied, setCopied] = useState(false);

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
        Share:
      </Typography>
      <Tooltip title="Share on Facebook">
        <IconButton
          size="small"
          component="a"
          href={shareLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: '#1877F2' }}
        >
          <FacebookIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Share on Twitter">
        <IconButton
          size="small"
          component="a"
          href={shareLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: '#1DA1F2' }}
        >
          <TwitterIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Share on LinkedIn">
        <IconButton
          size="small"
          component="a"
          href={shareLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: '#0A66C2' }}
        >
          <LinkedInIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={copied ? 'Copied!' : 'Copy link'}>
        <IconButton size="small" onClick={handleCopy}>
          <CopyIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
};

// Related Post Card
const RelatedPostCard = ({ post, onClick }) => {
  const theme = useTheme();

  return (
    <Card
      sx={{
        display: 'flex',
        height: 100,
        cursor: 'pointer',
        '&:hover': {
          boxShadow: theme.shadows[3]
        }
      }}
      onClick={() => onClick(post.slug)}
    >
      <CardMedia
        component="img"
        sx={{ width: 100, objectFit: 'cover' }}
        image={post.cover_image?.thumbnail_url || '/images/placeholder-blog.jpg'}
        alt={post.title}
      />
      <CardContent sx={{ flex: 1, py: 1.5 }}>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            mb: 0.5
          }}
        >
          {post.title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {post.reading_time_minutes} min read
        </Typography>
      </CardContent>
    </Card>
  );
};

// Author Card
const AuthorCard = ({ author }) => {
  const theme = useTheme();

  return (
    <Card sx={{ p: 3, bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar
          src={author?.avatar_url}
          sx={{ width: 64, height: 64 }}
        >
          {author?.full_name?.[0] || author?.username?.[0]}
        </Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {author?.full_name || author?.username}
          </Typography>
          {author?.bio && (
            <Typography variant="body2" color="text.secondary">
              {author.bio}
            </Typography>
          )}
        </Box>
      </Stack>
    </Card>
  );
};

// Newsletter Subscription
const NewsletterCard = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const theme = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await blogApi.subscribe(email, undefined, 'blog_post');
      setSuccess(true);
      setEmail('');
    } catch (error) {
      console.error('Subscription error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Card sx={{ p: 3, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Thanks for subscribing!
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Please check your email to confirm your subscription.
        </Typography>
      </Card>
    );
  }

  return (
    <Card sx={{ p: 3, bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Subscribe to our newsletter
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Get the latest posts delivered straight to your inbox.
      </Typography>
      <form onSubmit={handleSubmit}>
        <Stack direction="row" spacing={1}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '4px',
              border: `1px solid ${theme.palette.divider}`,
              fontSize: '14px'
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{ whiteSpace: 'nowrap' }}
          >
            Subscribe
          </Button>
        </Stack>
      </form>
    </Card>
  );
};

// Main Blog Post Component
const BlogPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const contentRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) return;

      setLoading(true);
      try {
        const postData = await blogApi.getPost(slug);
        setPost(postData);

        // Fetch related posts
        if (postData.id) {
          const related = await blogApi.getRelatedPosts(postData.id, 4);
          setRelatedPosts(related);
        }
      } catch (error) {
        console.error('Error fetching post:', error);
        navigate('/blog', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug, navigate]);

  // Track scroll depth for analytics and reading progress
  useEffect(() => {
    if (!post || loading) return;

    let maxScrollDepth = 0;
    const startTime = Date.now();

    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const fullHeight = document.body.scrollHeight - windowHeight;
      const scrolled = window.scrollY;
      const scrollPercent = Math.min(100, Math.round((scrolled / fullHeight) * 100));

      // Update reading progress bar
      setReadingProgress(scrollPercent);

      if (scrollPercent > maxScrollDepth) {
        maxScrollDepth = scrollPercent;
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);

      // Track engagement on unmount
      const timeOnPage = Math.round((Date.now() - startTime) / 1000);
      if (post?.id && timeOnPage > 5) {
        blogApi.trackEngagement(post.id, 'read', {
          time_on_page: timeOnPage,
          scroll_depth: maxScrollDepth
        }).catch(console.error);
      }
    };
  }, [post, loading]);

  const handlePostClick = (postSlug) => {
    navigate(`/blog/${postSlug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2, mb: 3 }} />
        <Skeleton variant="text" width="70%" height={48} />
        <Skeleton variant="text" width="40%" />
        <Box sx={{ mt: 4 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} variant="text" />
          ))}
        </Box>
      </Container>
    );
  }

  if (!post) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5">Post not found</Typography>
        <Button
          component={RouterLink}
          to="/blog"
          startIcon={<BackIcon />}
          sx={{ mt: 2 }}
        >
          Back to Blog
        </Button>
      </Container>
    );
  }

  return (
    <Box>
      {/* Reading Progress Bar */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          height: 4,
          bgcolor: alpha(theme.palette.primary.main, 0.1)
        }}
      >
        <LinearProgress
          variant="determinate"
          value={readingProgress}
          sx={{
            height: '100%',
            bgcolor: 'transparent',
            '& .MuiLinearProgress-bar': {
              bgcolor: theme.palette.primary.main,
              transition: 'transform 0.1s linear'
            }
          }}
        />
      </Box>

      {/* Cover Image */}
      {post.cover_image && (
        <Box
          sx={{
            position: 'relative',
            height: { xs: 300, md: 400 },
            overflow: 'hidden'
          }}
        >
          <Box
            component="img"
            src={post.cover_image.cdn_url || post.cover_image.file_url}
            alt={post.cover_image_alt || post.title}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(transparent 60%, rgba(0,0,0,0.7))'
            }}
          />
        </Box>
      )}

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Breadcrumbs */}
            <Breadcrumbs
              separator={<NextIcon fontSize="small" />}
              sx={{ mb: 3 }}
            >
              <Link
                component={RouterLink}
                to="/"
                color="inherit"
                underline="hover"
              >
                Home
              </Link>
              <Link
                component={RouterLink}
                to="/blog"
                color="inherit"
                underline="hover"
              >
                Blog
              </Link>
              {post.categories?.[0] && (
                <Link
                  component={RouterLink}
                  to={`/blog?category=${post.categories[0].slug}`}
                  color="inherit"
                  underline="hover"
                >
                  {post.categories[0].name}
                </Link>
              )}
              <Typography color="text.primary">
                {post.title.substring(0, 30)}...
              </Typography>
            </Breadcrumbs>

            {/* Categories & Tags */}
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              {post.categories?.map(cat => (
                <Chip
                  key={cat.id}
                  label={cat.name}
                  component={RouterLink}
                  to={`/blog?category=${cat.slug}`}
                  clickable
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    color: 'white'
                  }}
                />
              ))}
            </Stack>

            {/* Title */}
            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '1.75rem', md: '2.5rem' }
              }}
            >
              {post.title}
            </Typography>

            {/* Meta Info */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ sm: 'center' }}
              justifyContent="space-between"
              sx={{ mb: 4 }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  src={post.author?.avatar_url}
                  sx={{ width: 48, height: 48 }}
                >
                  {post.author?.full_name?.[0] || post.author?.username?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {post.author?.full_name || post.author?.username}
                  </Typography>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="caption" color="text.secondary">
                      <CalendarIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                      {new Date(post.published_at || post.created_at).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      <TimeIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                      {post.reading_time_minutes} min read
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      <ViewIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                      {post.view_count} views
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
              <ShareButtons title={post.title} url={shareUrl} />
            </Stack>

            <Divider sx={{ mb: 4 }} />

            {/* Content */}
            <Box
              ref={contentRef}
              className="blog-content"
              sx={{
                '& h1, & h2, & h3, & h4, & h5, & h6': {
                  fontWeight: 600,
                  mt: 4,
                  mb: 2
                },
                '& h2': { fontSize: '1.75rem' },
                '& h3': { fontSize: '1.5rem' },
                '& p': {
                  mb: 2,
                  lineHeight: 1.8,
                  fontSize: '1.1rem'
                },
                '& ul, & ol': {
                  mb: 2,
                  pl: 4
                },
                '& li': {
                  mb: 0.5,
                  lineHeight: 1.7
                },
                '& blockquote': {
                  borderLeft: `4px solid ${theme.palette.primary.main}`,
                  pl: 3,
                  py: 1,
                  my: 3,
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                  fontStyle: 'italic'
                },
                '& pre': {
                  bgcolor: '#1e1e1e',
                  color: '#d4d4d4',
                  p: 2,
                  borderRadius: 1,
                  overflow: 'auto',
                  my: 2,
                  fontSize: '0.9rem'
                },
                '& code': {
                  bgcolor: alpha(theme.palette.grey[500], 0.1),
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 0.5,
                  fontFamily: 'monospace',
                  fontSize: '0.9em'
                },
                '& pre code': {
                  bgcolor: 'transparent',
                  p: 0
                },
                '& img': {
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: 1,
                  my: 2
                },
                '& a': {
                  color: theme.palette.primary.main,
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                },
                '& table': {
                  width: '100%',
                  borderCollapse: 'collapse',
                  my: 2,
                  '& th, & td': {
                    border: `1px solid ${theme.palette.divider}`,
                    p: 1.5,
                    textAlign: 'left'
                  },
                  '& th': {
                    bgcolor: alpha(theme.palette.grey[500], 0.1),
                    fontWeight: 600
                  }
                }
              }}
              dangerouslySetInnerHTML={{ __html: post.content_html || post.content }}
            />

            <Divider sx={{ my: 4 }} />

            {/* Tags */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Tags:
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {post.tags?.map(tag => (
                  <Chip
                    key={tag.id}
                    label={tag.name}
                    component={RouterLink}
                    to={`/blog?tag=${tag.slug}`}
                    clickable
                    size="small"
                    sx={{
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Author Info */}
            <AuthorCard author={post.author} />

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
                  Related Posts
                </Typography>
                <Grid container spacing={2}>
                  {relatedPosts.map(relatedPost => (
                    <Grid item xs={12} sm={6} key={relatedPost.id}>
                      <RelatedPostCard
                        post={relatedPost}
                        onClick={handlePostClick}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <Box sx={{ position: 'sticky', top: 80 }}>
              <NewsletterCard />

              {/* Quick Navigation */}
              <Card sx={{ p: 2, mt: 3 }}>
                <Button
                  component={RouterLink}
                  to="/blog"
                  startIcon={<BackIcon />}
                  fullWidth
                  variant="outlined"
                >
                  Back to Blog
                </Button>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default BlogPostPage;
