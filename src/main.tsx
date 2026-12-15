import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './styles/themes.css';
import './styles/shell.css';
import './styles/bookshelf.css';
import './styles/reader.css';
import './styles/drawers.css';
import './styles/motion.css';
import './styles/portraits.css';
import './styles/battle.css';
import './styles/accessibility.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
