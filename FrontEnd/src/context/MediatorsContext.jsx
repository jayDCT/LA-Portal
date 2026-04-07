import React, { createContext, useContext, useState } from 'react';
import { mediatorsAPI } from '../services/api';
import toast from 'react-hot-toast';

const MediatorsContext = createContext(null);

export const useMediators = () => {
  const context = useContext(MediatorsContext);
  if (!context) {
    throw new Error('useMediators must be used within a MediatorsProvider');
  }
  return context;
};

export const MediatorsProvider = ({ children }) => {
  const [mediators, setMediators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetched, setFetched] = useState(false);
  const [lastUserKey, setLastUserKey] = useState(null);

  const fetchMediators = async (force = false) => {
    // Use the same pattern as other contexts
    const getCurrentUserRole = () => {
      const directRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
      if (directRole) return directRole;
      
      const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          if (parsed.role) return parsed.role;
        } catch (e) {
          console.error('❌ getCurrentUserRole - error parsing userData:', e);
        }
      }
      return 'tele_caller';
    };

    const getCurrentUserInfo = () => {
      const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          return {
            user_id: parsed._id || parsed.id || parsed.user_id || 'unknown_user',
            name: parsed.name || parsed.fullName || 'Unknown User',
            role: parsed.role || 'tele_caller'
          };
        } catch (e) {
          console.error('❌ Error parsing user data from storage:', e);
        }
      }
      return {
        user_id: 'unknown_user',
        name: 'Unknown User',
        role: 'tele_caller'
      };
    };

    const isAdmin = () => {
      const role = getCurrentUserRole();
      return role === 'admin' || role === 'super_admin';
    };

    const userRole = getCurrentUserRole();
    const adminId = isAdmin() ? getCurrentUserInfo().user_id : sessionStorage.getItem('admin_id');
    const currentUserKey = `${userRole}-${adminId}`;
    
    // Prevent multiple simultaneous calls unless forced or user changed
    if (!force && (loading || (fetched && lastUserKey === currentUserKey))) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await mediatorsAPI.getAll(userRole, adminId);
      setMediators(response);
      setFetched(true);
      setLastUserKey(currentUserKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getMediatorById = async (id) => {
    try {
      setLoading(true);
      setError(null);
      return await mediatorsAPI.getById(id);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getMediatorByPhone = async (phoneNumber) => {
    try {
      setLoading(true);
      setError(null);
      
      // Get current user info for admin_id filtering
      const getCurrentUserInfo = () => {
        const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            return {
              user_id: parsed._id || parsed.id || parsed.user_id || 'unknown_user',
              name: parsed.name || parsed.fullName || 'Unknown User',
              role: parsed.role || 'tele_caller'
            };
          } catch (e) {
            console.error('❌ Error parsing user data from storage:', e);
          }
        }
        return {
          user_id: 'unknown_user',
          name: 'Unknown User',
          role: 'tele_caller'
        };
      };

      const isAdmin = () => {
        const role = getCurrentUserInfo().role;
        return role === 'admin' || role === 'super_admin';
      };

      const adminId = isAdmin() ? getCurrentUserInfo().user_id : sessionStorage.getItem('admin_id');
      
      return await mediatorsAPI.getByPhone(phoneNumber, getCurrentUserInfo().role, adminId);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createMediator = async (mediatorData, files = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await mediatorsAPI.create(mediatorData, files);
      setMediators(prev => [...prev, response.data]);
      // Reset fetched state to allow refetching if needed
      setFetched(false);
      return response.data;
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateMediator = async (id, mediatorData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await mediatorsAPI.update(id, mediatorData);
      const updated = response.data ?? response;

      setMediators(prev =>
        prev.map(m =>
          m._id === id ? { ...m, ...updated } : m
        )
      );

      // Reset fetched state to allow refetching if needed
      setFetched(false);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteMediator = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await mediatorsAPI.delete(id);

      // Remove the deleted mediator from local state
      setMediators(prev => prev.filter(m => m._id !== id));

      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  const refetchMediators = async () => {
    setFetched(false);
    await fetchMediators(true); // Force the fetch to bypass the fetched check
  };

  return (
    <MediatorsContext.Provider
      value={{
        mediators,
        loading,
        error,
        fetched,
        fetchMediators,
        refetchMediators,
        getMediatorById,
        getMediatorByPhone,
        createMediator,
        updateMediator,
        deleteMediator,
        clearError,
      }}
    >
      {children}
    </MediatorsContext.Provider>
  );
};

export default MediatorsContext;
