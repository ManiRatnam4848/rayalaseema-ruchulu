import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { SiteDataProvider } from './context/SiteDataContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <SiteDataProvider>
      <App />
    </SiteDataProvider>
  </BrowserRouter>
);
