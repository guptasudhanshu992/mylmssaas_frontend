/**
 * Environment configuration
 */

interface Config {
  apiBaseUrl: string;
  appName: string;
  environment: string;
}

const config: Config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  appName: import.meta.env.VITE_APP_NAME || 'LMS Platform',
  environment: import.meta.env.MODE || 'development',
};

export default config;
