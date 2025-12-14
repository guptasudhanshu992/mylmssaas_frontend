import { Container, Typography, Box, Button } from '@mui/material';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h3" gutterBottom>
          Welcome, {user?.full_name || user?.username}!
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph>
          Email: {user?.email}
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph>
          Role: {user?.role}
        </Typography>
        
        <Box sx={{ mt: 4 }}>
          <Button
            variant="contained"
            onClick={() => navigate('/courses')}
            sx={{ mr: 2 }}
          >
            View Courses
          </Button>
          
          <Button variant="outlined" onClick={handleLogout}>
            Logout
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
