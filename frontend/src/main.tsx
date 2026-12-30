import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router';
import ClerkWithRouter from './config/ClerkWithRouter.tsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ClerkWithRouter>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#FFFFFF',
                color: '#0B0B0B',
                border: '2px solid #0B0B0B',
                borderRadius: '16px',
                boxShadow: '3px 3px 0 #0B0B0B',
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 500,
                padding: '10px 14px',
              },
              success: { iconTheme: { primary: '#0B0B0B', secondary: '#F8D7DA' } },
              error: { duration: 4000, iconTheme: { primary: '#E10600', secondary: '#FFFFFF' } },
              loading: { iconTheme: { primary: '#E10600', secondary: '#F8D7DA' } },
            }}
          />
        </ClerkWithRouter>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
)
