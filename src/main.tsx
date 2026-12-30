import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pt-sans/latin-400.css';
import '@fontsource/pt-sans/latin-400-italic.css';
import '@fontsource/pt-sans/latin-700.css';
import '@fontsource/pt-sans/latin-ext-400.css';
import '@fontsource/pt-sans/latin-ext-400-italic.css';
import '@fontsource/pt-sans/latin-ext-700.css';
import '@fontsource/pt-sans/cyrillic-400.css';
import '@fontsource/pt-sans/cyrillic-400-italic.css';
import '@fontsource/pt-sans/cyrillic-700.css';
import './styles/main.css';
import { App } from './App';
import { loadPrefs } from './game/storage';
import { browserLanguage, setLanguage } from './i18n';
// The player's own choice comes first, then the browser's language. If the file cannot be loaded, the game starts in English.
void setLanguage(loadPrefs().language ?? browserLanguage()).then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>));
