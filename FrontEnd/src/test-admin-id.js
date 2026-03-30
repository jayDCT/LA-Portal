// Test file to demonstrate admin_id storage and retrieval
// This file can be used to verify that the admin_id is properly stored after login

import { getAdminId } from './utils/authStorage';

// Function to test admin_id storage
export const testAdminIdStorage = () => {
  const adminId = getAdminId();
  return adminId || null;
};

// Function to check both localStorage and sessionStorage
export const checkBothStorages = () => {
  const localStorageAdminId = localStorage.getItem('admin_id');
  const sessionStorageAdminId = sessionStorage.getItem('admin_id');
  return {
    localStorage: localStorageAdminId,
    sessionStorage: sessionStorageAdminId
  };
};

// Example usage in a component:
/*
import { useAuth } from './context/AuthContext';
import { testAdminIdStorage, checkBothStorages } from './test-admin-id';

function MyComponent() {
  const { adminId } = useAuth();
  
  const handleTest = () => {
    testAdminIdStorage();
    checkBothStorages();
  };
  
  return (
    <div>
      <p>Admin ID: {adminId || 'Not available'}</p>
      <button onClick={handleTest}>Test Admin ID Storage</button>
    </div>
  );
}
*/
