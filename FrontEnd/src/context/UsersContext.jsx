import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usersAPI } from '../services/api';
import { getUserId } from '../utils/authStorage';
import toast from 'react-hot-toast';
import { Check, AlertTriangle } from 'lucide-react';
import { getCurrentUserRole, getCurrentUserInfo, isAdmin } from '../utils/authUtils';

const UsersContext = createContext(null);

export const useUsers = () => {
  const context = useContext(UsersContext);
  if (!context) {
    throw new Error('useUsers must be used within a UsersProvider');
  }
  return context;
};
 
export const UsersProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Utility functions for user role management - imported from authUtils

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const userRole = getCurrentUserRole();
      const adminId = isAdmin() ? getCurrentUserInfo().user_id : sessionStorage.getItem('admin_id');
      const response = await usersAPI.getAll(userRole, adminId);
      setUsers(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
 
  const getUserById = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersAPI.getById(id);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };
 
  const createUser = async (userData, logoFile = null) => {
    try {
      setLoading(true);
      setError(null);
     
      // Add created_by field from authStorage or use a default value
      const createdBy = getUserId() || userData.created_by;
      const userDataWithCreator = { ...userData, created_by: createdBy };
     
      const response = await usersAPI.create(userDataWithCreator, logoFile);
     
      // Handle different response formats
      if (response.user) {
        setUsers(prev => [...prev, response.user]);
        return response.user;
      } else if (response.data) {
        setUsers(prev => [...prev, response.data]);
        return response.data;
      } else {
        setUsers(prev => [...prev, response]);
        return response;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };
 
  const updateUser = async (id, userData, logoFile = null) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersAPI.update(id, userData, logoFile);
      
      // Handle different response formats
      let updated;
      if (response.user) {
        updated = response.user;
      } else if (response.data) {
        updated = response.data;
      } else {
        updated = response;
      }

      setUsers(prev =>
        prev.map(user =>
          user.user_id === id
            ? { ...user, ...updated }
            : user
        )
      );

      return updated;
    } catch (err) {
      // console.error('Error updating user:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };
 
  const deleteUser = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await usersAPI.delete(id);
      setUsers(prev =>
        prev.filter(user => user.user_id !== id)
      );
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };
 
  const clearError = () => setError(null);
 
  return (
    <UsersContext.Provider
      value={{
        users,
        loading,
        error,
        fetchUsers,
        getUserById,
        createUser,
        updateUser,
        deleteUser,
        clearError,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
};
 
export default UsersContext;
 
 