// Application entry point: mount React into the DOM. This file is
// intentionally minimal — it imports global styles and renders the
// top-level `App` component inside React's `StrictMode`.
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
