import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import MainRoutes from './routes/MainRoutes';
import { AuthProvider } from "./AuthContext";
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider>
      <AuthProvider>
        <MainRoutes />
      </AuthProvider>
    </MantineProvider>
  </StrictMode>
);
