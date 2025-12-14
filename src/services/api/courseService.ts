/**
 * Comprehensive Course service
 */

import { apiClient } from './apiClient';

// ==================== Interfaces ====================

export interface Course {
  id: number;
  title: string;
  slug: string;
  description?: string;
  thumbnail_url?: string;
  preview_video_url?: string;
  instructor_id: number;
  instructor_name?: string;
  category_id?: number;
  level: string;
  language: string;
  duration_hours?: number;
  price: number;
  sale_price?: number;
  is_published: boolean;
  is_featured: boolean;
  average_rating: number;
  total_reviews: number;
  total_students: number;
  requirements: string[];
  what_you_learn: string[];
  target_audience: string[];
  tags: string[];
  created_at: string;
  updated_at?: string;
}

export interface CourseListResponse {
  courses: Course[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface CourseFilters {
  category_id?: number;
  level?: string;
  min_price?: number;
  max_price?: number;
  search?: string;
  is_featured?: boolean;
  sort_by?: 'created_at' | 'price' | 'rating' | 'enrollments';
  sort_order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export interface Module {
  id: number;
  course_id: number;
  title: string;
  description?: string;
  sort_order: number;
  is_published: boolean;
  is_free_preview: boolean;
  duration_minutes: number;
  lesson_count: number;
  lessons?: Lesson[];
}

export interface Lesson {
  id: number;
  module_id: number;
  title: string;
  slug: string;
  description?: string;
  content_type: string;
  sort_order: number;
  duration_seconds: number;
  is_published: boolean;
  is_free_preview: boolean;
  is_mandatory: boolean;
  requires_quiz_pass?: boolean;
  passing_score?: number;
}

export interface LessonContent {
  id: number;
  lesson_id: number;
  content_type: string;
  video_url?: string;
  video_provider?: string;
  text_content?: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  embed_code?: string;
  embed_url?: string;
  thumbnail_url?: string;
  duration_seconds: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parent_id?: number;
  course_count: number;
  children?: Category[];
}

export interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  status: string;
  progress_percentage: number;
  enrolled_at: string;
  last_accessed?: string;
  completed_at?: string;
  expires_at?: string;
  course?: {
    id: number;
    title: string;
    slug: string;
    thumbnail_url?: string;
    description?: string;
    instructor_name?: string;
    duration_hours?: number;
  };
}

export interface LessonProgress {
  id: number;
  enrollment_id: number;
  lesson_id: number;
  is_completed: boolean;
  progress_percentage: number;
  watch_time_seconds: number;
  last_position_seconds: number;
  completed_at?: string;
}

export interface CourseProgress {
  enrollment_id: number;
  course_id: number;
  total_lessons: number;
  completed_lessons: number;
  progress_percentage: number;
  lessons: LessonProgress[];
}

export interface Review {
  id: number;
  user_id: number;
  course_id: number;
  rating: number;
  title?: string;
  content?: string;
  is_verified_purchase: boolean;
  helpful_count: number;
  created_at: string;
  user_name?: string;
  instructor_reply?: string;
}

export interface CartItem {
  id: number;
  cart_id: number;
  course_id?: number;
  bundle_id?: number;
  subscription_plan_id?: number;
  item_type: string;
  item_name: string;
  item_thumbnail?: string;
  original_price: number;
  discounted_price?: number;
  coupon_code?: string;
  savings?: number;
  added_at: string;
  // For backward compatibility
  course?: Course;
}

export interface Cart {
  id: number;
  user_id: number;
  items: CartItem[];
  subtotal: number;
  discount_total: number;
  tax_total: number;
  total: number;
  currency: string;
  item_count: number;
  coupon_code?: string;
  // Alias for backward compat
  discount?: number;
}

export interface WishlistItem {
  id: number;
  course_id: number;
  course: Course;
  added_at: string;
}

export interface Certificate {
  id: number;
  user_id: number;
  course_id: number;
  certificate_number: string;
  issued_at: string;
  pdf_url?: string;
  course_title?: string;
  user_name?: string;
}

export interface Quiz {
  id: number;
  lesson_id?: number;
  title: string;
  description?: string;
  time_limit_minutes?: number;
  passing_score: number;
  max_attempts: number;
  shuffle_questions: boolean;
  show_correct_answers: boolean;
  question_count?: number;
}

export interface QuizAttempt {
  id: number;
  quiz_id: number;
  user_id: number;
  score: number;
  passed: boolean;
  time_taken_seconds: number;
  started_at: string;
  completed_at?: string;
}

// ==================== Service Class ====================

class CourseService {
  // ==================== Courses ====================
  
  async getAllCourses(filters?: CourseFilters): Promise<{ success: boolean; data: CourseListResponse }> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) params.append(key, String(value));
      });
    }
    const queryString = params.toString();
    return apiClient.get(`/courses${queryString ? `?${queryString}` : ''}`);
  }

  async getCourse(slug: string): Promise<{ success: boolean; data: { course: Course; category?: any; stats?: any; modules?: Module[] } }> {
    return apiClient.get(`/courses/${slug}`);
  }

  async getCourseById(id: number): Promise<{ success: boolean; data: { course: Course; category?: any; stats?: any; modules?: Module[] } }> {
    return apiClient.get(`/courses/id/${id}`);
  }

  async getFeaturedCourses(limit = 10): Promise<{ success: boolean; data: Course[] }> {
    return apiClient.get(`/courses/featured?limit=${limit}`);
  }

  async searchCourses(query: string): Promise<{ success: boolean; data: Course[] }> {
    return apiClient.get(`/courses?search=${encodeURIComponent(query)}`);
  }

  // Instructor methods
  async createCourse(data: Partial<Course>): Promise<{ success: boolean; data: Course }> {
    return apiClient.post('/courses', data);
  }

  async updateCourse(id: number, data: Partial<Course>): Promise<{ success: boolean; data: Course }> {
    return apiClient.put(`/courses/id/${id}`, data);
  }

  async deleteCourse(id: number): Promise<{ success: boolean }> {
    return apiClient.delete(`/courses/id/${id}`);
  }

  async publishCourse(id: number): Promise<{ success: boolean; data: Course }> {
    return apiClient.post(`/courses/id/${id}/publish`);
  }

  async unpublishCourse(id: number): Promise<{ success: boolean; data: Course }> {
    return apiClient.post(`/courses/id/${id}/unpublish`);
  }

  // ==================== Categories ====================

  async getCategories(): Promise<{ success: boolean; data: Category[] }> {
    return apiClient.get('/courses/categories');
  }

  async getCategoryWithCourses(slug: string): Promise<{ success: boolean; data: Category & { courses: Course[] } }> {
    return apiClient.get(`/courses/categories/${slug}`);
  }

  // ==================== Modules ====================

  async getModules(courseId: number): Promise<{ success: boolean; data: Module[] }> {
    return apiClient.get(`/courses/id/${courseId}/modules`);
  }

  async createModule(courseId: number, data: Partial<Module>): Promise<{ success: boolean; data: Module }> {
    return apiClient.post(`/courses/id/${courseId}/modules`, data);
  }

  async updateModule(moduleId: number, data: Partial<Module>): Promise<{ success: boolean; data: Module }> {
    return apiClient.put(`/courses/modules/${moduleId}`, data);
  }

  async deleteModule(moduleId: number): Promise<{ success: boolean }> {
    return apiClient.delete(`/courses/modules/${moduleId}`);
  }

  async reorderModules(courseId: number, moduleIds: number[]): Promise<{ success: boolean }> {
    return apiClient.post(`/courses/id/${courseId}/modules/reorder`, { module_ids: moduleIds });
  }

  // ==================== Lessons ====================

  async getLessons(moduleId: number): Promise<{ success: boolean; data: Lesson[] }> {
    return apiClient.get(`/courses/modules/${moduleId}/lessons`);
  }

  async getLesson(lessonId: number): Promise<{ success: boolean; data: Lesson & { contents?: LessonContent[] } }> {
    return apiClient.get(`/courses/lessons/${lessonId}`);
  }

  async createLesson(moduleId: number, data: Partial<Lesson>): Promise<{ success: boolean; data: Lesson }> {
    return apiClient.post(`/courses/modules/${moduleId}/lessons`, data);
  }

  async updateLesson(lessonId: number, data: Partial<Lesson>): Promise<{ success: boolean; data: Lesson }> {
    return apiClient.put(`/courses/lessons/${lessonId}`, data);
  }

  async deleteLesson(lessonId: number): Promise<{ success: boolean }> {
    return apiClient.delete(`/courses/lessons/${lessonId}`);
  }

  // ==================== Enrollments ====================

  async getMyEnrollments(): Promise<{ enrollments: Enrollment[]; total: number; page: number; page_size: number }> {
    return apiClient.get('/courses/enrollments');
  }

  async getEnrollment(courseId: number): Promise<{ success: boolean; data: Enrollment }> {
    return apiClient.get(`/courses/enrollments/${courseId}`);
  }

  async enrollInCourse(courseId: number): Promise<{ success: boolean; data: Enrollment }> {
    return apiClient.post(`/courses/enrollments/${courseId}`);
  }

  // ==================== Progress ====================

  async getCourseProgress(courseId: number): Promise<{ success: boolean; data: CourseProgress }> {
    return apiClient.get(`/courses/enrollments/course/${courseId}/progress`);
  }

  async markLessonComplete(lessonId: number): Promise<{ success: boolean; data: LessonProgress }> {
    return apiClient.post(`/courses/lessons/${lessonId}/complete`);
  }

  async updateWatchProgress(lessonId: number, position: number, duration: number): Promise<{ success: boolean }> {
    return apiClient.post(`/courses/lessons/${lessonId}/progress`, {
      position_seconds: position,
      watch_time_seconds: duration
    });
  }

  // ==================== Reviews ====================

  async getCourseReviews(courseId: number, page = 1): Promise<{ success: boolean; data: { reviews: Review[]; total: number } }> {
    return apiClient.get(`/courses/${courseId}/reviews?page=${page}`);
  }

  async createReview(courseId: number, data: { rating: number; title?: string; content?: string }): Promise<{ success: boolean; data: Review }> {
    return apiClient.post(`/courses/${courseId}/reviews`, data);
  }

  async updateReview(reviewId: number, data: { rating?: number; title?: string; content?: string }): Promise<{ success: boolean; data: Review }> {
    return apiClient.put(`/courses/reviews/${reviewId}`, data);
  }

  async deleteReview(reviewId: number): Promise<{ success: boolean }> {
    return apiClient.delete(`/courses/reviews/${reviewId}`);
  }

  async markReviewHelpful(reviewId: number): Promise<{ success: boolean }> {
    return apiClient.post(`/courses/reviews/${reviewId}/helpful`);
  }

  // ==================== Cart ====================

  async getCart(): Promise<{ success: boolean; data: Cart }> {
    return apiClient.get('/cart');
  }

  async addToCart(courseId: number): Promise<{ success: boolean; data: Cart }> {
    return apiClient.post('/cart/add', { course_id: courseId });
  }

  async removeFromCart(itemId: number): Promise<{ success: boolean; data: Cart }> {
    return apiClient.delete(`/cart/item/${itemId}`);
  }

  async clearCart(): Promise<{ success: boolean }> {
    return apiClient.delete('/cart');
  }

  async applyCoupon(code: string): Promise<{ success: boolean; data: Cart }> {
    return apiClient.post('/cart/coupon', { code });
  }

  async removeCoupon(): Promise<{ success: boolean; data: Cart }> {
    return apiClient.delete('/cart/coupon');
  }

  // ==================== Wishlist ====================

  async getWishlist(): Promise<{ success: boolean; data: WishlistItem[] }> {
    return apiClient.get('/wishlist');
  }

  async addToWishlist(courseId: number): Promise<{ success: boolean; data: WishlistItem }> {
    return apiClient.post(`/wishlist/add/${courseId}`);
  }

  async removeFromWishlist(courseId: number): Promise<{ success: boolean }> {
    return apiClient.delete(`/wishlist/${courseId}`);
  }

  async moveToCart(courseId: number): Promise<{ success: boolean }> {
    return apiClient.post(`/wishlist/move-to-cart/${courseId}`);
  }

  async moveAllToCart(): Promise<{ success: boolean }> {
    return apiClient.post('/wishlist/move-all-to-cart');
  }

  // ==================== Checkout ====================

  async checkout(data?: {
    billing_name?: string;
    billing_email?: string;
    billing_address?: string;
    payment_method?: string;
    use_wallet_balance?: boolean;
  }): Promise<{ 
    success: boolean; 
    data: { 
      order_id: number; 
      payment_data: unknown; 
      checkout_url?: string;
      gateway_data?: {
        key_id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        name?: string;
        description?: string;
        prefill?: Record<string, string>;
        checkout_url?: string;
        approval_url?: string;
        session_id?: string;
        client_secret?: string;
        publishable_key?: string;
      };
    } 
  }> {
    return apiClient.post('/cart/checkout', data || {});
  }

  async verifyPayment(orderId: number, paymentData: Record<string, unknown>): Promise<{ success: boolean }> {
    return apiClient.post(`/courses/orders/${orderId}/verify`, paymentData);
  }

  // ==================== Certificates ====================

  async getMyCertificates(): Promise<{ certificates: Certificate[]; total?: number }> {
    return apiClient.get('/courses/certificates');
  }

  async generateCertificate(courseId: number): Promise<{ success: boolean; data: Certificate }> {
    return apiClient.post(`/courses/certificates/generate`, { course_id: courseId });
  }

  async verifyCertificate(certificateNumber: string): Promise<{ success: boolean; data: Certificate }> {
    return apiClient.get(`/courses/certificates/verify/${certificateNumber}`);
  }

  async downloadCertificate(certificateId: number): Promise<Blob> {
    const response = await fetch(`/api/v1/courses/certificates/${certificateId}/download`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      }
    });
    return response.blob();
  }

  // ==================== Quizzes ====================

  async getQuiz(quizId: number): Promise<{ success: boolean; data: Quiz }> {
    return apiClient.get(`/courses/quizzes/${quizId}`);
  }

  async startQuizAttempt(quizId: number): Promise<{ success: boolean; data: QuizAttempt }> {
    return apiClient.post(`/courses/quizzes/${quizId}/attempt`);
  }

  async submitQuiz(attemptId: number, answers: Record<number, unknown>): Promise<{ success: boolean; data: QuizAttempt }> {
    return apiClient.post(`/courses/quizzes/attempts/${attemptId}/submit`, { answers });
  }

  async getQuizAttempts(quizId: number): Promise<{ success: boolean; data: QuizAttempt[] }> {
    return apiClient.get(`/courses/quizzes/${quizId}/attempts`);
  }


}

export const courseService = new CourseService();
