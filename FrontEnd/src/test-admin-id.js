// Test file to demonstrate admin_id storage and retrieval
// This file can be used to verify that the admin_id is properly stored after login

import { getAdminId } from './utils/authStorage';

// Function to test admin_id storage
export const testAdminIdStorage = () => {
  console.log('Testing admin_id storage...');
  
  // Get the stored admin_id
  const adminId = getAdminId();
  
  if (adminId) {
    console.log('✅ admin_id found in storage:', adminId);
    console.log('✅ admin_id type:', typeof adminId);
    return adminId;
  } else {
    console.log('❌ No admin_id found in storage');
    return null;
  }
};

// Function to check both localStorage and sessionStorage
export const checkBothStorages = () => {
  console.log('Checking both storage types...');
  
  const localStorageAdminId = localStorage.getItem('admin_id');
  const sessionStorageAdminId = sessionStorage.getItem('admin_id');
  
  console.log('localStorage admin_id:', localStorageAdminId);
  console.log('sessionStorage admin_id:', sessionStorageAdminId);
  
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
    console.log('adminId from AuthContext:', adminId);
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
