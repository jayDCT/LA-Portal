// Shared authentication utility functions

/**
 * Get the current user's role from localStorage or sessionStorage
 * @returns {string} The current user's role, defaults to 'tele_caller'
 */
export const getCurrentUserRole = () => {
  const directRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
  
  if (directRole) {
    return directRole;
  }
  
  const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
  
  if (userData) {
    try {
      const parsed = JSON.parse(userData);
      if (parsed.role) {
        return parsed.role;
      }
    } catch (e) {
      console.error('❌ getCurrentUserRole - error parsing userData:', e);
    }
  }
  
  return 'tele_caller';
};

/**
 * Get the current user's info from localStorage or sessionStorage
 * @returns {object} The current user's info with user_id, name, role, calculation, created_by
 */
export const getCurrentUserInfo = () => {
  const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
  
  if (userData) {
    try {
      const parsed = JSON.parse(userData);
      return {
        user_id: parsed._id || parsed.id || parsed.user_id || 'unknown_user',
        name: parsed.name || parsed.fullName || 'Unknown User',
        role: parsed.role || 'tele_caller',
        calculation: parsed.calculation || 'no',
        created_by: parsed.created_by
      };
    } catch (e) {
      console.error('❌ Error parsing user data from storage:', e);
    }
  }
  
  // Fallback values when no user data is found
  return {
    user_id: 'unknown_user',
    name: 'Unknown User',
    role: 'tele_caller',
    calculation: 'no',
    created_by: null
  };
};

/**
 * Check if the current user is an admin
 * @returns {boolean} True if the current user is admin or super_admin
 */
export const isAdmin = () => {
  const role = getCurrentUserRole();
  return role === 'admin' || role === 'super_admin';
};
