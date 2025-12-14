/**
 * Marketing Hub - Marketing and newsletter management
 * Contains: Newsletter Management, Email Campaigns (future), Promotions (future)
 */

import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import CampaignIcon from '@mui/icons-material/Campaign';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import RefreshIcon from '@mui/icons-material/Refresh';

// Import existing component
import NewsletterManagement from './NewsletterManagement';
import { useEffect } from 'react';

const MarketingHub = ({ section = 'newsletter' }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Map section prop to activeTab index
  const getSectionIndex = (sectionId) => {
    switch (sectionId) {
      case 'newsletter': return 0;
      case 'campaigns': return 1;
      case 'promotions': return 2;
      default: return 0;
    }
  };
  
  const [activeTab, setActiveTab] = useState(getSectionIndex(section));
  
  // Update activeTab when section prop changes
  useEffect(() => {
    setActiveTab(getSectionIndex(section));
  }, [section]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" fontWeight={700}>
          {activeTab === 0 ? 'Newsletter' : activeTab === 1 ? 'Campaigns' : 'Promotions & Discounts'}
        </Typography>
      </Box>

      {/* Newsletter Section */}
      {activeTab === 0 && (
        <Box sx={{ pt: 3 }}>
        <NewsletterManagement />
        </Box>
      )}

      {/* Email Campaigns Section (Coming Soon) */}
      {activeTab === 1 && (
        <Box sx={{ pt: 3 }}>
          <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <CampaignIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" fontWeight={600} gutterBottom>
              Email Campaigns
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Create and manage email marketing campaigns. Coming soon!
            </Typography>
            <Alert severity="info" sx={{ maxWidth: 400, mx: 'auto' }}>
              This feature is under development and will be available in a future update.
            </Alert>
          </CardContent>
        </Card>
        </Box>
      )}

      {/* Promotions Section (Coming Soon) */}
      {activeTab === 2 && (
        <Box sx={{ pt: 3 }}>
          <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <LocalOfferIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" fontWeight={600} gutterBottom>
              Promotions & Discounts
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Manage promotional campaigns, coupon codes, and discounts. Coming soon!
            </Typography>
            <Alert severity="info" sx={{ maxWidth: 400, mx: 'auto' }}>
              This feature is under development and will be available in a future update.
            </Alert>
          </CardContent>
        </Card>
        </Box>
      )}
    </Box>
  );
};

export default MarketingHub;
