import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from './components/ui/sonner';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <LazyMotion features={domAnimation} strict>
          <ThemeProvider>
            <AuthProvider>
              <NotificationProvider>
                <App />
                <Toaster />
              </NotificationProvider>
            </AuthProvider>
          </ThemeProvider>
        </LazyMotion>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
