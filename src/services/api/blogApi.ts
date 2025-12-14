/**
 * Blog API Service
 * 
 * Client-side API for the blog platform.
 */

import apiClient from '../apiClient';

/**
 * Helper to extract data from API response
 * Handles both wrapped ({ data: ... }) and unwrapped responses
 */
const extractData = (response: any) => {
  // If response has a data property (wrapped response from success_response)
  if (response && typeof response === 'object' && 'data' in response) {
    return response.data;
  }
  // Otherwise return response directly (unwrapped response)
  return response;
};

// Types
export interface Author {
  id: number;
  username: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  post_count: number;
  children?: Category[];
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  post_count: number;
}

export interface Media {
  id: number;
  filename: string;
  original_filename: string;
  file_url: string;
  cdn_url?: string;
  thumbnail_url?: string;
  file_size: number;
  mime_type: string;
  media_type: string;
  width?: number;
  height?: number;
  alt_text?: string;
  caption?: string;
  folder?: string;
  created_at: string;
}

export interface PostListItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  status: string;
  published_at?: string;
  is_featured: boolean;
  reading_time_minutes: number;
  view_count: number;
  author?: Author;
  cover_image?: Media;
  categories: Category[];
  tags: Tag[];
  created_at: string;
  updated_at: string;
}

export interface Post extends PostListItem {
  content: string;
  content_html?: string;
  is_pinned: boolean;
  allow_comments: boolean;
  word_count: number;
  meta_title?: string;
  meta_description?: string;
  canonical_url?: string;
  version: number;
  share_count: number;
  comment_count: number;
}

export interface PostPublic extends Post {
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  schema_type: string;
  related_posts: PostListItem[];
}

export interface PostListResponse {
  posts: PostListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CreatePostData {
  title: string;
  content: string;
  excerpt?: string;
  slug?: string;
  status?: string;
  scheduled_at?: string;
  cover_image_id?: number;
  cover_image_alt?: string;
  is_featured?: boolean;
  is_pinned?: boolean;
  allow_comments?: boolean;
  category_ids?: number[];
  tag_ids?: number[];
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  related_post_ids?: number[];
}

export interface UpdatePostData extends Partial<CreatePostData> {}

export interface SearchResult {
  posts: PostListItem[];
  total: number;
  page: number;
  page_size: number;
  suggestions: string[];
  did_you_mean?: string;
}

export interface Subscriber {
  id: number;
  email: string;
  name?: string;
  is_active: boolean;
  is_confirmed: boolean;
  source?: string;
  created_at: string;
  confirmed_at?: string;
}

export interface AnalyticsSummary {
  total_posts: number;
  published_posts: number;
  draft_posts: number;
  total_views: number;
  unique_visitors: number;
  total_subscribers: number;
  active_subscribers: number;
  avg_reading_time: number;
  top_posts: PostListItem[];
  recent_posts: PostListItem[];
  trending_posts: PostListItem[];
  views_by_day: { date: string; views: number }[];
  top_categories: { id: number; name: string; count: number }[];
  top_tags: { id: number; name: string; count: number }[];
}

// ============ Public Blog API ============

export const blogApi = {
  // Posts
  async getPosts(params?: {
    category?: string;
    tag?: string;
    author_id?: number;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<PostListResponse> {
    const response = await apiClient.get('/blog/posts', { params });
    return extractData(response);
  },

  async getFeaturedPosts(limit = 5): Promise<PostListItem[]> {
    const response = await apiClient.get('/blog/posts/featured', {
      params: { limit }
    });
    return extractData(response);
  },

  async getPopularPosts(days = 30, limit = 10): Promise<PostListItem[]> {
    const response = await apiClient.get('/blog/posts/popular', {
      params: { days, limit }
    });
    return extractData(response);
  },

  async getRecentPosts(limit = 5): Promise<PostListItem[]> {
    const response = await apiClient.get('/blog/posts/recent', {
      params: { limit }
    });
    return extractData(response);
  },

  async getPost(slug: string): Promise<PostPublic> {
    const response = await apiClient.get(`/blog/posts/${slug}`);
    return extractData(response);
  },

  async getRelatedPosts(postId: number, limit = 4): Promise<PostListItem[]> {
    const response = await apiClient.get(`/blog/posts/${postId}/related`, {
      params: { limit }
    });
    return extractData(response);
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    const response = await apiClient.get('/blog/categories');
    return extractData(response);
  },

  async getCategoriesTree(): Promise<Category[]> {
    const response = await apiClient.get('/blog/categories/tree');
    return extractData(response);
  },

  async getCategory(id: number): Promise<Category> {
    const response = await apiClient.get(`/blog/categories/${id}`);
    return extractData(response);
  },

  // Tags
  async getTags(): Promise<Tag[]> {
    const response = await apiClient.get('/blog/tags');
    return extractData(response);
  },

  async getPopularTags(limit = 20): Promise<Tag[]> {
    const response = await apiClient.get('/blog/tags/popular', {
      params: { limit }
    });
    return extractData(response);
  },

  async getTagCloud(limit = 30): Promise<{ id: number; name: string; slug: string; post_count: number; weight: number }[]> {
    const response = await apiClient.get('/blog/tags/cloud', {
      params: { limit }
    });
    return extractData(response);
  },

  // Search
  async search(q: string, params?: {
    category_id?: number;
    tag_id?: number;
    page?: number;
    page_size?: number;
  }): Promise<SearchResult> {
    const response = await apiClient.get('/blog/search', {
      params: { q, ...params }
    });
    return extractData(response);
  },

  async getSearchSuggestions(q: string, limit = 5): Promise<{ suggestions: string[] }> {
    const response = await apiClient.get('/blog/search/suggestions', {
      params: { q, limit }
    });
    return extractData(response);
  },

  // Newsletter
  async subscribe(email: string, name?: string, source?: string): Promise<Subscriber> {
    const response = await apiClient.post('/blog/subscribe', {
      email,
      name,
      source
    });
    return extractData(response);
  },

  async confirmSubscription(token: string): Promise<void> {
    await apiClient.post('/blog/subscribe/confirm', { token });
  },

  async unsubscribe(token: string, reason?: string): Promise<void> {
    await apiClient.post('/blog/unsubscribe', { token, reason });
  },

  // Widgets
  async getRecentPostsWidget(limit = 5): Promise<{ posts: PostListItem[]; limit: number }> {
    const response = await apiClient.get('/blog/widgets/recent', {
      params: { limit }
    });
    return extractData(response);
  },

  async getPopularPostsWidget(days = 30, limit = 5): Promise<{ posts: PostListItem[]; period: string }> {
    const response = await apiClient.get('/blog/widgets/popular', {
      params: { days, limit }
    });
    return extractData(response);
  },

  async getTagCloudWidget(limit = 20): Promise<{ tags: { id: number; name: string; slug: string; post_count: number; weight: number }[] }> {
    const response = await apiClient.get('/blog/widgets/tags', {
      params: { limit }
    });
    return extractData(response);
  },

  // Analytics (for tracking)
  async trackView(postId: number, data?: {
    visitor_id?: string;
    session_id?: string;
    referrer_url?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  }): Promise<void> {
    await apiClient.post('/blog/analytics/event', {
      post_id: postId,
      event_type: 'view',
      ...data
    });
  },

  async trackEngagement(postId: number, eventType: string, data?: {
    visitor_id?: string;
    time_on_page?: number;
    scroll_depth?: number;
  }): Promise<void> {
    await apiClient.post('/blog/analytics/event', {
      post_id: postId,
      event_type: eventType,
      ...data
    });
  }
};


// ============ Admin Blog API ============

export const blogAdminApi = {
  // Posts
  async getPosts(params?: {
    status?: string;
    author_id?: number;
    category_id?: number;
    tag_id?: number;
    is_featured?: boolean;
    search?: string;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    page_size?: number;
  }): Promise<PostListResponse> {
    const response = await apiClient.get('/blog/admin/posts', { params });
    return extractData(response);
  },

  async getPost(postId: number): Promise<Post> {
    const response = await apiClient.get(`/blog/admin/posts/${postId}`);
    return extractData(response);
  },

  async createPost(data: CreatePostData): Promise<Post> {
    const response = await apiClient.post('/blog/admin/posts', data);
    return extractData(response);
  },

  async updatePost(postId: number, data: UpdatePostData): Promise<Post> {
    const response = await apiClient.put(`/blog/admin/posts/${postId}`, data);
    return extractData(response);
  },

  async autosavePost(postId: number, data: { title?: string; content?: string; excerpt?: string }): Promise<Post> {
    const response = await apiClient.post(`/blog/admin/posts/${postId}/autosave`, data);
    return extractData(response);
  },

  async publishPost(postId: number): Promise<Post> {
    const response = await apiClient.post(`/blog/admin/posts/${postId}/publish`);
    return extractData(response);
  },

  async deletePost(postId: number): Promise<void> {
    await apiClient.delete(`/blog/admin/posts/${postId}`);
  },

  // Revisions
  async getRevisions(postId: number, limit = 20): Promise<{ revisions: any[]; total: number }> {
    const response = await apiClient.get(`/blog/admin/posts/${postId}/revisions`, {
      params: { limit }
    });
    return extractData(response);
  },

  async rollbackPost(postId: number, revisionId: number, changeSummary?: string): Promise<Post> {
    const response = await apiClient.post(`/blog/admin/posts/${postId}/rollback`, {
      revision_id: revisionId,
      change_summary: changeSummary
    });
    return extractData(response);
  },

  // Bulk operations
  async bulkUpdatePosts(postIds: number[], data: {
    status?: string;
    category_ids?: number[];
    tag_ids?: number[];
    is_featured?: boolean;
  }): Promise<{ success: boolean; affected_count: number; errors: string[] }> {
    const response = await apiClient.post('/blog/admin/posts/bulk-update', {
      post_ids: postIds,
      ...data
    });
    return extractData(response);
  },

  async bulkDeletePosts(postIds: number[]): Promise<{ success: boolean; affected_count: number; errors: string[] }> {
    const response = await apiClient.post('/blog/admin/posts/bulk-delete', {
      ids: postIds
    });
    return extractData(response);
  },

  // Categories
  async createCategory(data: {
    name: string;
    slug?: string;
    description?: string;
    color?: string;
    icon?: string;
    parent_id?: number;
    meta_title?: string;
    meta_description?: string;
    is_active?: boolean;
    display_order?: number;
  }): Promise<Category> {
    const response = await apiClient.post('/blog/admin/categories', data);
    return extractData(response);
  },

  async updateCategory(categoryId: number, data: Partial<{
    name: string;
    slug: string;
    description: string;
    color: string;
    icon: string;
    parent_id: number;
    meta_title: string;
    meta_description: string;
    is_active: boolean;
    display_order: number;
  }>): Promise<Category> {
    const response = await apiClient.put(`/blog/admin/categories/${categoryId}`, data);
    return extractData(response);
  },

  async deleteCategory(categoryId: number): Promise<void> {
    await apiClient.delete(`/blog/admin/categories/${categoryId}`);
  },

  // Tags
  async createTag(data: {
    name: string;
    slug?: string;
    description?: string;
    color?: string;
  }): Promise<Tag> {
    const response = await apiClient.post('/blog/admin/tags', data);
    return extractData(response);
  },

  async updateTag(tagId: number, data: Partial<{
    name: string;
    slug: string;
    description: string;
    color: string;
  }>): Promise<Tag> {
    const response = await apiClient.put(`/blog/admin/tags/${tagId}`, data);
    return extractData(response);
  },

  async deleteTag(tagId: number): Promise<void> {
    await apiClient.delete(`/blog/admin/tags/${tagId}`);
  },

  // Media
  async getMedia(params?: {
    folder?: string;
    media_type?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<{ media: Media[]; total: number; folders: string[] }> {
    const response = await apiClient.get('/blog/admin/media', { params });
    return extractData(response);
  },

  async uploadMedia(file: File, folder?: string, altText?: string): Promise<Media> {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) formData.append('folder', folder);
    if (altText) formData.append('alt_text', altText);

    // Don't set Content-Type header - browser will set it automatically with boundary
    const response = await apiClient.post('/blog/admin/media/upload', formData);
    return extractData(response);
  },

  async updateMedia(mediaId: number, data: {
    alt_text?: string;
    caption?: string;
    folder_path?: string;
  }): Promise<Media> {
    const response = await apiClient.put(`/blog/admin/media/${mediaId}`, data);
    return extractData(response);
  },

  async deleteMedia(mediaId: number): Promise<void> {
    await apiClient.delete(`/blog/admin/media/${mediaId}`);
  },

  // Subscribers
  async getSubscribers(params?: {
    is_active?: boolean;
    is_confirmed?: boolean;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<{ subscribers: Subscriber[]; total: number; active_count: number; pending_count: number }> {
    const response = await apiClient.get('/blog/admin/subscribers', { params });
    return extractData(response);
  },

  async addSubscriber(data: { email: string; name?: string }): Promise<Subscriber> {
    const response = await apiClient.post('/blog/admin/subscribers', data);
    return extractData(response);
  },

  async updateSubscriber(subscriberId: number, data: { is_active?: boolean; name?: string }): Promise<Subscriber> {
    const response = await apiClient.put(`/blog/admin/subscribers/${subscriberId}`, data);
    return extractData(response);
  },

  async deleteSubscriber(subscriberId: number): Promise<void> {
    await apiClient.delete(`/blog/admin/subscribers/${subscriberId}`);
  },

  async exportSubscribers(): Promise<Blob> {
    const response = await apiClient.get('/blog/admin/subscribers/export', {
      responseType: 'blob'
    });
    return extractData(response);
  },

  async sendNewsletter(data: { subject: string; content: string; test_email?: string }): Promise<{ success: boolean; sent_count?: number }> {
    const response = await apiClient.post('/blog/admin/newsletter/send', data);
    return extractData(response);
  },

  // Categories (for admin)
  async getCategories(): Promise<Category[]> {
    const response = await apiClient.get('/blog/categories');
    return extractData(response);
  },

  // Tags (for admin)
  async getTags(): Promise<Tag[]> {
    const response = await apiClient.get('/blog/tags');
    return extractData(response);
  },

  async mergeTags(sourceId: number, targetId: number): Promise<{ success: boolean }> {
    const response = await apiClient.post('/blog/admin/tags/merge', {
      source_id: sourceId,
      target_id: targetId
    });
    return extractData(response);
  },

  // Analytics
  async getAnalytics(params?: { date_range?: string }): Promise<any> {
    const response = await apiClient.get('/blog/admin/analytics', { params });
    return extractData(response);
  },

  async getDashboard(): Promise<AnalyticsSummary> {
    const response = await apiClient.get('/blog/admin/analytics/dashboard');
    return extractData(response);
  },

  async getPostAnalytics(postId: number): Promise<{
    post_id: number;
    title: string;
    total_views: number;
    unique_views: number;
    avg_time_on_page: number;
    avg_scroll_depth: number;
    shares: number;
    top_referrers: { referrer: string; count: number }[];
    views_by_day: { date: string; views: number }[];
    device_breakdown: Record<string, number>;
    country_breakdown: { country: string; count: number }[];
  }> {
    const response = await apiClient.get(`/blog/admin/analytics/posts/${postId}`);
    return extractData(response);
  }
};

export default blogApi;
