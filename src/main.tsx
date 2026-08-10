import { saveDocument } from './lib/api';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Handle Google OAuth implicit flow callback if inside popup
if (typeof window !== 'undefined' && window.location.hash) {
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');
  if (accessToken) {
    if (window.opener) {
      window.opener.postMessage({ type: 'oauth-token', token: accessToken }, window.location.origin);
      window.close();
    }
  }
}

// Ensure legacy mock helpers exist as safe no-ops to avoid any runtime exceptions
(window as any).__commitStagedChanges = () => {};
(window as any).__revertStagedChanges = () => {};


// In-memory storage for non-session keys to avoid using native browser local storage
const inMemoryStorage = new Map<string, string>();

const SESSION_KEYS = [
  'school_is_logged_in',
  'school_current_email',
  'school_current_name',
  'school_current_worker_id',
  'school_active_role',
  'school_active_student_id',
  'app_header_visible',
  'app_sidebar_visible',
  'app_theme_mode',
  'selected_period',
  'official_active_period',
  'fast_print_enabled',
  'zenclass_official_blank_production_v17',
  'zenclass_official_periods_v4'
];

function isSessionKey(key: string): boolean {
  if (!key) return false;
  if (key.startsWith('vite-')) return true;
  if (key.startsWith('firebase:')) return true;
  if (key.startsWith('zenclass_db_')) return true;
  if (key.startsWith('zenclass_gmail_')) return true;
  if (key.startsWith('zenclass_custom_oauth_')) return true;
  return SESSION_KEYS.includes(key);
}

const originalSetItem = Storage.prototype.setItem;
const originalGetItem = Storage.prototype.getItem;
const originalRemoveItem = Storage.prototype.removeItem;
const originalClear = Storage.prototype.clear;

Storage.prototype.setItem = function(key: string, value: string) {
  if (this === localStorage && !isSessionKey(key)) {
    inMemoryStorage.set(key, value);
    if (typeof window !== 'undefined') {
      let parsed = value;
      try { parsed = JSON.parse(value); } catch(e) {}
      saveDocument('system_state', key, { value: parsed }).catch(() => {});
    }
  } else {
    originalSetItem.call(this, key, value);
  }
};

Storage.prototype.getItem = function(key: string): string | null {
  if (this === localStorage && !isSessionKey(key)) {
    return inMemoryStorage.get(key) ?? null;
  } else {
    return originalGetItem.call(this, key);
  }
};

Storage.prototype.removeItem = function(key: string) {
  if (this === localStorage && !isSessionKey(key)) {
    inMemoryStorage.delete(key);
    if (typeof window !== 'undefined') {
      saveDocument('system_state', key, { value: null }).catch(() => {});
    }
  } else {
    originalRemoveItem.call(this, key);
  }
};

Storage.prototype.clear = function() {
  if (this === localStorage) {
    inMemoryStorage.clear();
    originalClear.call(this);
  } else {
    originalClear.call(this);
  }
};

// Also set directly on localStorage object to be absolutely sure
localStorage.setItem = Storage.prototype.setItem;
localStorage.getItem = Storage.prototype.getItem;
localStorage.removeItem = Storage.prototype.removeItem;
localStorage.clear = Storage.prototype.clear;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
