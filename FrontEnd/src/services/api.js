import { getToken, clearAllAuthData } from '../utils/authStorage';

const API_BASE_URL = 'http://localhost:5000/api';
// const API_BASE_URL = 'http://13.234.248.54:5000/api';
const REQUEST_TIMEOUT = 30000; // 30 seconds
const MAX_RETRIES = 2;


const getErrorMessage = (error, statusCode) => {

  if (!statusCode) {
    return 'Could not connect. Please check your internet connection.';
  }
  switch (statusCode) {
    case 401:
      return 'Your session has expired. Please log in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested information could not be found.';
    case 500:
    case 502:
    case 503:
      return 'Could not complete your request. Please try again.';
    default:
      return error.message || 'Something went wrong. Please try again.';
  }
};

// Helper to handle timeout
const fetchWithTimeout = (url, options, timeout = REQUEST_TIMEOUT) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), timeout)
    )
  ]);
};

// Token validation helper
const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    // Add 30 second buffer to handle clock skew and timing issues
    return payload.exp < (currentTime + 30);
  } catch (error) {
    return true;
  }
};

// Session cleanup helper
const clearSession = () => {
  clearAllAuthData();
  // Dispatch custom event for auth context to listen
  window.dispatchEvent(new CustomEvent('auth:logout'));
};

// Generic API request helper with retry logic and proper session handling
const apiRequest = async (endpoint, options = {}, retryCount = 0) => {
  const url = `${API_BASE_URL}${endpoint}`;
 
  // Get token from centralized storage (checks both localStorage and sessionStorage)
  const token = getToken();
 
  // Skip authentication for auth endpoints
  const isAuthEndpoint = endpoint.startsWith('/auth/');
 
  // Validate token before making request
  if (!isAuthEndpoint) {
    if (!token) {
      clearSession();
      throw new Error('Your session has expired. Please log in again.');
    }
    
    if (isTokenExpired(token)) {
      clearSession();
      // Don't redirect immediately - let auth context handle it
      throw new Error('Your session has expired. Please log in again.');
    }
  }
 
  const headers = {
    ...(token && !isAuthEndpoint && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };
 
  // Only set Content-Type to application/json if not already set AND body is not FormData
  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
 
  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetchWithTimeout(url, config);
 
    // Handle 401 - clear auth but don't redirect (let auth context handle it)
    if (response.status === 401) {
      const errorData = await response.json().catch(() => ({}));
      // Use the API response message if available, otherwise use default
      const errorMessage = errorData.message || 'Your session has expired. Please log in again.';
      clearSession();
      throw new Error(errorMessage);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      // Use the API response message directly, or fall back to status-based message
      const errorMessage = errorData.message || getErrorMessage(
        { message: 'Request failed' },
        response.status
      );
      const error = new Error(errorMessage);
     
      throw error;
    }
 
    return await response.json();
  } catch (error) {
    // Don't retry auth errors
    if ( error.message.includes('session has expired')) {
      throw error;
    }

    // Retry logic for network errors or 5xx errors
    const shouldRetry = (
      retryCount < MAX_RETRIES &&
      (!error.statusCode || error.statusCode >= 500 || error.message === 'Request timed out')
    );

    if (shouldRetry) {
      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, retryCount) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
      return apiRequest(endpoint, options, retryCount + 1);
    }

    // Add network error context
    if (!error.statusCode) {
      error.isNetworkError = true;
      error.canRetry = true;
    }

    throw error;
  }
};
 
// Mediators API
export const mediatorsAPI = {
  // Get all mediators (with optional admin_id filtering for admin role)
  getAll: async ( userRole = null, adminId = null,userId = null,) => {
    const params = new URLSearchParams();

    if (userId) params.append('user_id', userId);
    // Use userRole as user_id if userId is not provided
   
    
    // append admin_id when provided (caller should supply correct id)
    if (adminId) params.append('admin_id', adminId);

    const queryString = params.toString();

    const endpoint = `/mediators/all${queryString ? `?${queryString}` : ''}`;

    const response = await apiRequest(endpoint);

    return response.data || [];
  },
 
  // Get mediator by ID
  getById: async (id) => {
    return await apiRequest(`/mediators/${id}`);
  },
 
  // Get mediator by phone number
  getByPhone: async (phoneNumber, userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    
    if (adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/mediators/phone/${phoneNumber}${queryString ? `?${queryString}` : ''}`;
    
    return await apiRequest(endpoint);
  },
 
  // Create new mediator with file uploads
  create: async (mediatorData, files = {}) => {
    const formData = new FormData();
 
    // Add all text fields
    Object.keys(mediatorData).forEach(key => {
      if (mediatorData[key] !== null && mediatorData[key] !== undefined) {
        let value = mediatorData[key];
        // Ensure address is a JSON string for backend parsing if it's the address field
        // This matches the logic used in the update method
        if (key === 'address') {
          value = JSON.stringify(value);
        }
        formData.append(key, value);
      }
    });
 
    // Add file uploads if present
    if (files.pan_upload) {
      formData.append('pan_upload', files.pan_upload);
    }
    if (files.aadhar_upload) {
      formData.append('aadhar_upload', files.aadhar_upload);
    }
 
    return await apiRequest('/mediators/create', {
      method: 'POST',
      body: formData,
    });
  },
 
  // Update mediator
  update: async (id, mediatorData) => {
    // Ensure address is a JSON string for backend parsing
    // Backend expects req.body.address to be a JSON string it can parse
    const dataToSend = { ...mediatorData };
    if (dataToSend.address !== undefined && dataToSend.address !== null) {
      if (typeof dataToSend.address === 'object') {
        // If it's already an object, stringify it
        dataToSend.address = JSON.stringify(dataToSend.address);
      } else if (typeof dataToSend.address === 'string') {
        // If it's a plain string, we need to JSON.stringify it so it becomes a JSON string
        // When Express parses the body, it will be a string, which backend can then parse
        // But backend expects a JSON string, so we stringify the string value
        dataToSend.address = JSON.stringify(dataToSend.address);
      }
    }
    return await apiRequest(`/mediators/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dataToSend),
    });
  },
 
  // Delete mediator
  delete: async (id) => {
    const response = await apiRequest(`/mediators/delete/${id}`, {
      method: 'DELETE',
    });
    // Return the deleted mediator data from response
    return response.data || response;
  },
};
 
// Leads API
export const leadsAPI = {
  getAll: async (userId = null, userRole = null, adminId = null) => {

    const params = new URLSearchParams();

    if (userId) params.append('user_id', userId);
    // append admin_id when provided (caller should supply correct id)
    if (adminId) params.append('admin_id', adminId);

    const queryString = params.toString();

    const endpoint = `/leads/pending${queryString ? `?${queryString}` : ''}`;

    const response = await apiRequest(endpoint);

    return response.data || [];
  },
 
  // Get all leads
  getAllLeads: async (userId = null, userRole = null, adminId = null, location = null) => {
    const params = new URLSearchParams();
    if (location) params.append('location', location);
    
    if (userRole === 'admin') {
      if (adminId) params.append('admin_id', adminId);
    } else {
      if (userId) params.append('user_id', userId);
    }
    
    const queryString = params.toString();
    const endpoint = `/leads/all${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get lead by ID
  getById: async (id) => {
    const response = await apiRequest(`/leads/${id}`);
    // The API returns { success: true, data: {...} }
    // We want to return the data object
    return response.data || response;
  },
 
  // Create new lead
  create: async (leadData, files = {}) => {
    const hasFiles = Boolean(files?.fmb_sketch || files?.patta_chitta);

    // Backend supports JSON body OR multipart with a `data` JSON string
    if (!hasFiles) {
      return await apiRequest('/leads/create', {
        method: 'POST',
        body: JSON.stringify(leadData),
      });
    }

    const formData = new FormData();
    formData.append('data', JSON.stringify(leadData));

    if (files.fmb_sketch) {      formData.append('fmb_sketch', files.fmb_sketch);
    }
    if (files.patta_chitta) {
      formData.append('patta_chitta', files.patta_chitta);
    }

    return await apiRequest('/leads/create', {
      method: 'POST',
      body: formData,
    });
  },
 
  // Update lead
  update: async (id, leadData, files = {}) => {
 
    
    // If files are provided, use FormData
    if (files.fmb_sketch || files.patta_chitta) {
      const formData = new FormData();
      formData.append('data', JSON.stringify(leadData));

      // Add file uploads if present
      if (files.fmb_sketch) {
        formData.append('fmb_sketch', files.fmb_sketch);
      }
      if (files.patta_chitta) {
        formData.append('patta_chitta', files.patta_chitta);
      }

      const response = await apiRequest(`/leads/update/${id}`, {
        method: 'PUT',
        body: formData,
      });
      return response;
    } else {
      // Regular JSON update
      const response = await apiRequest(`/leads/update/${id}`, {
        method: 'PUT',
        body: JSON.stringify(leadData),
      });
      return response;
    }
  },
 
  // Delete lead
  delete: async (id) => {
    const response = await apiRequest(`/leads/delete/${id}`, {
      method: 'DELETE',
    });
    // Return the deleted lead data from response
    return response.data || response;
  },
 
  // Get approved leads
  getApproved: async (userId = null, userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/leads/approved${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },
 
  // Get purchased leads
  getPurchased: async (userId = null, userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/leads/purchased${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get all leads with history
  getHistory: async (userId = null, userRole = null, adminId = null, location = null) => {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (location) params.append('location', location);
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/leads/history${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get lead history by ID
  getHistoryById: async (leadId) => {
    const response = await apiRequest(`/leads/history/${leadId}`);
    // The API returns { data: {...} }
    // We want to return the data object
    return response.data || response;
  },

  // Bulk update leads - update currentRole and assignedTo for multiple leads
  updateSetOfLeads: async (leadIds, currentRole, assignedTo) => {
    const response = await apiRequest('/leads/updateSetOfLeads', {
      method: 'PUT',
      body: JSON.stringify({ leadIds, currentRole, assignedTo }),
    });
    return response;
  },

  // Delete competitor analysis from a lead
  deleteCompetitorAnalysis: async (leadId, analysisId) => {
    const response = await apiRequest(`/leads/competitor-analysis/${leadId}/${analysisId}`, {
      method: 'DELETE',
    });
    return response;
  },

  // Insert individual note for a lead
  insertIndividualNote: async (noteData) => {
    const response = await apiRequest('/leads/calls/insert-note', {
      method: 'POST',
      body: JSON.stringify(noteData),
    });
    return response;
  },

  // Get lost leads
  getLostLeads: async (userId = null, userRole = null, adminId = null, location = null) => {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (location) params.append('location', location);
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/leads/lost${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get approved lost leads
  getApprovedLostLeads: async (userId = null, userRole = null, adminId = null, location = null) => {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (location) params.append('location', location);
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/leads/lost/approved${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },
};

// Users API
export const usersAPI = {
  // ... (rest of the code remains the same)
  // Get all users (with optional admin_id filtering for admin role)
  // getAll: async (userRole = null, adminId = null) => {
  //   const params = new URLSearchParams();
  //   // Always pass admin_id if provided, regardless of userRole
  //   if (adminId) params.append('admin_id', adminId);
    
  //   const queryString = params.toString();
  //   const endpoint = `/users/all${queryString ? `?${queryString}` : ''}`;
  //   const response = await apiRequest(endpoint);
  //   // The API returns { message: string, count: number, users: [...] }
  //   // We want to return the users array
  //   return response.users || [];
  // },

  getAll: async (userRole = null, adminId = null) => {
  const params = new URLSearchParams();

  // Only pass admin_id if user is NOT superadmin
  if (userRole !== "superAdmin" && adminId) {
    params.append("admin_id", adminId);
  }

  const queryString = params.toString();
  const endpoint = `/users/all${queryString ? `?${queryString}` : ""}`;

  const response = await apiRequest(endpoint);

    // API returns { message, count, users }
    return response.users || [];
  },


  getById: async (id) => {
    const response = await apiRequest(`/users/${id}`);
    return response.data || response;
  },

  // Create new user (requires authentication)
  create: async (userData, logoFile = null) => {
    // If logo file is provided, use FormData
    if (logoFile) {
      const formData = new FormData();

      // Add all text fields
      Object.keys(userData).forEach(key => {
        if (userData[key] !== null && userData[key] !== undefined) {
          formData.append(key, userData[key]);
        }
      });

      // Add logo file
      formData.append('logoImg', logoFile);

      return await apiRequest('/users/create', {
        method: 'POST',
        body: formData,
      });
    } else {
      // Regular JSON request
      return await apiRequest('/users/create', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    }
  },

  // Update user (requires authentication)
  update: async (id, userData, logoFile = null) => {
    // If logo file is provided, use FormData
    if (logoFile) {
      const formData = new FormData();

      // Add all text fields
      Object.keys(userData).forEach(key => {
        if (userData[key] !== null && userData[key] !== undefined) {
          formData.append(key, userData[key]);
        }
      });

      // Add logo file
      formData.append('logoImg', logoFile);

      const response = await apiRequest(`/users/update/${id}`, {
        method: 'PUT',
        body: formData,
      });
      return response.user || response;
    } else {
      // Regular JSON update
      const response = await apiRequest(`/users/update/${id}`, {
        method: 'PUT',
        body: JSON.stringify(userData),
      });
      return response.user || response;
    }
  },

  // Delete user (requires authentication)
  delete: async (id) => {
    return await apiRequest(`/users/delete/${id}`, {
      method: 'DELETE',
    });
  },
};
 
// Locations API
export const locationsAPI = {
  // Get all locations (with optional admin_id filtering for admin role)
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/locations/all${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.locations || [];
  },
 
  // Get location by ID
  getById: async (id) => {
    return await apiRequest(`/locations/${id}`);
  },
 
  // Create new location
  create: async (locationData) => {
    return await apiRequest('/locations/create', {
      method: 'POST',
      body: JSON.stringify(locationData),
    });
  },
 
  // Update location
  update: async (id, locationData) => {
    return await apiRequest(`/locations/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(locationData),
    });
  },
 
  // Delete location
  delete: async (id) => {
    return await apiRequest(`/locations/delete/${id}`, {
      method: 'DELETE',
    });
  },
 
  // Region operations
  addRegion: async (locationId, regionData) => {
    return await apiRequest(`/locations/${locationId}/regions`, {
      method: 'POST',
      body: JSON.stringify(regionData),
    });
  },
 
  updateRegion: async (locationId, regionId, regionData) => {
    return await apiRequest(`/locations/update/${locationId}/regions/${regionId}`, {
      method: 'PUT',
      body: JSON.stringify(regionData),
    });
  },

  deleteRegion: async (locationId, regionId) => {
    return await apiRequest(`/locations/${locationId}/regions/delete/${regionId}`, {
      method: 'DELETE',
    });
  },

  // Zone operations
  addZone: async (locationId, regionId, zoneData) => {
    return await apiRequest(`/locations/${locationId}/regions/${regionId}/zones`, {
      method: 'POST',
      body: JSON.stringify(zoneData),
    });
  },

  updateZone: async (locationId, regionId, zoneId, zoneData) => {
    return await apiRequest(`/locations/update/${locationId}/regions/${regionId}/zones/${zoneId}`, {
      method: 'PUT',
      body: JSON.stringify(zoneData),
    });
  },

  deleteZone: async (locationId, regionId, zoneId) => {
    return await apiRequest(`/locations/${locationId}/regions/${regionId}/zones/delete/${zoneId}`, {
      method: "DELETE",
    })
  },
}

// Types API
export const typesAPI = {
  // Get all types (with optional admin_id filtering for admin role)
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/types/${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { message: string, count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get type by ID
  getById: async (id) => {
    return await apiRequest(`/types/${id}`);
  },

  // Create new type
  create: async (typeData) => {
    return await apiRequest('/types', {
      method: 'POST',
      body: JSON.stringify(typeData),
    });
  },

  // Update type
  update: async (id, typeData) => {
    return await apiRequest(`/types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(typeData),
    });
  },

  // Delete type
  delete: async (id) => {
    return await apiRequest(`/types/${id}`, {
      method: 'DELETE',
    });
  },
}

// Property types master (for lead propertyType dropdown)
export const propertyTypesAPI = {
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) {
      params.append('admin_id', adminId);
    }
    const queryString = params.toString();
    const endpoint = `/property-types${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || [];
  },

  create: async (body) => {
    return await apiRequest('/property-types', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  update: async (id, body) => {
    return await apiRequest(`/property-types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/property-types/${id}`, {
      method: 'DELETE',
    });
  },
}

// Source categories master (for lead sourceCategory dropdown)
export const sourceCategoriesAPI = {
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) {
      params.append('admin_id', adminId);
    }
    const queryString = params.toString();
    const endpoint = `/source-categories${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || [];
  },

  create: async (body) => {
    return await apiRequest('/source-categories', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  update: async (id, body) => {
    return await apiRequest(`/source-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/source-categories/${id}`, {
      method: 'DELETE',
    });
  },
}

// Sources master (for lead source dropdown)
export const sourcesAPI = {
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) {
      params.append('admin_id', adminId);
    }
    const queryString = params.toString();
    const endpoint = `/sources${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || [];
  },

  create: async (body) => {
    return await apiRequest('/sources', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  update: async (id, body) => {
    return await apiRequest(`/sources/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/sources/${id}`, {
      method: 'DELETE',
    });
  },
}

// Transaction types master (for lead transactionType dropdown)
export const transactionTypesAPI = {
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) {
      params.append('admin_id', adminId);
    }
    const queryString = params.toString();
    const endpoint = `/transaction-types${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || [];
  },

  create: async (body) => {
    return await apiRequest('/transaction-types', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  update: async (id, body) => {
    return await apiRequest(`/transaction-types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/transaction-types/${id}`, {
      method: 'DELETE',
    });
  },
}

// Stages API
export const stagesAPI = {
  // Get all stages (with optional admin_id filtering for admin role)
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/stage/${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get stage by ID
  getById: async (id) => {
    return await apiRequest(`/stage/${id}`);
  },

  // Create new stage
  create: async (stageData) => {
    return await apiRequest('/stage/', {
      method: 'POST',
      body: JSON.stringify(stageData),
    });
  },

  // Update stage
  update: async (id, stageData) => {
    return await apiRequest(`/stage/${id}`, {
      method: 'PUT',
      body: JSON.stringify(stageData),
    });
  },

  // Delete stage
  delete: async (id) => {
    return await apiRequest(`/stage/${id}`, {
      method: 'DELETE',
    });
  },
}

// Liaison Stages API
export const liaisonStagesAPI = {
  // Get all liaison stages (with optional admin_id filtering for admin role)
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);

    const queryString = params.toString();
    const endpoint = `/liaison-stages${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    // The API returns { count: number, data: [...] }
    // We want to return the data array
    return response.data || [];
  },

  // Get liaison stage by ID
  getById: async (id) => {
    return await apiRequest(`/liaison-stages/${id}`);
  },

  // Create new liaison stage
  create: async (stageData) => {
    return await apiRequest('/liaison-stages', {
      method: 'POST',
      body: JSON.stringify(stageData),
    });
  },

  // Update liaison stage
  update: async (id, stageData) => {
    return await apiRequest(`/liaison-stages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(stageData),
    });
  },

  // Delete liaison stage
  delete: async (id) => {
    return await apiRequest(`/liaison-stages/${id}`, {
      method: 'DELETE',
    });
  },
}

// Calls API
export const callsAPI = {
  // Get all calls (with optional admin_id filtering for admin role)
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if ((userRole === 'admin' || (userRole !== 'admin' && userRole !== 'super_admin')) && adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/leads/calls/all${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || [];
  },
 
  // Get call by ID
  getById: async (id) => {
    const response = await apiRequest(`/calls/${id}`)
    return response.data || response
  },
 
  // Create new call
  create: async (callData) => {
    return await apiRequest("/calls/create", {
      method: "POST",
      body: JSON.stringify(callData),
    })
  },
 
  // Update call
  update: async (id, callData) => {
    return await apiRequest(`/calls/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(callData),
    })
  },
 
  // Delete call
  delete: async (id) => {
    return await apiRequest(`/calls/delete/${id}`, {
      method: "DELETE",
    })
  },
}
 
// Export other API modules as needed
export const authAPI = {
  login: async (credentials) => {
    return await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
 
  register: async (userData) => {
    return await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  forgotPassword: async (email) => {
    return await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  verifyOtp: async (email, otp) => {
    return await apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  resetPassword: async (token, newPassword) => {
    return await apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  changePassword: async (oldPassword, newPassword) => {
    return await apiRequest('/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  },
};

// Dashboard API
export const dashboardAPI = {
  getDashboardData: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add query parameters if provided
    if (filters.fromDate) params.append('fromDate', filters.fromDate);
    if (filters.toDate) params.append('toDate', filters.toDate);
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.role) params.append('role', filters.role);
    // admin identifier (snake/camel supported)
    if (filters.admin_id) params.append('admin_id', filters.admin_id);
    if (filters.adminId) params.append('adminId', filters.adminId);
    // Only add location parameter if it's not 'all' and not empty
    if (filters.location && filters.location !== 'all' && filters.location.trim() !== '') {
      params.append('location', filters.location);
    }
    
    const queryString = params.toString() ? `?${params}` : '';
    const response = await apiRequest(`/dashboard${queryString}`);

    return response.data || response;
  },

  // Get lead source distribution for pie chart
  getLeadSourceDistribution: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add query parameters if provided
    if (filters.fromDate) params.append('fromDate', filters.fromDate);
    if (filters.toDate) params.append('toDate', filters.toDate);
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.role) params.append('role', filters.role);
    if (filters.admin_id) params.append('admin_id', filters.admin_id);
    if (filters.adminId) params.append('adminId', filters.adminId);
    if (filters.location && filters.location !== 'all' && filters.location.trim() !== '') {
      params.append('location', filters.location);
    }
    
    const queryString = params.toString() ? `?${params}` : '';
    const response = await apiRequest(`/dashboard/leadsources${queryString}`);

    return response.data || response;
  },

  // Get touch/untouch/new leads distribution for pie chart
  getTouchStatusDistribution: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add query parameters if provided
    if (filters.fromDate) params.append('fromDate', filters.fromDate);
    if (filters.toDate) params.append('toDate', filters.toDate);
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.role) params.append('role', filters.role);
    if (filters.admin_id) params.append('admin_id', filters.admin_id);
    if (filters.adminId) params.append('adminId', filters.adminId);
    if (filters.location && filters.location !== 'all' && filters.location.trim() !== '') {
      params.append('location', filters.location);
    }
    
    const queryString = params.toString() ? `?${params}` : '';
    const response = await apiRequest(`/dashboard/touchstatus${queryString}`);

    return response.data || response;
  },

  // Get user-based lead distribution for pie chart
  getUserLeadDistribution: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add query parameters if provided
    if (filters.location) {
      params.append('location', filters.location);
    }
    if (filters.fromDate) {
      params.append('fromDate', filters.fromDate);
    }
    if (filters.toDate) {
      params.append('toDate', filters.toDate);
    }
    if (filters.userId) {
      params.append('userId', filters.userId);
    }
    if (filters.role) {
      params.append('role', filters.role);
    }
    if (filters.adminId) {
      params.append('adminId', filters.adminId);
    }
    
    const queryString = params.toString() ? `?${params}` : '';
    const response = await apiRequest(`/dashboard/userdistribution${queryString}`);

    return response.data || response;
  },

  // Get property type distribution for pie chart
  getPropertyTypeDistribution: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add query parameters if provided
    if (filters.fromDate) params.append('fromDate', filters.fromDate);
    if (filters.toDate) params.append('toDate', filters.toDate);
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.role) params.append('role', filters.role);
    if (filters.admin_id) params.append('admin_id', filters.admin_id);
    if (filters.adminId) params.append('adminId', filters.adminId);
    if (filters.location && filters.location !== 'all' && filters.location.trim() !== '') {
      params.append('location', filters.location);
    }
    
    const queryString = params.toString() ? `?${params}` : '';
    const response = await apiRequest(`/dashboard/propertytype${queryString}`);

    return response.data || response;
  },

  // Get transaction type distribution for pie chart
  getTransactionTypeDistribution: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add query parameters if provided
    if (filters.fromDate) params.append('fromDate', filters.fromDate);
    if (filters.toDate) params.append('toDate', filters.toDate);
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.role) params.append('role', filters.role);
    if (filters.admin_id) params.append('admin_id', filters.admin_id);
    if (filters.adminId) params.append('adminId', filters.adminId);
    if (filters.location && filters.location !== 'all' && filters.location.trim() !== '') {
      params.append('location', filters.location);
    }
    
    const queryString = params.toString() ? `?${params}` : '';
    const response = await apiRequest(`/dashboard/transactiontype${queryString}`);

    return response.data || response;
  },
};

// Documentation API
export const documentationAPI = {
  // Get documentation URLs
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if (userRole) params.append('role', userRole);
    if (adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/documentation${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || response;
  },

  // Create or update documentation URLs
  createOrUpdate: async (documentationData) => {
    return await apiRequest('/documentation', {
      method: 'POST',
      body: JSON.stringify(documentationData),
    });
  },

  // Delete documentation URLs
  delete: async (id) => {
    return await apiRequest(`/documentation/${id}`, {
      method: 'DELETE',
    });
  },

  // Toggle documentation visibility (legacy)
  toggleVisibility: async (id) => {
    return await apiRequest(`/documentation/${id}/toggle-visibility`, {
      method: 'PATCH',
    });
  },

  // Add documentation item
  addItem: async (id, itemData) => {
    return await apiRequest(`/documentation/${id}/items`, {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  },

  // Update documentation item
  updateItem: async (id, itemId, itemData) => {
    return await apiRequest(`/documentation/${id}/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  },

  // Delete documentation item
  deleteItem: async (id, itemId) => {
    return await apiRequest(`/documentation/${id}/items/${itemId}`, {
      method: 'DELETE',
    });
  },

  // Toggle specific item visibility
  toggleItemVisibility: async (id, itemId) => {
    return await apiRequest(`/documentation/${id}/items/${itemId}/toggle`, {
      method: 'PATCH',
    });
  },
};

// Notes Category API
export const notesCategoryAPI = {
  // Get all notes categories
  getAll: async (userRole = null, adminId = null) => {
    const params = new URLSearchParams();
    if (userRole) params.append('role', userRole);
    if (adminId) params.append('admin_id', adminId);
    
    const queryString = params.toString();
    const endpoint = `/notes-category${queryString ? `?${queryString}` : ''}`;
    const response = await apiRequest(endpoint);
    return response.data || response;
  },

  // Create a notes category
  create: async (categoryData) => {
    return await apiRequest('/notes-category', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  },

  // Update a notes category
  update: async (categoryId, categoryData) => {
    return await apiRequest(`/notes-category/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  },

  // Delete a notes category
  delete: async (categoryId) => {
    return await apiRequest(`/notes-category/${categoryId}`, {
      method: 'DELETE',
    });
  },
};

export default {
  mediatorsAPI,
  leadsAPI,
  usersAPI,
  locationsAPI,
  typesAPI,
  propertyTypesAPI,
  sourceCategoriesAPI,
  sourcesAPI,
  transactionTypesAPI,
  stagesAPI,
  callsAPI,
  authAPI,
  dashboardAPI,
  documentationAPI,
  notesCategoryAPI,
}