import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { locationsAPI, typesAPI, propertyTypesAPI, stagesAPI, sourceCategoriesAPI, sourcesAPI, transactionTypesAPI, documentationAPI, notesCategoryAPI, liaisonStagesAPI } from '@/services/api';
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
    sourceCategories: [],
    sources: [],
    transactionTypes: [],
    stages: [],
    documentation: null,
    notesCategories: [],
    liaisonStages: [],
  });
  
  const [loading, setLoading] = useState({
    locations: false,
    regions: false,
    zones: false,
    types: false,
    propertytype: false,
    sourceCategories: false,
    sources: false,
    transactionTypes: false,
    stages: false,
    documentation: false,
    notesCategories: false,
    liaisonStages: false,
  });
  
  const [error, setError] = useState({
    locations: null,
    regions: null,
    zones: null,
    types: null,
    propertytype: null,
    sourceCategories: null,
    sources: null,
    transactionTypes: null,
    stages: null,
    documentation: null,
    notesCategories: null,
    liaisonStages: null,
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

  // Fetch source categories from API
  const fetchSourceCategories = useCallback(async () => {
    setLoading(prev => ({ ...prev, sourceCategories: true }));
    setError(prev => ({ ...prev, sourceCategories: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      const list = await sourceCategoriesAPI.getAll(userRole, adminId);
      const transformed = list.map((sc) => ({
        id: sc._id,
        name: sc.name,
        status: sc.status,
        created_by: sc.created_by,
        created_at: sc.created_at,
        updated_at: sc.updated_at,
        updated_by: sc.updated_by,
      }));
      setMasters(prev => ({ ...prev, sourceCategories: transformed }));
    } catch (err) {
      setError(prev => ({ ...prev, sourceCategories: err.message }));
      console.error('Failed to fetch source categories:', err);
    } finally {
      setLoading(prev => ({ ...prev, sourceCategories: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // Fetch sources from API
  const fetchSources = useCallback(async () => {
    setLoading(prev => ({ ...prev, sources: true }));
    setError(prev => ({ ...prev, sources: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      const list = await sourcesAPI.getAll(userRole, adminId);
      const transformed = list.map((s) => ({
        id: s._id,
        name: s.name,
        status: s.status,
        created_by: s.created_by,
        created_at: s.created_at,
        updated_at: s.updated_at,
        updated_by: s.updated_by,
      }));
      setMasters(prev => ({ ...prev, sources: transformed }));
    } catch (err) {
      setError(prev => ({ ...prev, sources: err.message }));
      console.error('Failed to fetch sources:', err);
    } finally {
      setLoading(prev => ({ ...prev, sources: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // Fetch transaction types from API
  const fetchTransactionTypes = useCallback(async () => {
    setLoading(prev => ({ ...prev, transactionTypes: true }));
    setError(prev => ({ ...prev, transactionTypes: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      const list = await transactionTypesAPI.getAll(userRole, adminId);
      const transformed = list.map((tt) => ({
        id: tt._id,
        name: tt.name,
        status: tt.status,
        created_by: tt.created_by,
        created_at: tt.created_at,
        updated_at: tt.updated_at,
        updated_by: tt.updated_by,
      }));
      setMasters(prev => ({ ...prev, transactionTypes: transformed }));
    } catch (err) {
      setError(prev => ({ ...prev, transactionTypes: err.message }));
      console.error('Failed to fetch transaction types:', err);
    } finally {
      setLoading(prev => ({ ...prev, transactionTypes: false }));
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
      setLoading(prev => ({ ...prev, stages: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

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

  // API-based CRUD operations for source categories
  const addSourceCategory = useCallback(async (data) => {
    try {
      await sourceCategoriesAPI.create({ name: data.name });
      await fetchSourceCategories();
      // await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to create source category:', err);
      setError(prev => ({ ...prev, sourceCategories: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchSourceCategories, fetchStages]);

  const updateSourceCategory = useCallback(async (itemId, data) => {
    try {
      await sourceCategoriesAPI.update(itemId, { name: data.name });
      await fetchSourceCategories();
      await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to update source category:', err);
      setError(prev => ({ ...prev, sourceCategories: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchSourceCategories, fetchStages]);

  const deleteSourceCategory = useCallback(async (itemId) => {
    try {
      await sourceCategoriesAPI.delete(itemId);
      await fetchSourceCategories();
      await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete source category:', err);
      setError(prev => ({ ...prev, sourceCategories: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchSourceCategories, fetchStages]);

  // API-based CRUD operations for sources
  const addSource = useCallback(async (data) => {
    try {
      await sourcesAPI.create({ name: data.name });
      await fetchSources();
      return { success: true };
    } catch (err) {
      console.error('Failed to create source:', err);
      setError(prev => ({ ...prev, sources: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchSources]);

  const updateSource = useCallback(async (itemId, data) => {
    try {
      await sourcesAPI.update(itemId, { name: data.name });
      await fetchSources();
      return { success: true };
    } catch (err) {
      console.error('Failed to update source:', err);
      setError(prev => ({ ...prev, sources: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchSources]);

  const deleteSource = useCallback(async (itemId) => {
    try {
      await sourcesAPI.delete(itemId);
      await fetchSources();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete source:', err);
      setError(prev => ({ ...prev, sources: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchSources]);

  // API-based CRUD operations for transaction types
  const addTransactionType = useCallback(async (data) => {
    try {
      await transactionTypesAPI.create({ name: data.name });
      await fetchTransactionTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to create transaction type:', err);
      setError(prev => ({ ...prev, transactionTypes: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchTransactionTypes]);

  const updateTransactionType = useCallback(async (itemId, data) => {
    try {
      await transactionTypesAPI.update(itemId, { name: data.name });
      await fetchTransactionTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to update transaction type:', err);
      setError(prev => ({ ...prev, transactionTypes: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchTransactionTypes]);

  const deleteTransactionType = useCallback(async (itemId) => {
    try {
      await transactionTypesAPI.delete(itemId);
      await fetchTransactionTypes();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete transaction type:', err);
      setError(prev => ({ ...prev, transactionTypes: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchTransactionTypes]);

  // API-based CRUD operations for stages
  const addStage = useCallback(async (data) => {
    try {
      const stageData = { stage_name: data.name };
      await stagesAPI.create(stageData);
      await fetchStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to create stage:', err);
      setError(prev => ({ ...prev, stages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchStages]);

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

  // Fetch documentation from API
  const fetchDocumentation = useCallback(async () => {
    setLoading(prev => ({ ...prev, documentation: true }));
    setError(prev => ({ ...prev, documentation: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      
      const documentationData = await documentationAPI.getAll(userRole, adminId);
      
      setMasters(prev => ({ ...prev, documentation: documentationData }));
    } catch (err) {
      console.error('Failed to fetch documentation:', err);
      setError(prev => ({ ...prev, documentation: err.message }));
      return { success: false, error: err.message };
    } finally {
      setLoading(prev => ({ ...prev, documentation: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  const createOrUpdateDocumentation = useCallback(async (data) => {
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      
      const response = await documentationAPI.createOrUpdate(data, userRole, adminId);
      
      setMasters(prev => ({ ...prev, documentation: response }));
      return { success: true };
    } catch (err) {
      console.error('Failed to create/update documentation:', err);
      setError(prev => ({ ...prev, documentation: err.message }));
      return { success: false, error: err.message };
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // NEW: Add documentation item
  const addDocumentationItem = useCallback(async (docId, itemData) => {
    console.log('addDocumentationItem called:', { docId, itemData });
    try {
      const response = await documentationAPI.addItem(docId, itemData);
      console.log('addDocumentationItem response:', response);
      await fetchDocumentation();
      return { success: true, data: response };
    } catch (err) {
      console.error('Failed to add documentation item:', err);
      return { success: false, error: err.message };
    }
  }, [fetchDocumentation]);

  // NEW: Update documentation item
  const updateDocumentationItem = useCallback(async (docId, itemId, itemData) => {
    try {
      const response = await documentationAPI.updateItem(docId, itemId, itemData);
      await fetchDocumentation();
      return { success: true, data: response };
    } catch (err) {
      console.error('Failed to update documentation item:', err);
      return { success: false, error: err.message };
    }
  }, [fetchDocumentation]);

  // NEW: Delete documentation item
  const deleteDocumentationItem = useCallback(async (docId, itemId) => {
    try {
      await documentationAPI.deleteItem(docId, itemId);
      await fetchDocumentation();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete documentation item:', err);
      return { success: false, error: err.message };
    }
  }, [fetchDocumentation]);

  // NEW: Toggle documentation item visibility
  const toggleDocumentationItemVisibility = useCallback(async (docId, itemId) => {
    try {
      await documentationAPI.toggleItemVisibility(docId, itemId);
      await fetchDocumentation();
      return { success: true };
    } catch (err) {
      console.error('Failed to toggle documentation item visibility:', err);
      return { success: false, error: err.message };
    }
  }, [fetchDocumentation]);

  // Fetch notes categories from API
  const fetchNotesCategories = useCallback(async () => {
    setLoading(prev => ({ ...prev, notesCategories: true }));
    setError(prev => ({ ...prev, notesCategories: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }
      
      const categoriesData = await notesCategoryAPI.getAll(userRole, adminId);
      const transformed = categoriesData.map((nc) => ({
        id: nc._id,
        name: nc.name,
        status: nc.status,
        created_by: nc.created_by,
        created_at: nc.created_at,
        updated_at: nc.updated_at,
        updated_by: nc.updated_by,
      }));
      
      setMasters(prev => ({ ...prev, notesCategories: transformed }));
    } catch (err) {
      setError(prev => ({ ...prev, notesCategories: err.message }));
      console.error('Failed to fetch notes categories:', err);
    } finally {
      setLoading(prev => ({ ...prev, notesCategories: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // API-based CRUD operations for notes categories
  const addNotesCategory = useCallback(async (data) => {
    try {
      await notesCategoryAPI.create({ name: data.name });
      await fetchNotesCategories();
      return { success: true };
    } catch (err) {
      console.error('Failed to create notes category:', err);
      setError(prev => ({ ...prev, notesCategories: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchNotesCategories]);

  const updateNotesCategory = useCallback(async (itemId, data) => {
    try {
      await notesCategoryAPI.update(itemId, { name: data.name });
      await fetchNotesCategories();
      return { success: true };
    } catch (err) {
      console.error('Failed to update notes category:', err);
      setError(prev => ({ ...prev, notesCategories: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchNotesCategories]);

  const deleteNotesCategory = useCallback(async (itemId) => {
    try {
      await notesCategoryAPI.delete(itemId);
      await fetchNotesCategories();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete notes category:', err);
      setError(prev => ({ ...prev, notesCategories: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchNotesCategories]);

  // Fetch liaison stages from API
  const fetchLiaisonStages = useCallback(async () => {
    setLoading(prev => ({ ...prev, liaisonStages: true }));
    setError(prev => ({ ...prev, liaisonStages: null }));
    try {
      const userRole = getCurrentUserRole();
      let adminId = null;
      if (isAdmin()) {
        adminId = getCurrentUserInfo().user_id;
      } else {
        adminId = sessionStorage.getItem('admin_id');
      }

      const liaisonStagesData = await liaisonStagesAPI.getAll(userRole, adminId);
      // Transform API data to match component structure
      const transformedLiaisonStages = liaisonStagesData.map(ls => ({
        id: ls._id,
        name: ls.stage_name,
        stage_id: ls.stage_id,
        status: 'active', // Default status since API doesn't provide it
        created_by: ls.created_by,
        created_at: ls.created_at,
        updated_at: ls.updated_at,
        updated_by: ls.updated_by
      }));

      setMasters(prev => ({ ...prev, liaisonStages: transformedLiaisonStages }));
    } catch (err) {
      setError(prev => ({ ...prev, liaisonStages: err.message }));
      console.error('Failed to fetch liaison stages:', err);
      setLoading(prev => ({ ...prev, liaisonStages: false }));
    } finally {
      setLoading(prev => ({ ...prev, liaisonStages: false }));
    }
  }, [getCurrentUserRole, isAdmin, getCurrentUserInfo]);

  // API-based CRUD operations for liaison stages
  const addLiaisonStage = useCallback(async (data) => {
    try {
      const liaisonStageData = { stage_name: data.name };
      await liaisonStagesAPI.create(liaisonStageData);
      await fetchLiaisonStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to create liaison stage:', err);
      setError(prev => ({ ...prev, liaisonStages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchLiaisonStages]);

  const updateLiaisonStage = useCallback(async (itemId, data) => {
    try {
      const liaisonStageData = { stage_name: data.name };
      await liaisonStagesAPI.update(itemId, liaisonStageData);
      // Refresh liaison stages after successful update
      await fetchLiaisonStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to update liaison stage:', err);
      setError(prev => ({ ...prev, liaisonStages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchLiaisonStages]);

  const deleteLiaisonStage = useCallback(async (itemId) => {
    try {
      await liaisonStagesAPI.delete(itemId);
      // Refresh liaison stages after successful deletion
      await fetchLiaisonStages();
      return { success: true };
    } catch (err) {
      console.error('Failed to delete liaison stage:', err);
      setError(prev => ({ ...prev, liaisonStages: err.message }));
      return { success: false, error: err.message };
    }
  }, [fetchLiaisonStages]);

  const fetchAllData = useCallback(async () => {
    // Double-check authentication before making API calls
    if (!isAuthenticated) {
      return;
    }

    try {
      await Promise.all([
        fetchLocations(),
        fetchTypes(),
        fetchPropertyTypes(),
        fetchSourceCategories(),
        fetchSources(),
        fetchTransactionTypes(),
        fetchStages(),
        fetchDocumentation(),
        fetchNotesCategories(),
        fetchLiaisonStages()
      ]);
    } catch (error) {
      console.error('Error fetching master data:', error);
      // Don't throw error to prevent breaking the app
    }
  }, [
    fetchLocations,
    fetchTypes,
    fetchPropertyTypes,
    fetchSourceCategories,
    fetchSources,
    fetchTransactionTypes,
    fetchStages,
    fetchDocumentation,
    fetchNotesCategories,
    fetchLiaisonStages,
    isAuthenticated
  ]);

  const value = {
    masters,
    loading,
    error,
    fetchAllData,
    fetchLocations,
    fetchTypes,
    fetchPropertyTypes,
    fetchSourceCategories,
    fetchSources,
    fetchTransactionTypes,
    fetchStages,
    fetchDocumentation,
    fetchNotesCategories,
    fetchLiaisonStages,
    createOrUpdateDocumentation,
    addDocumentationItem,
    updateDocumentationItem,
    deleteDocumentationItem,
    toggleDocumentationItemVisibility,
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
    addSourceCategory,
    updateSourceCategory,
    deleteSourceCategory,
    addSource,
    updateSource,
    deleteSource,
    addTransactionType,
    updateTransactionType,
    deleteTransactionType,
    addNotesCategory,
    updateNotesCategory,
    deleteNotesCategory,
    addLiaisonStage,
    updateLiaisonStage,
    deleteLiaisonStage,
  };

  return (
    <MasterContext.Provider value={value}>
      {children}
    </MasterContext.Provider>
  );
};

export default MasterContext;
