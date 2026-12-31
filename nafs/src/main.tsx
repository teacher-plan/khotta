import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import { cloud } from './data/cloud.ts';
import { store } from './data/store.ts';
import './styles/index.css';

// التخزين يُفتح أولًا، ثم تُعرض الواجهة، والمزامنة لا يُنتظر لها
await store.open();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
void navigator.storage?.persist?.().catch(() => {});
document.addEventListener('visibilitychange', () => document.hidden || void store.reload().catch(() => {}));
void cloud.start().catch(() => {});
