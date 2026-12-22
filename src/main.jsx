import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import './style.css';

const root = document.getElementById('root');
const site = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
// The guide's pages come with their text in place. See server/pages.js.
if (root.hasChildNodes()) hydrateRoot(root, site);
else createRoot(root).render(site);
