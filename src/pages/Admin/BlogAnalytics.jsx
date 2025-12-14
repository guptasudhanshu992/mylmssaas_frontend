/**
 * Blog Analytics Dashboard
 * 
 * Comprehensive analytics for blog performance monitoring.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Stack,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Skeleton,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Tooltip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Visibility as ViewsIcon,
  TrendingUp as TrendingIcon,
  Share as ShareIcon,
  Comment as CommentIcon,
  AccessTime as TimeIcon,
  Article as ArticleIcon,
  Category as CategoryIcon,
  LocalOffer as TagIcon,
  PersonAdd as SubscriberIcon,
  ArrowUpward as UpIcon,
  ArrowDownward as DownIcon,
  DateRange as DateIcon
} from '@mui/icons-material';
import { blogAdminApi } from '../../services/api/blogApi';

// Stat Card Component
const StatCard = ({ title, value, change, icon: Icon, color = 'primary', loading }) => {
  const theme = useTheme();
  const isPositive = change > 0;
  const isNegative = change < 0;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            {loading ? (
              <>
                <Skeleton width={80} height={24} />
                <Skeleton width={60} height={40} />
              </>
            ) : (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  {title}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </Typography>
                {change !== undefined && (
                  <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 1 }}>
                    {isPositive && <UpIcon sx={{ fontSize: 16, color: 'success.main' }} />}
                    {isNegative && <DownIcon sx={{ fontSize: 16, color: 'error.main' }} />}
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: isPositive ? 'success.main' : isNegative ? 'error.main' : 'text.secondary' 
                      }}
                    >
                      {isPositive ? '+' : ''}{change}% vs last period
                    </Typography>
                  </Stack>
                )}
              </>
            )}
          </Box>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: alpha(theme.palette[color].main, 0.1)
            }}
          >
            <Icon sx={{ color: `${color}.main`, fontSize: 28 }} />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

// Top Posts Table
const TopPostsTable = ({ posts, loading }) => {
  if (loading) {
    return (
      <Box>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} height={50} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }

  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Post</TableCell>
            <TableCell align="right">Views</TableCell>
            <TableCell align="right">Shares</TableCell>
            <TableCell align="right">Comments</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {posts.map((post, index) => (
            <TableRow key={post.id}>
              <TableCell>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chip 
                    label={index + 1} 
                    size="small" 
                    sx={{ 
                      minWidth: 24, 
                      bgcolor: index < 3 ? 'primary.main' : 'grey.300',
                      color: index < 3 ? 'white' : 'text.primary'
                    }} 
                  />
                  <Typography variant="body2" sx={{ maxWidth: 250 }} noWrap>
                    {post.title}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2">{post.views?.toLocaleString() || 0}</Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2">{post.shares?.toLocaleString() || 0}</Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2">{post.comments?.toLocaleString() || 0}</Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// Traffic Sources Bar Chart (Simple CSS-based)
const TrafficSourcesChart = ({ sources, loading }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Box>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} height={30} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }

  const total = sources.reduce((sum, s) => sum + s.count, 0) || 1;
  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.info.main
  ];

  return (
    <Stack spacing={2}>
      {sources.map((source, index) => {
        const percentage = ((source.count / total) * 100).toFixed(1);
        return (
          <Box key={source.name}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
              <Typography variant="body2">{source.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {source.count.toLocaleString()} ({percentage}%)
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={parseFloat(percentage)}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: alpha(colors[index % colors.length], 0.2),
                '& .MuiLinearProgress-bar': {
                  bgcolor: colors[index % colors.length],
                  borderRadius: 4
                }
              }}
            />
          </Box>
        );
      })}
    </Stack>
  );
};

// Category Performance
const CategoryPerformance = ({ categories, loading }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Box>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} height={60} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }

  return (
    <Stack spacing={2}>
      {categories.map((category) => (
        <Paper 
          key={category.id} 
          sx={{ 
            p: 2, 
            bgcolor: alpha(theme.palette.primary.main, 0.02),
            borderRadius: 2
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="subtitle2">{category.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {category.post_count} posts
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Tooltip title="Total Views">
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <ViewsIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {category.views?.toLocaleString() || 0}
                  </Typography>
                </Stack>
              </Tooltip>
              <Tooltip title="Avg. Read Time">
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <TimeIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {category.avg_read_time || 0}m
                  </Typography>
                </Stack>
              </Tooltip>
            </Stack>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
};

// Recent Activity Feed
const ActivityFeed = ({ activities, loading }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Box>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} height={40} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'view': return <ViewsIcon fontSize="small" />;
      case 'share': return <ShareIcon fontSize="small" />;
      case 'comment': return <CommentIcon fontSize="small" />;
      case 'subscribe': return <SubscriberIcon fontSize="small" />;
      default: return <ArticleIcon fontSize="small" />;
    }
  };

  return (
    <Stack spacing={1}>
      {activities.map((activity, index) => (
        <Stack 
          key={index} 
          direction="row" 
          spacing={2} 
          alignItems="center"
          sx={{ 
            p: 1.5, 
            borderRadius: 1,
            bgcolor: alpha(theme.palette.grey[500], 0.05)
          }}
        >
          <Box sx={{ color: 'text.secondary' }}>
            {getActivityIcon(activity.type)}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" noWrap>
              {activity.description}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            {activity.time}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
};

// Main Component
const BlogAnalytics = () => {
  const theme = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');
  const [analytics, setAnalytics] = useState({
    totalViews: 0,
    viewsChange: 0,
    totalShares: 0,
    sharesChange: 0,
    totalComments: 0,
    commentsChange: 0,
    newSubscribers: 0,
    subscribersChange: 0,
    avgReadTime: 0,
    bounceRate: 0,
    topPosts: [],
    trafficSources: [],
    categoryPerformance: [],
    recentActivity: []
  });

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch real data from the API
      const data = await blogAdminApi.getAnalytics({ date_range: dateRange });
      
      // Map API response to component state format
      setAnalytics({
        totalViews: data.totalViews || 0,
        viewsChange: data.viewsChange || 0,
        totalShares: data.totalShares || 0,
        sharesChange: data.sharesChange || 0,
        totalComments: data.totalComments || 0,
        commentsChange: data.commentsChange || 0,
        newSubscribers: data.newSubscribers || 0,
        subscribersChange: data.subscribersChange || 0,
        avgReadTime: data.avgReadTime || 0,
        bounceRate: data.bounceRate || 0,
        totalPosts: data.totalPosts || 0,
        publishedPosts: data.publishedPosts || 0,
        draftPosts: data.draftPosts || 0,
        topPosts: data.topPosts || [],
        trafficSources: data.trafficSources || [],
        categoryPerformance: data.categoryPerformance || [],
        recentActivity: data.recentActivity || []
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Keep existing state or set defaults on error
      setAnalytics(prev => ({
        ...prev,
        totalViews: 0,
        totalShares: 0,
        totalComments: 0,
        topPosts: [],
        trafficSources: [],
        categoryPerformance: [],
        recentActivity: []
      }));
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Blog Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track your blog performance and engagement
          </Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Date Range</InputLabel>
          <Select
            value={dateRange}
            label="Date Range"
            onChange={(e) => setDateRange(e.target.value)}
          >
            <MenuItem value="7d">Last 7 Days</MenuItem>
            <MenuItem value="30d">Last 30 Days</MenuItem>
            <MenuItem value="90d">Last 90 Days</MenuItem>
            <MenuItem value="1y">Last Year</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Views"
            value={analytics.totalViews}
            change={analytics.viewsChange}
            icon={ViewsIcon}
            color="primary"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Shares"
            value={analytics.totalShares}
            change={analytics.sharesChange}
            icon={ShareIcon}
            color="secondary"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Comments"
            value={analytics.totalComments}
            change={analytics.commentsChange}
            icon={CommentIcon}
            color="info"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="New Subscribers"
            value={analytics.newSubscribers}
            change={analytics.subscribersChange}
            icon={SubscriberIcon}
            color="success"
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Secondary Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.warning.main, 0.1)
                  }}
                >
                  <TimeIcon sx={{ color: 'warning.main' }} />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Avg. Read Time
                  </Typography>
                  {loading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      {analytics.avgReadTime} min
                    </Typography>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.error.main, 0.1)
                  }}
                >
                  <TrendingIcon sx={{ color: 'error.main' }} />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Bounce Rate
                  </Typography>
                  {loading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      {analytics.bounceRate}%
                    </Typography>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts and Tables */}
      <Grid container spacing={3}>
        {/* Top Posts */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <ArticleIcon color="primary" />
              <Typography variant="h6">Top Performing Posts</Typography>
            </Stack>
            <TopPostsTable posts={analytics.topPosts} loading={loading} />
          </Paper>
        </Grid>

        {/* Traffic Sources */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <TrendingIcon color="primary" />
              <Typography variant="h6">Traffic Sources</Typography>
            </Stack>
            <TrafficSourcesChart sources={analytics.trafficSources} loading={loading} />
          </Paper>
        </Grid>

        {/* Category Performance */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <CategoryIcon color="primary" />
              <Typography variant="h6">Category Performance</Typography>
            </Stack>
            <CategoryPerformance 
              categories={analytics.categoryPerformance} 
              loading={loading} 
            />
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <TimeIcon color="primary" />
              <Typography variant="h6">Recent Activity</Typography>
            </Stack>
            <ActivityFeed activities={analytics.recentActivity} loading={loading} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BlogAnalytics;
