import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { NotesProvider } from './context/NotesContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';

const Auth = React.lazy(() => import('./pages/Auth'));
const Dashboard = React.lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotesProvider>
          <div className="noise-bg" />
          <ErrorBoundary>
            <Router>
              <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center aurora-bg"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>}>
                <Routes>
                  <Route path="/auth" element={<Auth />} />
                  <Route 
                    path="/" 
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } 
                  />
                </Routes>
              </React.Suspense>
            </Router>
          </ErrorBoundary>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              className: '!bg-glass/80 !backdrop-blur-md !text-foreground !border !border-border/50',
              style: {
                background: 'var(--color-glass)',
                color: 'var(--color-foreground)',
              },
            }}
          />
        </NotesProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
