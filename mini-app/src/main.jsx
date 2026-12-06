import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { setupTelegram } from './telegram.js';
import './styles.css';

setupTelegram();

createRoot(document.getElementById('root')).render(<App />);
