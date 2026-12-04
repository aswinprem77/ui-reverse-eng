import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './theme.css';
import './nexora.css';
import './styles/extracted.css';
import './styles/reference-adapter.css';
import './styles/brand.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
