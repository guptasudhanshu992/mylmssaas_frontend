/**
 * Router Configuration
 * Defines all application routes with authentication guards
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import { AuthProvider } from '../contexts/AuthContext';
import { ProtectedRoute, GuestRoute } from '../components/RouteGuards';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import Home from '../pages/Home/Home';
import Login from '../pages/Login/Login';
import Signup from '../pages/Signup/Signup';
import Profile from '../pages/Profile/Profile';
import About from '../pages/About/About';
import OAuthCallback from '../pages/Auth/OAuthCallback';
import AdminLogin from '../pages/Admin/AdminLogin';
import AdminDashboard from '../pages/Admin/AdminDashboard';
import { BlogAdminDashboard, PostEditor } from '../pages/Admin';
import { BlogPage, BlogPostPage } from '../pages/Blog';
import {
  NotFoundPage,
} from '../pages/OtherPages';

// Course pages
import CoursesPage from '../pages/CoursesPage';
import CourseDetailPage from '../pages/Courses/CourseDetailPage';
import CoursePlayerPage from '../pages/Courses/CoursePlayerPage';

// Cart pages
import CartPage from '../pages/Cart/CartPage';
import CheckoutPage from '../pages/Cart/CheckoutPage';
import WishlistPage from '../pages/Wishlist/WishlistPage';

// Payment pages
import { PaymentSuccess, PaymentCancel } from '../pages/Payment';

// Dashboard
import StudentDashboardPage from '../pages/Dashboard/StudentDashboardPage';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Header />
          <Box component="main" sx={{ flexGrow: 1 }}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:slug" element={<CourseDetailPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/auth/callback" element={<OAuthCallback />} />
              
              {/* Guest-only routes (redirect to dashboard if authenticated) */}
              <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
              <Route path="/admin/login" element={<GuestRoute><AdminLogin /></GuestRoute>} />
              
              {/* Protected routes (require authentication) */}
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><StudentDashboardPage /></ProtectedRoute>} />
              <Route path="/my-learning" element={<ProtectedRoute><StudentDashboardPage /></ProtectedRoute>} />
              
              {/* Course Player - Full screen learning */}
              <Route path="/learn/:courseSlug" element={<ProtectedRoute><CoursePlayerPage /></ProtectedRoute>} />
              <Route path="/learn/:courseSlug/lesson/:lessonId" element={<ProtectedRoute><CoursePlayerPage /></ProtectedRoute>} />
              
              {/* Cart and Checkout */}
              <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
              
              {/* Payment Callback Pages */}
              <Route path="/payment/success" element={<PaymentSuccess />} />
              <Route path="/payment/cancel" element={<PaymentCancel />} />
              
              {/* Admin routes */}
              <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
              
              {/* Blog Admin routes */}
              <Route path="/admin/blog" element={<ProtectedRoute><BlogAdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/blog/new" element={<ProtectedRoute><PostEditor /></ProtectedRoute>} />
              <Route path="/admin/blog/edit/:id" element={<ProtectedRoute><PostEditor /></ProtectedRoute>} />
              
              {/* Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Box>
          <Footer />
        </Box>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRouter;
