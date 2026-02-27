/**
 * Test file to demonstrate the Remember Me functionality
 * This would typically be run with a testing framework like Jest
 */

import { 
  getToken, 
  setToken, 
  clearAllAuthData, 
  storeAuthSession,
  isRememberMeEnabled,
  setCompany,
  setTheme
} from './authStorage.js';

// Mock localStorage and sessionStorage for testing
const mockLocalStorage = {};
const mockSessionStorage = {};

global.localStorage = {
  getItem: (key) => mockLocalStorage[key] || null,
  setItem: (key, value) => { mockLocalStorage[key] = value; },
  removeItem: (key) => { delete mockLocalStorage[key]; },
  clear: () => { Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]); }
};

global.sessionStorage = {
  getItem: (key) => mockSessionStorage[key] || null,
  setItem: (key, value) => { mockSessionStorage[key] = value; },
  removeItem: (key) => { delete mockSessionStorage[key]; },
  clear: () => { Object.keys(mockSessionStorage).forEach(key => delete mockSessionStorage[key]); }
};


clearAllAuthData();
setToken('test-token-persistent', true);



clearAllAuthData();
setToken('test-token-session', false);


// Test 3: Complete auth session with Remember Me = true
clearAllAuthData();
storeAuthSession({
  token: 'complete-session-token',
  user: { id: '123', name: 'Test User', role: 'admin' },
  rememberMe: true,
  email: 'test@example.com'
});


// Test 4: Complete auth session with Remember Me = false
clearAllAuthData();
storeAuthSession({
  token: 'complete-session-token',
  user: { id: '123', name: 'Test User', role: 'admin' },
  rememberMe: false,
  email: 'test@example.com'
});

// Test 5: Session should persist company/theme to correct storage
clearAllAuthData();
storeAuthSession({
  token: 'theme-token',
  user: { id: '456', name: 'Another', role: 'user', company: 'Acme', theme: '#abc' },
  rememberMe: true,
  email: 'another@example.com'
});
console.assert(localStorage.getItem('company') === 'Acme', 'company should be stored in localStorage');
console.assert(localStorage.getItem('theme') === '#abc', 'theme should be stored in localStorage');

// Test 6: Setting them directly via helpers
clearAllAuthData();
setCompany('Foo');
setTheme('#123');
console.assert(sessionStorage.getItem('company') === 'Foo', 'company helper writes to session when rememberMe false');
console.assert(sessionStorage.getItem('theme') === '#123', 'theme helper writes to session when rememberMe false');

