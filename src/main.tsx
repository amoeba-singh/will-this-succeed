import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { applyBrandPalette } from '@/config/useBrand';
import { startPersistence } from '@/core/persistence';
import './config/tokens.css';
import './config/responsive.css';

applyBrandPalette();
startPersistence();

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
