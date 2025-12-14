/**
 * Main App Component
 * Renders the router with global layout
 */

import { SnackbarProvider } from './contexts/SnackbarContext';
import AppRouter from './router/index';

function App() {
  return (
    <SnackbarProvider>
      <AppRouter />
    </SnackbarProvider>
  );
}

export default App;


