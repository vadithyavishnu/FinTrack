import React, { useEffect } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import { setNavigate } from './services/api';

const NavigateSetter = () => {
  const navigate = useNavigate();
  useEffect(() => { setNavigate(navigate); }, [navigate]);
  return null;
};

const App = () => (
  <BrowserRouter>
    <NavigateSetter />
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1A2235',
            color: '#E5E7EB',
            border: '1px solid rgba(255,255,255,0.08)',
            fontSize: '13px',
            fontFamily: 'DM Sans, sans-serif',
            borderRadius: '10px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          },
          success: { iconTheme: { primary: '#00C896', secondary: '#0D1117' } },
          error: { iconTheme: { primary: '#FF4C4C', secondary: '#0D1117' } },
          duration: 3000,
        }}
      />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
