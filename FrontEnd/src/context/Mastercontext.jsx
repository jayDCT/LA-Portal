import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { locationsAPI, typesAPI, propertyTypesAPI, stagesAPI } from '@/services/api';
import { useAuth } from './AuthContext';

const MasterContext = createContext();

export const useMaster = () => {
  const context = useContext(MasterContext);
  if (!context) {
    throw new Error('useMaster must be used within a MasterProvider');
  }
  return context;
};

export const MasterProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  
  // Utility functions for user role management
  const getCurrentUserRole = useCallback(() => {
    // Use authStorage utility to get role from proper storage (localStorage or sessionStorage)
    const directRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole')

    if (directRole) {
      return directRole
    }

    // Use authStorage utility to get user data from proper storage
    const userData = localStorage.getItem('user') || sessionStorage.getItem('user')

    if (userData) {
      try {
        const parsed = JSON.parse(userData)

        if (parsed.role) {
          return parsed.role
        }
      } catch (e) {
        console.error('❌ getCurrentUserRole - error parsing userData:', e)
      }
    }

    return 'tele_caller'
  }, []);

  const isAdmin = useCallback(() => {
    const role = getCurrentUserRole();
    return role === 'admin' || role === 'super_admin';
  }, [getCurrentUserRole]);

  const getCurrentUserInfo = useCallback(() => {
    // Use authStorage utility to get user data from proper storage (localStorage or sessionStorage)
    const userData = localStorage.getItem('user') || sessionStorage.getItem('user')
    if (userData) {
      try {
        const parsed = JSON.parse(userData)
        return {
          user_id: parsed._id || parsed.id || parsed.user_id || 'unknown_user',
          name: parsed.name || parsed.fullName || 'Unknown User',
          role: parsed.role || 'tele_caller'
        }
      } catch (e) {
        console.error('❌ Error parsing user data from storage:', e)
      }
    }

    // Fallback values when no user data is found
    const fallbackUser = {
      user_id: 'unknown_user',
      name: 'Unknown User',
      role: 'tele_caller'
    }
    return fallbackUser
  }, []);

  // Single source of truth for all masters data
  const [masters, setMasters] = useState({
    locations: [],
    regions: [],
    zones: [],
    types: [],
    propertyTypes: [],
    stages: [],
  });
  
  const [loading, setLoading] = useState({
    locations: false,
    regions: false, 
    zones: false,
    types: false,
    propertytype: false,
    stages: false,
  });
  
  const [error, setError] = useState({
    locations: null,
    regions: null,
    zones: null,
    types: null,
    propertytype: null,
    stages: null,
  });

  // Fetch locations from API
  const fetchLocations = useCallback(async () => {
    setLoading(prev => ({ ...prev, locations: true, regions: true, zones: true }));
    setError(prev => ({ ...prev, locations: null, regions: null, zones: null }));
    try {
      const userRole = getCurrentUserRole();
      // For admin users: send their own user_id as admin_id
      // For non-admin users: get admin_id from session storage
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      const locationsData = await locationsAPI.getAll(userRole, adminId);
      // Transform API data to match component structure
      const transformedLocations = locationsData.map(loc => ({
        id: loc._id,
        name: loc.location,
        status: loc.status,
        regions: loc.regions || [],
        created_by: loc.created_by,
        created_at: loc.created_at,
        updated_at: loc.updated_at,
        updated_by: loc.updated_by
      }));
      
      // Extract regions and zones from locations data
      const transformedRegions = [];
      const transformedZones = [];
      
      locationsData.forEach(location => {
        if (location.regions && location.regions.length > 0) {
          location.regions.forEach(region => {
            transformedRegions.push({
              id: region._id,
              location: location.location,
              region: region.region,
              zones: region.zones || []
            });
            
            if (region.zones && region.zones.length > 0) {
              region.zones.forEach(zone => {
                transformedZones.push({
                  id: zone._id,
                  location: location.location,
                  region: region.region,
                  zone: zone.zone
                });
              });
            }
          });
        }
      });
      
      setMasters(prev => ({ 
        ...prev, 
        locations: transformedLocations,
        regions: transformedRegions,
        zones: transformedZones
      }));
    } catch (err) {
      setError(prev => ({ 
        ...prev, 
        locations: err.message, 
        regions: err.message, 
        zones: err.message 
      }));
      console.error('Failed to fetch locations:', err);
    } finally {
      setLoading(prev => ({ ...prev, locations: false, regions: false, zones: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // Fetch types from API
  const fetchTypes = useCallback(async () => {
    setLoading(prev => ({ ...prev, types: true }));
    setError(prev => ({ ...prev, types: null }));
    try {
      const userRole = getCurrentUserRole();
      // For admin users: send their own user_id as admin_id
      // For non-admin users: get admin_id from session storage
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      const typesData = await typesAPI.getAll(userRole, adminId);
      // Transform API data to match component structure
      const transformedTypes = typesData.map(type => ({
        id: type._id,
        name: type.type,
        status: type.status,
        created_by: type.created_by,
        created_at: type.created_at,
        updated_at: type.updated_at,
        updated_by: type.updated_by
      }));
      
      setMasters(prev => ({ ...prev, types: transformedTypes }));
    } catch (err) {
      setError(prev => ({ ...prev, types: err.message }));
      console.error('Failed to fetch types:', err);
    } finally {
      setLoading(prev => ({ ...prev, types: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  const fetchPropertyTypes = useCallback(async () => {
    setLoading(prev => ({ ...prev, propertytype: true }));
    setError(prev => ({ ...prev, propertytype: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      const list = await propertyTypesAPI.getAll(userRole, adminId);
      const transformed = list.map((pt) => ({
        id: pt._id,
        name: pt.property_type,
        status: pt.status,
        created_by: pt.created_by,
        created_at: pt.created_at,
        updated_at: pt.updated_at,
        updated_by: pt.updated_by,
      }));
      setMasters(prev => ({ ...prev, propertyTypes: transformed }));
    } catch (err) {
      setError(prev => ({ ...prev, propertytype: err.message }));
      console.error('Failed to fetch property types:', err);
    } finally {
      setLoading(prev => ({ ...prev, propertytype: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // Fetch stages from API
  const fetchStages = useCallback(async () => {
    setLoading(prev => ({ ...prev, stages: true }));
    setError(prev => ({ ...prev, stages: null }));
    try {
      // Get user role and admin info
      const userRole = getCurrentUserRole();
      // For admin users: send their own user_id as admin_id
      // For non-admin users: get admin_id from session storage
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      
      const stagesData = await stagesAPI.getAll(userRole, adminId);
      // Transform API data to match component structure
      const transformedStages = stagesData.map(stage => ({
        id: stage._id,
        name: stage.stage_name,
        stage_id: stage.stage_id,
        status: 'active', // Default status since API doesn't provide it
        created_by: stage.created_by,
        created_at: stage.created_at,
        updated_at: stage.updated_at,
        updated_by: stage.updated_by
      }));
      
      setMasters(prev => ({ ...prev, stages: transformedStages }));
    } catch (err) {
      setError(prev => ({ ...prev, stages: err.message }));
      console.error('Failed to fetch stages:', err);
    } finally {
      setLoading(prev => ({ ...prev, stages: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // Fetch all data
  const fetchAllData = useCallback(async () => {
    // Double-check authentication before making API calls
    if (!isAuthenticated) {
      return;
    }
    
    try {
      await Promise.all([fetchLocations(), fetchTypes(), fetchPropertyTypes(), fetchStages()]);
    } catch (error) {
      console.error('Error fetching master data:', error);
      // Don't throw error to prevent breaking the app
    }
  }, [fetchLocations, fetchTypes, fetchPropertyTypes, fetchStages, isAuthenticated]);

  // API-based CRUD operations for locations
  const addLocation = useCallback(async (data) => {
    try {
      const locationData = { location: data.name };
      const response = await locationsAPI.create(locationData);
      // Refresh locations after successful creation
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to create location:', err);
      setError(prev => ({ ...prev, locations: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchLocations]);

  const updateLocation = useCallback(async (itemId, data) => {
    try {
      const locationData = { location: data.name };
      await locationsAPI.update(itemId, locationData);
      // Refresh locations after successful update
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to update location:', err);
      setError(prev => ({ ...prev, locations: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchLocations]);

  const deleteLocation = useCallback(async (itemId) => {
    try {
      await locationsAPI.delete(itemId);
      // Refresh locations after successful deletion
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete location:', err);
      setError(prev => ({ ...prev, locations: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchLocations]);

  // API-based CRUD operations for regions
  const addRegion = useCallback(async (data) => {
    try {
      // Find the location ID from the location name
      const location = masters.locations.find(loc => loc.name === data.location);
      if (!location) {
        throw new Error('Location not found');
      }
      
      const regionData = { region: data.region };
      const response = await locationsAPI.addRegion(location.id, regionData);
      // Refresh data after successful creation
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to create region:', err);
      setError(prev => ({ ...prev, regions: err.message }));
      return { success: false, error: err.message };
    }
  }, [masters.locations, fetchLocations]);

  const updateRegion = useCallback(async (itemId, data) => {
    try {
      // Find the location and region IDs
      const location = masters.locations.find(loc => loc.name === data.location);
      const region = masters.regions.find(r => r.id === itemId);
      
      if (!location || !region) {
        throw new Error('Location or region not found');
      }
      
      const regionData = { region: data.region };
      await locationsAPI.updateRegion(location.id, region.id, regionData);
      // Refresh data after successful update
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to update region:', err);
      setError(prev => ({ ...prev, regions: err.message }));
      return { success: false, error: err.message };
    }
  }, [masters.locations, masters.regions, fetchLocations]);

  const deleteRegion = useCallback(async (itemId) => {
    try {
      // Find the location and region IDs
      const region = masters.regions.find(r => r.id === itemId);
      const location = masters.locations.find(loc => loc.name === region.location);
      
      if (!location || !region) {
        throw new Error('Location or region not found');
      }
      
      await locationsAPI.deleteRegion(location.id, region.id);
      // Refresh data after successful deletion
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete region:', err);
      setError(prev => ({ ...prev, regions: err.message }));
      return { success: false, error: err.message };
    }
  }, [masters.regions, masters.locations, fetchLocations]);

  // API-based CRUD operations for zones
  const addZone = useCallback(async (data) => {
    try {
      // Find the location and region IDs
      const location = masters.locations.find(loc => loc.name === data.location);
      const region = masters.regions.find(r => r.region === data.region && r.location === data.location);
      
      if (!location) {
        throw new Error('Location not found');
      }
      if (!region) {
        throw new Error('Region not found');
      }
      
      const zoneData = { zone: data.zone };
      const response = await locationsAPI.addZone(location.id, region.id, zoneData);
      // Refresh data after successful creation
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to create zone:', err);
      setError(prev => ({ ...prev, zones: err.message }));
      return { success: false, error: err.message };
    }
  }, [masters.locations, masters.regions, fetchLocations]);

  const updateZone = useCallback(async (itemId, data) => {
    try {
      // Find the location, region, and zone IDs
      const location = masters.locations.find(loc => loc.name === data.location);
      const region = masters.regions.find(r => r.region === data.region && r.location === data.location);
      const zone = masters.zones.find(z => z.id === itemId);
      
      if (!location || !region || !zone) {
        throw new Error('Location, region, or zone not found');
      }
      
      const zoneData = { zone: data.zone };
      await locationsAPI.updateZone(location.id, region.id, zone.id, zoneData);
      // Refresh data after successful update
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to update zone:', err);
      setError(prev => ({ ...prev, zones: err.message }));
      return { success: false, error: err.message };
    }
  }, [masters.locations, masters.regions, masters.zones, fetchLocations]);

  const deleteZone = useCallback(async (itemId) => {
    try {
      // Find the location, region, and zone IDs
      const zone = masters.zones.find(z => z.id === itemId);
      const region = masters.regions.find(r => r.region === zone.region && r.location === zone.location);
      const location = masters.locations.find(loc => loc.name === zone.location);
      
      if (!location || !region || !zone) {
        throw new Error('Location, region, or zone not found');
      }
      
      await locationsAPI.deleteZone(location.id, region.id, zone.id);
      // Refresh data after successful deletion
      await fetchLocations();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete zone:', err);
      setError(prev => ({ ...prev, zones: err.message }));
      return { success: false, error: err.message };
    }
  }, [masters.zones, masters.regions, masters.locations, fetchLocations]);

  // API-based CRUD operations for types
  const addType = useCallback(async (data) => {
    try {
      const typeData = { type: data.name };
      const response = await typesAPI.create(typeData);
      // Refresh types after successful creation
      await fetchTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to create type:', err);
      setError(prev => ({ ...prev, types: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchTypes]);

  const updateType = useCallback(async (itemId, data) => {
    try {
      const typeData = { type: data.name };
      await typesAPI.update(itemId, typeData);
      // Refresh types after successful update
      await fetchTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to update type:', err);
      setError(prev => ({ ...prev, types: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchTypes]);

  const deleteType = useCallback(async (itemId) => {
    try {
      await typesAPI.delete(itemId);
      // Refresh types after successful deletion
      await fetchTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete type:', err);
      setError(prev => ({ ...prev, types: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchTypes]);

  const addPropertyType = useCallback(async (data) => {
    try {
      await propertyTypesAPI.create({ property_type: data.name });
      await fetchPropertyTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to create property type:', err);
      setError(prev => ({ ...prev, propertytype: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchPropertyTypes]);

  const updatePropertyType = useCallback(async (itemId, data) => {
    try {
      await propertyTypesAPI.update(itemId, { property_type: data.name });
      await fetchPropertyTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to update property type:', err);
      setError(prev => ({ ...prev, propertytype: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchPropertyTypes]);

  const deletePropertyType = useCallback(async (itemId) => {
    try {
      await propertyTypesAPI.delete(itemId);
      await fetchPropertyTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete property type:', err);
      setError(prev => ({ ...prev, propertytype: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchPropertyTypes]);

  // API-based CRUD operations for stages
  const addStage = useCallback(async (data) => {
    try {
      const stageData = { stage_name: data.name };
      const response = await stagesAPI.create(stageData);
      // Refresh stages after successful creation
      await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to create stage:', err);
      setError(prev => ({ ...prev, stages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchStages]);

  // Fetch all data on component mount - only when authenticated
  useEffect(() => {
    // Wait for auth to be ready and user to be authenticated
    if (!authLoading && isAuthenticated) {
      fetchAllData();
    }
  }, [fetchAllData, authLoading, isAuthenticated]);

  const updateStage = useCallback(async (itemId, data) => {
    try {
      const stageData = { stage_name: data.name };
      await stagesAPI.update(itemId, stageData);
      // Refresh stages after successful update
      await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to update stage:', err);
      setError(prev => ({ ...prev, stages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchStages]);

  const deleteStage = useCallback(async (itemId) => {
    try {
      await stagesAPI.delete(itemId);
      // Refresh stages after successful deletion
      await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete stage:', err);
      setError(prev => ({ ...prev, stages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchStages]);

  const value = {
    masters,
    loading,
    error,
    fetchAllData,
    fetchLocations,
    fetchTypes,
    fetchPropertyTypes,
    fetchStages,
    addLocation,
    updateLocation,
    deleteLocation,
    addRegion,
    updateRegion,
    deleteRegion,
    addZone,
    updateZone,
    deleteZone,
    addType,
    updateType,
    deleteType,
    addPropertyType,
    updatePropertyType,
    deletePropertyType,
    addStage,
    updateStage,
    deleteStage,
  };

  return (
    <MasterContext.Provider value={value}>
      {children}
    </MasterContext.Provider>
  );
};

export default MasterContext;