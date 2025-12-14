# LMS SaaS Platform - Frontend

## React + Vite + Material-UI Frontend

Modern, responsive frontend for the Learning Management System.

### Features

- ✅ **React 18** with TypeScript
- ✅ **Vite** for fast development
- ✅ **Material-UI (MUI)** components
- ✅ **React Router** for navigation
- ✅ **Zustand** for state management
- ✅ **Axios** with interceptors
- ✅ **JWT Authentication** handling
- ✅ **Form Validation**
- ✅ **Responsive Design**
- ✅ **Dark/Light Theme** support

### Project Structure

```
frontend/
├── src/
│   ├── config/          # Configuration
│   ├── services/        # API services
│   │   └── api/         # API client & services
│   ├── store/           # Zustand stores
│   ├── theme/           # MUI theme
│   ├── pages/           # Page components
│   ├── components/      # Reusable components
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── public/              # Static assets
├── index.html
├── package.json
└── vite.config.ts
```

### Quick Start

#### 1. Installation

```bash
cd frontend

# Install dependencies
npm install
```

#### 2. Configuration

Create `.env` file:

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=LMS Platform
```

#### 3. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

#### 4. Build for Production

```bash
npm run build

# Preview production build
npm run preview
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

### Pages

#### Public Pages
- `/login` - User login
- `/register` - User registration

#### Protected Pages
- `/dashboard` - User dashboard
- `/courses` - Browse courses
- `/courses/:id` - Course details
- `/profile` - User profile

### API Integration

#### Authentication

```typescript
import { authService } from '@/services/api/authService';

// Login
await authService.login({ email, password });

// Register
await authService.register({ email, username, password });

// Get current user
const user = await authService.getCurrentUser();

// Logout
authService.logout();
```

#### Courses

```typescript
import { courseService } from '@/services/api/courseService';

// Get all courses
const courses = await courseService.getAllCourses();

// Get course by ID
const course = await courseService.getCourse(id);

// Create course
await courseService.createCourse(data);
```

### State Management

Using Zustand for global state:

```typescript
import { useAuthStore } from '@/store/authStore';

function Component() {
  const { user, login, logout } = useAuthStore();
  
  // Use state...
}
```

### Theme Customization

Edit `src/theme/theme.ts`:

```typescript
export const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#9c27b0',
    },
  },
  // ... more customization
});
```

### Components

Create reusable components:

```typescript
// src/components/CourseCard.tsx
import { Card, CardContent, Typography } from '@mui/material';

export function CourseCard({ course }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{course.title}</Typography>
        <Typography>{course.description}</Typography>
      </CardContent>
    </Card>
  );
}
```

### Routing

Protected routes with authentication:

```typescript
<Route
  path="/dashboard"
  element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" />}
/>
```

### API Client

Axios client with automatic token refresh:

```typescript
// Request interceptor adds token
config.headers.Authorization = `Bearer ${token}`;

// Response interceptor handles 401 and refreshes token
if (error.response?.status === 401) {
  // Refresh token logic
}
```

### Styling

Using MUI's `sx` prop for styling:

```typescript
<Box sx={{ mt: 4, mb: 2, p: 3, borderRadius: 2 }}>
  {/* Content */}
</Box>
```

### Form Handling

Using react-hook-form (optional):

```typescript
import { useForm } from 'react-hook-form';

const { register, handleSubmit, errors } = useForm();

<form onSubmit={handleSubmit(onSubmit)}>
  <TextField {...register('email', { required: true })} />
</form>
```

### Environment Variables

Access in code:

```typescript
const apiUrl = import.meta.env.VITE_API_BASE_URL;
```

### Building & Deployment

#### Build

```bash
npm run build
```

Output in `dist/` folder.

#### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

#### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy
```

#### Deploy to Static Host

Upload `dist/` folder to:
- AWS S3 + CloudFront
- Cloudflare Pages
- GitHub Pages
- Any static hosting

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Performance Optimization

- Code splitting with React.lazy()
- Image optimization
- Bundle size optimization
- Caching strategies
- Service Workers (PWA)

### Best Practices

- TypeScript for type safety
- Component composition
- Custom hooks for logic reuse
- Error boundaries
- Loading states
- Empty states
- Responsive design
- Accessibility (a11y)

### Development Tips

#### Hot Module Replacement

Vite provides instant HMR for fast development.

#### VS Code Extensions

- ESLint
- Prettier
- TypeScript + JavaScript
- Material-UI Snippets

### Troubleshooting

#### API Connection Issues

Check CORS settings in backend and API URL in `.env`.

#### Build Errors

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

### Contributing

1. Follow TypeScript best practices
2. Use MUI components
3. Write tests for components
4. Follow the existing code structure
5. Update documentation

### License

MIT License
