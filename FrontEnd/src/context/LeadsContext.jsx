import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { leadsAPI, usersAPI } from '../services/api';
import { getUserData, getUserRole } from '../utils/authStorage';
import toast from 'react-hot-toast';
import { Check, AlertTriangle, X } from 'lucide-react';
const LeadsContext = createContext(null);

export const useLeads = () => {
  const context = useContext(LeadsContext);
  if (!context) {
    throw new Error('useLeads must be used within a LeadsProvider');
  }
  return context;
};

export const LeadsProvider = ({ children }) => {
  const [leads, setLeads] = useState([]);
  const [approvedLeads, setApprovedLeads] = useState([]);
  const [purchasedLeads, setPurchasedLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formLoading, setFormLoading] = useState({ submit: false, locations: false, regions: false, zones: false });
  const [formError, setFormError] = useState(null);
  const [masters, setMasters] = useState({ locations: [], regions: [], zones: [] });

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching leads from API...');
      const response = await leadsAPI.getAll();
      setLeads(response.data ?? response);
      const leadsData = response.data || response;
      setLeads(Array.isArray(leadsData) ? leadsData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  

  const fetchApprovedLeads = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leadsAPI.getApproved();
      setApprovedLeads(response.data ?? response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPurchasedLeads = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leadsAPI.getPurchased();
      setPurchasedLeads(response.data ?? response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllLeadStatuses = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        fetchLeads(),
        fetchApprovedLeads(),
        fetchPurchasedLeads()
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getLeadById = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await leadsAPI.getById(id);
      let leadData = response.data ?? response;
      
      // Extract the latest assignedTo from history array
      if (leadData.history && Array.isArray(leadData.history) && leadData.history.length > 0) {
        const sortedHistory = leadData.history.sort((a, b) => 
          new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at)
        );
        
        const latestAssignment = sortedHistory[0];
        if (latestAssignment && latestAssignment.assignedTo) {
          leadData.assignedTo = latestAssignment.assignedTo;
        }
      }
      
      return leadData;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createLead = async (leadData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await leadsAPI.create(leadData);
      setLeads(prev => [...prev, response.data ?? response]);
      toast.success('Lead created successfully', {
        icon: <Check className="w-5 h-5 text-green-500" />,
        duration: 3000
      });
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateLead = async (id, leadData, files = {}) => {
    try {
      setLoading(true);
      setError(null);
 
      
      const response = await leadsAPI.update(id, leadData, files);
      const updated = response.data ?? response;
      
  

      setLeads(prev =>
        prev.map(lead =>
          lead._id === id || lead.id === id
            ? { ...lead, ...updated }
            : lead
        )
      );

      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteLead = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await leadsAPI.delete(id);
      setLeads(prev =>
        prev.filter(lead => lead._id !== id && lead.id !== id)
      );
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearError = useCallback(() => setError(null), []);
  const clearFormError = useCallback(() => setFormError(null), []);

  // Utility functions for user role management
  const getCurrentUserRole = useCallback(() => {
    // Try to get user role from both localStorage and sessionStorage using authStorage
    const role = getUserRole();
    if (role) return role;

    // Fallback: try to get role from user data
    const userData = getUserData();
    if (userData) {
      try {
        const parsed = JSON.parse(userData)
        
        if (parsed.role) {
          return parsed.role
        }
      } catch (e) {
        console.error('❌ Error parsing user data for role:', e)
      }
    }
    
    return 'tele_caller'
  }, []);

  const getCurrentUserInfo = useCallback(() => {
    // Try to get user data from both localStorage and sessionStorage using authStorage
    const userData = getUserData();
    if (userData) {
      try {
        const parsed = JSON.parse(userData)
        console.log('🔍 Parsed user data from storage:', parsed)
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

  const getAssignedUserInfo = useCallback(async (role, selectedUserId = null) => {
    // Debug logging to understand the input
    console.log('🔍 getAssignedUserInfo input:', { role, selectedUserId, type: typeof role, isArray: Array.isArray(role) });
    
    // Handle different input types for role parameter
    let roleValue = role;
    
    if (Array.isArray(role)) {
      // If it's an array, take the first element
      roleValue = role[0];
      console.log('🔍 Extracted from array:', roleValue);
      
      // If the extracted element is an object with a role property, extract the role string
      if (roleValue && typeof roleValue === 'object' && roleValue.role) {
        roleValue = roleValue.role;
        console.log('🔍 Extracted role string from object:', roleValue);
      }
    } else if (role && typeof role === 'object' && role.role) {
      // If it's a user object, extract the role string
      roleValue = role.role;
      console.log('🔍 Extracted from object:', roleValue);
    }
    
    // If a specific user ID is provided, find that user's info
    if (selectedUserId) {
      try {
        const user = await usersAPI.getById(selectedUserId);
        if (user) {
          console.log('🔍 Found selected user:', user);
          return {
            user_id: selectedUserId,
            name: user.name || `User ${selectedUserId}`,
            role: roleValue
          };
        }
      } catch (error) {
        console.error('❌ Error fetching user by ID:', error);
      }
    }
    
    // Fetch all users to find someone with the matching role
    try {
      const allUsers = await usersAPI.getAll();
      const userWithRole = allUsers.find(user => user.role === roleValue);
      
      if (userWithRole) {
        console.log('🔍 Found user with matching role:', userWithRole);
        return {
          user_id: userWithRole._id || userWithRole.user_id || userWithRole.id,
          name: userWithRole.name,
          role: roleValue
        };
      }
    } catch (error) {
      console.error('❌ Error fetching users:', error);
    }
    
    // Fallback: create a user object for the assigned role (not the current user)
    const result = {
      user_id: `${roleValue}_user_id`, // Generate a placeholder ID based on role
      name: `${roleValue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} User`, // Generate a name based on role
      role: roleValue
    };
    
    console.log('🔍 getAssignedUserInfo fallback result:', result);
    return result;
  }, []);

  // Form validation
  const validateLeadForm = useCallback((formData) => {
    const nextErrors = {}

    if (!formData.contactNumber?.trim()) {
      nextErrors.contactNumber = "Contact number is required"
    } else if (!/^[+]?[0-9]{10,15}$/.test(formData.contactNumber.replace(/\s/g, ""))) {
      nextErrors.contactNumber = "Invalid contact number format"
    }

    if (!formData.mediatorName?.trim()) nextErrors.mediatorName = "Mediator/Owner name is required"
    if (!formData.location) nextErrors.location = "Location is required"
    if (!formData.landName?.trim()) nextErrors.landName = "Land name is required"
    if (!formData.sourceCategory) nextErrors.sourceCategory = "Source category is required"
    if (!formData.source) nextErrors.source = "Source is required"

    // Numeric fields validation
    const numericFields = ["extent", "fsi", "asp", "revenue", "rate", "builderShare"]
    if (numericFields && Array.isArray(numericFields)) {
      numericFields.forEach((k) => {
        const v = formData[k]
        if (v && isNaN(parseFloat(v))) nextErrors[k] = `${k} must be a number`
      })
    }

    // File validation
    const validateFile = (fileKey, file) => {
      if (!file) return ""
      const maxSize = 2 * 1024 * 1024
      const allowed = ["image/jpeg", "image/jpg", "image/png"]
      if (file.size > maxSize) return "File size must be less than 2MB"
      if (!allowed.includes(file.type)) return "Invalid file type. Only JPG/PNG images are allowed"
      return ""
    }

    if (formData.checkFMBSketch) {
      if (!formData.fileFMBSketch) nextErrors.fileFMBSketch = "FMB Sketch file is required when checkbox is checked"
      else {
        const msg = validateFile("fileFMBSketch", formData.fileFMBSketch)
        if (msg) nextErrors.fileFMBSketch = msg
      }
    }

    if (formData.checkPattaChitta) {
      if (!formData.filePattaChitta) nextErrors.filePattaChitta = "Patta/Chitta file is required when checkbox is checked"
      else {
        const msg = validateFile("filePattaChitta", formData.filePattaChitta)
        if (msg) nextErrors.filePattaChitta = msg
      }
    }

    return nextErrors
  }, []);

  // Fetch locations data
  const fetchLocations = useCallback(async () => {
    setFormLoading(prev => ({ ...prev, locations: true, regions: true, zones: true }))
    setFormError(null)

    try {
      const locationsData = await locationsAPI.getAll()
      const transformedLocations = locationsData.map((loc) => ({
        id: loc._id,
        name: loc.location,
        regions: loc.regions || [],
      }))

      const transformedRegions = []
      const transformedZones = []

      if (locationsData && Array.isArray(locationsData)) {
        locationsData.forEach((location) => {
          if (location.regions?.length > 0) {
            const regions = location.regions || []
            if (Array.isArray(regions)) {
              regions.forEach((region) => {
                transformedRegions.push({
                  id: region._id,
                  location: location.location,
                  region: region.region,
                  zones: region.zones || [],
                })

                if (region.zones?.length > 0) {
                  const zones = region.zones || []
                  if (Array.isArray(zones)) {
                    zones.forEach((zone) => {
                      transformedZones.push({
                        id: zone._id,
                        location: location.location,
                        region: region.region,
                        zone: zone.zone,
                      })
                    })
                  }
                }
              })
            }
          }
        })
      }

      setMasters({ locations: transformedLocations, regions: transformedRegions, zones: transformedZones })
    } catch (err) {
      console.error("Failed to fetch locations:", err)
      const errorMsg = err.response?.data?.message || "Failed to load locations. Please try again."
      setFormError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setFormLoading(prev => ({ ...prev, locations: false, regions: false, zones: false }))
    }
  }, []);

  // Transform form data to API payload
  const transformLeadPayload = useCallback(async (formData, originalData = null) => {
    const yesNo = (v) => (v ? "Yes" : "No")
    const currentRoleValue = getCurrentUserRole()

    const competitorAnalysis = [
      {
        developerName: formData.competitorDeveloperName || "",
        projectName: formData.competitorProjectName || "",
        productType: formData.competitorProductType || "",
        location: formData.competitorLocation || "",
        plotUnitSize: formData.competitorPlotSize || "",
        landExtent: formData.competitorLandExtent || "",
        priceRange: formData.competitorPriceRange || "",
        approxPrice: formData.competitorApproxPrice || "",
        approxPriceCent: formData.competitorApproxPriceCent || "",
        totalPlotsUnits: formData.competitorTotalUnits || "",
        keyAmenities: String(formData.competitorKeyAmenities || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        uspPositioning: formData.competitorUSP || "",
      },
    ]

    const checkListPage = [
      {
        landLocation: formData.checkLandLocation || "",
        landExtent: formData.checkLandExtent || "",
        landZone: formData.checkLandZone || "",
        classificationOfLand: formData.checkLandClassification || "",
        googlePin: formData.checkGooglePin || "",
        approachRoadWidth: formData.checkApproachRoadWidth || "",
        ebLine: yesNo(formData.checkEBLine),
        soilType: formData.checkSoilType || "",
        quarryCrusher: yesNo(formData.checkQuarryCrusher),
        sellingPrice: formData.checkSellingPrice || "",
        guidelineValue: formData.checkGuidelineValue || "",
        locationSellingPrice: formData.checkLocationSellingPrice || "",
        marketingPrice: formData.checkMarketingPrice || "",
        roadWidth: formData.checkRoadWidth || "",
        govtLandAcquisition: yesNo(formData.checkGovtLandAcquisition),
        railwayTrackNoc: yesNo(formData.checkRailwayTrackNOC),
        bankIssues: yesNo(formData.checkBankIssues),
        dumpyardQuarryCheck: yesNo(formData.checkDumpyardQuarry),
        waterbodyNearby: yesNo(formData.checkWaterbodyNearby),
        nearbyHtLine: yesNo(formData.checkNearbyHTLine),
        templeLand: yesNo(formData.checkTempleLand),
        futureGovtProjects: yesNo(formData.checkFutureGovtProjects),
        farmLand: yesNo(formData.checkFarmLand),
        totalSaleableArea: formData.checkTotalSaleableArea || "",
        landCleaning: yesNo(formData.checkLandCleaning),
        subDivision: yesNo(formData.checkSubDivision),
        soilTest: yesNo(formData.checkSoilTest),
        waterList: yesNo(formData.checkWaterList),
        ownerName: formData.checkOwnerName || "",
        consultantName: formData.checkConsultantName || "",
        notes: formData.checkNotes || "",
        projects: formData.checkProjects || "",
        googleLocation: formData.checkGoogleLocation || "",
      },
    ]

    // For new leads, send all fields
    if (!originalData) {
      const currentUserInfo = getCurrentUserInfo();
<<<<<<< HEAD
      const assignedUserInfo = await getAssignedUserInfo(formData.assignedTo || currentRoleValue, formData.assignToUser);
      
      console.log('🔍 currentUserInfo:', currentUserInfo);
      console.log('🔍 assignedUserInfo:', assignedUserInfo);
=======
      const assignedUserInfo = getAssignedUserInfo(formData.assignedTo || currentRoleValue, formData.assignToUser);
 
>>>>>>> ea6d768529d9a424af3a8649ccb5f17f38bd8850
      
      const payload = {
        leadType: formData.leadType || "mediator",
        contactNumber: formData.contactNumber || "",
        mediatorName: formData.mediatorName || "",
        date: new Date().toISOString(),
        location: formData.location || "",
        landName: formData.landName || "",
        sourceCategory: formData.sourceCategory || "",
        source: formData.source || "",
        currentRole: [{
          user_id: currentUserInfo.user_id,
          name: currentUserInfo.name,
          role: currentUserInfo.role
        }],
        assignedTo: [{
          user_id: assignedUserInfo.user_id,
          name: assignedUserInfo.name,
          role: assignedUserInfo.role
        }],
        competitorAnalysis,
        checkListPage,
      }

      console.log('payload:', payload);
      // Add optional fields
      const optionalFields = [
        'mediatorId', 'zone', 'unit', 'propertyType', 'fsi', 'asp', 'revenue',
        'transactionType', 'rate', 'builderShare', 'refundable', 'nonRefundable',
        'landmark', 'frontage', 'roadWidth', 'sspde', 'remark', 'lead_stage',
        'inquiredBy', 'L1_Qualification', 'directorSVStatus', 'callDate', 'callTime'
      ]

      if (optionalFields && Array.isArray(optionalFields)) {
        optionalFields.forEach(field => {
          if (formData[field]) {
            if (field === 'lead_stage') payload.lead_stage = formData[field]
            else if (field === 'leadStatus') payload.lead_status = formData[field]

            else payload[field] = formData[field]
          }
        })
      }

      // ✅ Always send lead_stage (from form leadStatus)
      payload.lead_stage = formData.lead_stage || null

      // ✅ Always send lead_status separately (from form lead_stage)
      payload.lead_status = formData.leadStatus || null

      if (formData.callNotes) {
        payload.note = formData.callNotes
        const currentUser = getCurrentUserInfo()
        payload.userId = currentUser.user_id
        payload.role = currentUser.role
        payload.name = currentUser.name || formData.mediatorName || 'Unknown User'
        payload.callDate = formData.callDate
        payload.callTime = formData.callTime
      }

      // Yield calculation data - send area with proper structure
      const calculateAreaInCents = () => {
        const areaValue = formData.areaValue;
        const areaUnit = formData.areaUnit;
        
        if (!areaValue || !areaUnit) return 0;
        
        const value = parseFloat(areaValue);
        if (isNaN(value) || value <= 0) return 0;

        switch (areaUnit) {
          case "cents":
            return value;
          case "acres":
            return value * 100;
          case "hectare":
            return value * 247.105;
          default:
            return 0;
        }
      };
      
      const areaInCents = calculateAreaInCents();
      payload.area = {
        value: parseFloat(formData.areaValue) || 0,
        unit: formData.areaUnit || "hectare",
        areaInCents: areaInCents
      }

      payload.channel = {
        width: parseFloat(formData.channelWidth) || 0,
        mannualLength: parseFloat(formData.channelLength) || 0,
        inBetweenSite: parseFloat(formData.channelInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.channelNearBoundary) || 0
      }

      payload.gasLine = {
        width: parseFloat(formData.gasLineWidth) || 0,
        length: parseFloat(formData.gasLineLength) || 0,
        inBetweenSite: parseFloat(formData.gasLineInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.gasLineNearBoundary) || 0
      }


      payload.htTowerLine = {
        width: parseFloat(formData.htTowerLineWidth) || 0,
        manualLength: parseFloat(formData.htTowerLineLength) || 0,
        inBetweenSite: parseFloat(formData.htTowerLineInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.htTowerLineNearBoundary) || 0
      }


      payload.river = {
        length: parseFloat(formData.riverLength) || 0,
        nearBySiteBoundary: parseFloat(formData.riverNearBoundary) || 0
      }

      payload.lake = {
        length: parseFloat(formData.lakeLength) || 0,
        nearBySiteBoundary: parseFloat(formData.lakeNearBoundary) || 0
      }

      payload.railwayBoundary = {
        length: parseFloat(formData.railwayLength) || 0,
        nearBySiteBoundary: parseFloat(formData.railwayNearBoundary) || 0
      }

      payload.burialGround = {
        length: parseFloat(formData.burialGroundLength) || 0,
        nearBySiteBoundary: parseFloat(formData.burialGroundNearBoundary) || 0
      }

      payload.highway = {
        length: parseFloat(formData.highwayLength) || 0,
        nearBySiteBoundary: parseFloat(formData.highwayNearBoundary) || 0
      }

      payload.roadArea = {
        siteArea: parseFloat(formData.roadSiteArea) || 0,
        manualRoadArea: parseFloat(formData.manualRoadArea) || 0
      }

      console.log('🔍 transformLeadPayload - roadArea values:', {
        roadSiteArea_from_form: formData.roadSiteArea,
        parsed_roadSiteArea: parseFloat(formData.roadSiteArea),
        final_roadSiteArea: parseFloat(formData.roadSiteArea) || 0
      });

      // OSR data - use calculated areaInCents instead of form value
      const osrPercentage = parseFloat(formData.osrPercentage) || 0;
      
      console.log('🔍 transformLeadPayload - OSR values:', {
        osrSiteArea_from_form: formData.osrSiteArea,
        calculated_areaInCents: areaInCents,
        final_osrSiteArea: areaInCents
      });
      
      payload.osr = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.osrManualRoadArea) || 0,
        percentage: osrPercentage
      }

      // TNEB data - use calculated areaInCents instead of form value
      const tnebPercentage = parseFloat(formData.tnebPercentage) || 0;
      
      console.log('🔍 transformLeadPayload - TNEB values:', {
        tnebSiteArea_from_form: formData.tnebSiteArea,
        calculated_areaInCents: areaInCents,
        final_tnebSiteArea: areaInCents
      });
      
      payload.tneb = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.tnebManualRoadArea) || 0,
        percentage: tnebPercentage
      }

      // Local Body data - use calculated areaInCents instead of form value
      const localBodyPercentage = parseFloat(formData.localBodyPercentage) || 0;
      
      console.log('🔍 transformLeadPayload - Local Body values:', {
        localBodySiteArea_from_form: formData.localBodySiteArea,
        calculated_areaInCents: areaInCents,
        final_localBodySiteArea: areaInCents
      });
      
      payload.localBody = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.localBodyManualRoadArea) || 0,
        percentage: localBodyPercentage
      }

      return payload
    }

    // For existing leads, send only changed fields
    const payload = {}
    
    const addIfChanged = (fieldName, currentValue, originalValue) => {
      // Handle undefined/null values by treating them as empty strings for comparison
      const normalizedCurrent = currentValue === undefined || currentValue === null ? "" : currentValue;
      const normalizedOriginal = originalValue === undefined || originalValue === null ? "" : originalValue;
      
      const currentStr = JSON.stringify(normalizedCurrent)
      const originalStr = JSON.stringify(normalizedOriginal)
      const hasChanged = currentStr !== originalStr
      
      // Only add to payload if the value is not empty or if it actually changed
      if (hasChanged && normalizedCurrent !== "") {
        payload[fieldName] = normalizedCurrent
        console.log(`📝 Adding to payload: ${fieldName} = ${normalizedCurrent}`)
      } else {
        console.log(`⏭️ Skipping ${fieldName}: current="${normalizedCurrent}", original="${normalizedOriginal}", changed=${hasChanged}`)
      }
    }

    // Check base fields
    addIfChanged('leadType', formData.leadType || "mediator", originalData?.leadType || "mediator")
    addIfChanged('contactNumber', formData.contactNumber || "", originalData?.contactNumber || "")
    addIfChanged('mediatorName', formData.mediatorName || "", originalData?.mediatorName || "")
    addIfChanged('location', formData.location || "", originalData?.location || "")
    addIfChanged('landName', formData.landName || "", originalData?.landName || "")
    addIfChanged('sourceCategory', formData.sourceCategory || "", originalData?.sourceCategory || "")
    addIfChanged('source', formData.source || "", originalData?.source || "")
    
    // Handle role assignments
    const currentUserInfo = getCurrentUserInfo();
    const assignedUserInfo = await getAssignedUserInfo(formData.assignedTo || currentRoleValue, formData.assignToUser);
    
    // Ensure we're comparing role strings properly
    const originalCurrentRole = Array.isArray(originalData?.currentRole) ? originalData.currentRole[0]?.role : originalData?.currentRole;
    const originalAssignedRole = Array.isArray(originalData?.assignedTo) ? originalData.assignedTo[0]?.role : originalData?.assignedTo;
    
    if (!originalCurrentRole || originalCurrentRole !== currentUserInfo.role) {
      payload.currentRole = [currentUserInfo];
    }
    if (!originalAssignedRole || originalAssignedRole !== assignedUserInfo.role) {
      payload.assignedTo = [assignedUserInfo];
    }
    

    // Check other fields
    const fieldsToCheck = [
      'mediatorId', 'zone', 'extent', 'unit', 'propertyType', 'fsi', 'asp', 'revenue',
      'transactionType', 'rate', 'builderShare', 'refundable', 'nonRefundable',
      'landmark', 'frontage', 'roadWidth', 'sspde', 'remark', 'lead_stage',
      'inquiredBy', 'L1_Qualification', 'directorSVStatus', 'callDate', 'callTime'
    ]

    if (fieldsToCheck && Array.isArray(fieldsToCheck)) {
      fieldsToCheck.forEach(field => {
        addIfChanged(field, formData[field], originalData?.[field])
      })
    }

    // Handle lead_status from form lead_stage and lead_stage from form leadStatus
    addIfChanged("lead_stage", String(formData.leadStatus).toLowerCase(), String(originalData?.lead_stage).toLowerCase())
    
    addIfChanged(
      "lead_status",
      formData.lead_stage,
      originalData?.lead_stage
    )
    addIfChanged('notes', formData.callNotes, originalData?.callNotes)

    // Check structured data
    const originalCompetitor = originalData?.competitorAnalysis?.[0] || {}
    const currentCompetitor = competitorAnalysis[0]
    let competitorChanged = false
    
    if (currentCompetitor && typeof currentCompetitor === 'object') {
      Object.keys(currentCompetitor).forEach(key => {
        if (JSON.stringify(currentCompetitor[key]) !== JSON.stringify(originalCompetitor[key])) {
          competitorChanged = true
        }
      })
    }
    
    if (competitorChanged) {
      payload.competitorAnalysis = competitorAnalysis
    }

    const originalChecklist = originalData?.checkListPage?.[0] || {}
    const currentChecklist = checkListPage[0]
    let checklistChanged = false
    
    if (currentChecklist && typeof currentChecklist === 'object') {
      Object.keys(currentChecklist).forEach(key => {
        if (JSON.stringify(currentChecklist[key]) !== JSON.stringify(originalChecklist[key])) {
          checklistChanged = true
        }
      })
    }
    
    if (checklistChanged) {
      payload.checkListPage = checkListPage
    }

    // Check yield calculation fields for changes
    const yieldCalculationFields = [
      'areaValue', 'areaUnit', 'channelWidth', 'channelLength', 'channelInBetween', 'channelNearBoundary',
      'gasLineWidth', 'gasLineLength', 'gasLineInBetween', 'gasLineNearBoundary',
      'htTowerLineWidth', 'htTowerLineLength', 'htTowerLineInBetween', 'htTowerLineNearBoundary',
      'riverLength', 'riverNearBoundary', 'lakeLength', 'lakeNearBoundary',
      'railwayBoundaryLength', 'railwayBoundaryNearBoundary', 'burialGroundLength', 'burialGroundNearBoundary',
      'highwayLength', 'highwayNearBoundary', 'roadSiteArea', 'manualRoadArea',
      'osrSiteArea', 'osrManualRoadArea', 'osrPercentage', 'tnebSiteArea', 'tnebManualRoadArea', 
      'tnebPercentage', 'localBodySiteArea', 'localBodyManualRoadArea', 'localBodyPercentage'
    ]

    let yieldCalculationChanged = false
    const yieldCalculationData = {}

    // Check each yield calculation field for changes
    yieldCalculationFields.forEach(field => {
      const currentValue = formData[field] || ""
      const originalValue = originalData?.yieldCalculation?.inputs?.[getFieldMapping(field)] || ""
      
      if (currentValue !== originalValue.toString()) {
        yieldCalculationChanged = true
        console.log(`📝 Yield field changed: ${field}, current="${currentValue}", original="${originalValue}"`)
      }
    })

    // Helper function to map form field names to yieldCalculation input structure
    function getFieldMapping(formField) {
      const mapping = {
        'channelWidth': 'channel.width', 'channelLength': 'channel.length', 'channelInBetween': 'channel.inBetween', 'channelNearBoundary': 'channel.nearBoundary',
        'gasLineWidth': 'gasLine.width', 'gasLineLength': 'gasLine.length', 'gasLineInBetween': 'gasLine.inBetween', 'gasLineNearBoundary': 'gasLine.nearBoundary',
        'htTowerLineWidth': 'htTowerLine.width', 'htTowerLineLength': 'htTowerLine.length', 'htTowerLineInBetween': 'htTowerLine.inBetween', 'htTowerLineNearBoundary': 'htTowerLine.nearBoundary',
        'riverLength': 'river.length', 'riverNearBoundary': 'river.nearBoundary',
        'lakeLength': 'lake.length', 'lakeNearBoundary': 'lake.nearBoundary',
        'railwayBoundaryLength': 'railwayBoundary.length', 'railwayBoundaryNearBoundary': 'railwayBoundary.nearBoundary',
        'burialGroundLength': 'burialGround.length', 'burialGroundNearBoundary': 'burialGround.nearBoundary',
        'highwayLength': 'highway.length', 'highwayNearBoundary': 'highway.nearBoundary',
        'roadSiteArea': 'roadArea.siteArea', 'manualRoadArea': 'roadArea.manualRoadArea',
        'osrSiteArea': 'osr.siteArea', 'osrManualRoadArea': 'osr.manualRoadArea', 'osrPercentage': 'osr.percentage',
        'tnebSiteArea': 'tneb.siteArea', 'tnebManualRoadArea': 'tneb.manualRoadArea', 'tnebPercentage': 'tneb.percentage',
        'localBodySiteArea': 'localBody.siteArea', 'localBodyManualRoadArea': 'localBody.manualRoadArea', 'localBodyPercentage': 'localBody.percentage'
      }
      return mapping[formField] || formField
    }

    // If any yield calculation fields changed, send all yield calculation data
    if (yieldCalculationChanged) {
      console.log('🔄 Yield calculation fields changed, sending updated data')
      
      // Send yield calculation data as separate fields for backend processing
      payload.area = {
        value: parseFloat(formData.areaValue) || 0,
        unit: formData.areaUnit || "hectare"
      }

      payload.channel = {
        width: parseFloat(formData.channelWidth) || 0,
        mannualLength: parseFloat(formData.channelLength) || 0,
        inBetweenSite: parseFloat(formData.channelInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.channelNearBoundary) || 0
      }

      payload.gasLine = {
        width: parseFloat(formData.gasLineWidth) || 0,
        length: parseFloat(formData.gasLineLength) || 0,
        inBetweenSite: parseFloat(formData.gasLineInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.gasLineNearBoundary) || 0
      }

      payload.htTowerLine = {
        width: parseFloat(formData.htTowerLineWidth) || 0,
        manualLength: parseFloat(formData.htTowerLineLength) || 0,
        inBetweenSite: parseFloat(formData.htTowerLineInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.htTowerLineNearBoundary) || 0
      }

      payload.river = {
        length: parseFloat(formData.riverLength) || 0,
        nearBySiteBoundary: parseFloat(formData.riverNearBoundary) || 0
      }

      payload.lake = {
        length: parseFloat(formData.lakeLength) || 0,
        nearBySiteBoundary: parseFloat(formData.lakeNearBoundary) || 0
      }

      payload.railwayBoundary = {
        length: parseFloat(formData.railwayBoundaryLength) || 0,
        nearBySiteBoundary: parseFloat(formData.railwayBoundaryNearBoundary) || 0
      }

      payload.burialGround = {
        length: parseFloat(formData.burialGroundLength) || 0,
        nearBySiteBoundary: parseFloat(formData.burialGroundNearBoundary) || 0
      }

      payload.highway = {
        length: parseFloat(formData.highwayLength) || 0,
        nearBySiteBoundary: parseFloat(formData.highwayNearBoundary) || 0
      }

      // Calculate areaInCents for OSR, TNEB, and Local Body
      const areaValue = parseFloat(formData.areaValue) || 0;
      const areaUnit = formData.areaUnit || "hectare";
      let areaInCents = areaValue;
      
      if (areaUnit === "acres") {
        areaInCents = areaValue * 100;
      } else if (areaUnit === "hectare" || areaUnit === "hectares") {
        areaInCents = areaValue * 247.105;
      }

      payload.roadArea = {
        siteArea: parseFloat(formData.roadSiteArea) || 0,
        manualRoadArea: parseFloat(formData.manualRoadArea) || 0
      }

      payload.osr = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.osrManualRoadArea) || 0,
        percentage: parseFloat(formData.osrPercentage) || 0
      }

      payload.tneb = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.tnebManualRoadArea) || 0,
        percentage: parseFloat(formData.tnebPercentage) || 0
      }

      payload.localBody = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.localBodyManualRoadArea) || 0,
        percentage: parseFloat(formData.localBodyPercentage) || 0
      }
    }

    // Only include currentRole and assignedTo if they actually changed
    // Don't force include them for updates to avoid validation issues

    // Ensure required fields are included for updates
    if (!payload.contactNumber && originalData?.contactNumber) {
      payload.contactNumber = originalData.contactNumber;
    }
    if (!payload.date && originalData?.date) {
      payload.date = originalData.date;
    }

    return payload
  }, []);

  // Submit lead form
  const submitLeadForm = useCallback(async (formData, originalData = null, files = {}) => {
    const validationErrors = validateLeadForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      const errorMessages = Object.values(validationErrors).join('\n')
      toast.error("Please fix the following errors:\n" + errorMessages, {
        duration: 5000,
        style: {
          whiteSpace: 'pre-line',
          maxWidth: '500px'
        }
      })
      throw { validationErrors }
    }

    setFormLoading(prev => ({ ...prev, submit: true }))
    setFormError(null)
    // const submitToast = toast.loading(originalData ? 'Updating lead...' : 'Creating lead...')

    try {
      const leadPayload = await transformLeadPayload(formData, originalData)
      
      const filesToUpload = {
        ...(formData.checkFMBSketch && formData.fileFMBSketch ? { fmb_sketch: formData.fileFMBSketch } : {}),
        ...(formData.checkPattaChitta && formData.filePattaChitta ? { patta_chitta: formData.filePattaChitta } : {}),
      }

      let result;
      if (originalData) {
        // Update existing lead
        result = await updateLead(originalData._id || originalData.id, leadPayload, filesToUpload)
      } else {
        // Create new lead
        result = await createLead(leadPayload, filesToUpload)
      }

      // toast.success(originalData ? 'Lead updated successfully!' : 'Lead created successfully!', {
      //   id: submitToast,
      //   duration: 3000
      // })

      if (Object.keys(filesToUpload).length > 0) {
        toast.success('Files uploaded successfully', { duration: 2000 })
      }

      return result
    } catch (error) {
      console.error("Submit error:", error)
      let errorMessage = "Failed to submit lead. Please try again."

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.message) {
        errorMessage = error.message
      }

      setFormError(errorMessage)
      // toast.error(errorMessage, {
      //   id: submitToast,
      //   duration: 5000,
      //   style: {
      //     whiteSpace: 'pre-line',
      //     maxWidth: '500px'
      //   }
      // })
      throw error
    } finally {
      setFormLoading(prev => ({ ...prev, submit: false }))
    }
  }, [validateLeadForm, transformLeadPayload, updateLead, createLead]);

  return (
    <LeadsContext.Provider
      value={{
        leads,
        approvedLeads,
        purchasedLeads,
        loading,
        error,
        fetchLeads,
        fetchApprovedLeads,
        fetchPurchasedLeads,
        fetchAllLeadStatuses,
        getLeadById,
        createLead,
        updateLead,
        deleteLead,
        clearError,
        clearFormError,
        // Form utilities
        getCurrentUserRole,
        getCurrentUserInfo,
        getAssignedUserInfo,
        validateLeadForm,
        fetchLocations,
        transformLeadPayload,
        submitLeadForm,
        // Form state
        formLoading,
        formError,
        setFormError,
        masters,
      }}
    >
      {children}
    </LeadsContext.Provider>
  );
};

export default LeadsContext;
