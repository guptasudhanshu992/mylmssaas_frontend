/**
 * Content Hub - Unified content management interface
 * Combines: Courses, Blog Posts, Categories, Tags, Media Library
 */

import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import ArticleIcon from '@mui/icons-material/Article';
import CategoryIcon from '@mui/icons-material/Category';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import RefreshIcon from '@mui/icons-material/Refresh';

// Import existing components
import CourseManagement from './CourseManagement';
import BlogManagement from './BlogManagement';
import CategoryManagement from './CategoryManagement';
import TagManagement from './TagManagement';
import MediaLibrary from './MediaLibrary';
import { useEffect } from 'react';

const ContentHub = ({ section = 'courses' }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Map section prop to activeTab index
  const getSectionIndex = (sectionId) => {
    switch (sectionId) {
      case 'courses': return 0;
      case 'blog-posts': return 1;
      case 'categories': return 2;
      case 'tags': return 3;
      case 'media-library': return 4;
      default: return 0;
    }
  };
  
  const [activeTab, setActiveTab] = useState(getSectionIndex(section));
  
  // Update activeTab when section prop changes
  useEffect(() => {
    setActiveTab(getSectionIndex(section));
  }, [section]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" fontWeight={700}>
          {activeTab === 0 ? 'Course Management' : activeTab === 1 ? 'Blog Management' : activeTab === 2 ? 'Categories' : activeTab === 3 ? 'Tags' : 'Media Library'}
        </Typography>
      </Box>

      {/* Courses Section */}
      {activeTab === 0 && (
        <Box sx={{ pt: 3 }}>
        <CourseManagement />
        </Box>
      )}

      {/* Blog Posts Section */}
      {activeTab === 1 && (
        <Box sx={{ pt: 3 }}>
        <BlogManagement />
        </Box>
      )}

      {/* Categories Section */}
      {activeTab === 2 && (
        <Box sx={{ pt: 3 }}>
        <CategoryManagement />
        </Box>
      )}

      {/* Tags Section */}
      {activeTab === 3 && (
        <Box sx={{ pt: 3 }}>
        <TagManagement />
        </Box>
      )}

      {/* Media Library Section */}
      {activeTab === 4 && (
        <Box sx={{ pt: 3 }}>
        <MediaLibrary />
        </Box>
      )}
    </Box>
  );
};

export default ContentHub;
