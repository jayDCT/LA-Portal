import { useState, useEffect } from 'react';

/**
 * Hook to check calculation permission based on session storage
 * Returns whether calculation features should be shown/hidden
 */
export const useCalculationPermission = () => {
  const [hasCalculationPermission, setHasCalculationPermission] = useState(true);

  useEffect(() => {
    // Get user data from session storage
    const userData = sessionStorage.getItem('user');
    
    if (userData) {
      try {
        const user = JSON.parse(userData);
        // Check calculation status - default to true if not present
        const calculationStatus = user.calculation || 'yes';
        setHasCalculationPermission(calculationStatus === 'yes');
      } catch (error) {
        console.error('Error parsing user data from session storage:', error);
        setHasCalculationPermission(true); // Default to true on error
      }
    } else {
      // No user data found, default to true
      setHasCalculationPermission(true);
    }
  }, []);

  return hasCalculationPermission;
};
