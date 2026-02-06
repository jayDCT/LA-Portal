
import React, { createContext, useContext, useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { getUserId, getUserRole, getUserData } from '../utils/authStorage';

const DashboardContext = createContext(null);

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};

export const DashboardProvider = ({ children }) => {
  const [dashboardData, setDashboardData] = useState({
    leadStatusCounts: {},
    leadStageCounts: {},
    workStageCounts: {},
    totals: {
      approvedLeads: 0,
      pendingLeads: 0,
      purchasedLeads: 0
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  // Get user data from sessionStorage
  const getUserFromStorage = () => {
    const userId = getUserId();
    let userRole = getUserRole();
    console.log("useerRole,userId :>> ", userRole, userId);
    // Fallback: try to get userRole from stored user data
    if (!userRole) {
      const userData = getUserData();
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          userRole = parsedUser.role;
          console.log('Got userRole from stored user data:', userRole);
        } catch (error) {
          console.error('Failed to parse user data for role:', error);
        }
      }
    }
    
    console.log('Retrieved from storage - userId:', userId, 'userRole:', userRole);
    return { userId, userRole };
  };

  // Initial data fetch on mount
  useEffect(() => {
    // Only fetch if user is authenticated (userId exists)
    const { userId } = getUserFromStorage();
    if (userId) {
      fetchDashboardData();
    }
  }, []);

  // Fetch dashboard data from API
  const fetchDashboardData = async (dashboardFilters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      // Get user data from sessionStorage
      const { userId, userRole } = getUserFromStorage();
      
      // Automatically add userId for non-ADMIN users
      const finalFilters = { ...dashboardFilters };
      if (userRole !== 'admin' && userId) {
        finalFilters.userId = userId;
        finalFilters.role = userRole;
        console.log('Auto-adding userId for non-ADMIN user:', userId);
      }
      
      console.log('Final dashboard filters:', finalFilters);
      const response = await dashboardAPI.getDashboardData(finalFilters);
      setDashboardData(response);
    } catch (err) {
      console.error('❌ Dashboard API - Error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update filters and refetch data
  const updateFilters = (newFilters) => {
    console.log('Previous filters:', filters);
    console.log('New filters received:', newFilters);
    
    // If location is not in newFilters, it means "All Locations" was selected
    // So we should remove the location from filters
    const updatedFilters = { ...filters };
    
    // Update all filters
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key] !== undefined && newFilters[key] !== '') {
        updatedFilters[key] = newFilters[key];
      } else {
        delete updatedFilters[key];
      }
    });
    
    // Specifically handle location - if not provided, remove it
    if (!newFilters.location) {
      delete updatedFilters.location;
    }
    
    console.log('Final filters to apply:', updatedFilters);
    setFilters(updatedFilters);
    
    // Mark as initialized after first filter update
    if (!isInitialized) {
      setIsInitialized(true);
    }
  };

  // Auto-fetch data when filters change (but not on initial mount)
  useEffect(() => {
    if (isInitialized) {
      fetchDashboardData(filters);
    }
  }, [filters, isInitialized]);

  // Refresh dashboard data
  const refreshDashboard = () => {
    fetchDashboardData();
  };

  // Clear error
  const clearError = () => setError(null);

  return (
    <DashboardContext.Provider
      value={{
        dashboardData,
        loading,
        error,
        fetchDashboardData,
        refreshDashboard,
        clearError,
        filters,
        updateFilters,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export default DashboardContext;