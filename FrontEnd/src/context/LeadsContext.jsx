import React, { createContext, useContext, useState, useCallback } from 'react';
import { leadsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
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

  const getEffectiveAssignedTo = useCallback((lead) => {
    if (!lead) return lead;

    const direct = lead.assignedTo;
    if (Array.isArray(direct) && direct.length > 0) return direct;
    if (direct && typeof direct === 'object' && !Array.isArray(direct) && (direct.user_id || direct.role)) return direct;
    if (typeof direct === 'string' && direct) return direct;

    const history = lead.history;
    if (!Array.isArray(history) || history.length === 0) return direct;

    const sorted = [...history].sort((a, b) => {
      const aT = new Date(a?.createdAt || a?.created_at || 0).getTime();
      const bT = new Date(b?.createdAt || b?.created_at || 0).getTime();
      return bT - aT;
    });

    return sorted[0]?.assignedTo ?? direct;
  }, []);

  const fetchLeads = async () => {
    try {
      // setLoading(true);
      setError(null);
      const currentUserInfo = getCurrentUserInfo();
      const userRole = getCurrentUserRole();
      const userId = isAdmin() ? null : currentUserInfo.user_id;
      const adminId = isAdmin() ? currentUserInfo.user_id : null;
      const response = await leadsAPI.getAll(userId, userRole, adminId);
      let leadsData = response.data || response;

      // Apply frontend filtering for non-admin users
      if (!isAdmin() && Array.isArray(leadsData)) {
        const currentUserRole = getCurrentUserRole();

        leadsData = leadsData.filter(lead => {
          const effectiveAssignedTo = getEffectiveAssignedTo(lead);
          // User can see lead if they created it
          if (lead.created_by === currentUserInfo.user_id) {
            // Special rule: tele_caller should NOT see leads they created once assigned to someone else
            if (currentUserRole === 'tele_caller') {
              const isUnassigned =
                !effectiveAssignedTo ||
                (Array.isArray(effectiveAssignedTo) && effectiveAssignedTo.length === 0) ||
                (typeof effectiveAssignedTo === 'object' && !Array.isArray(effectiveAssignedTo) && !effectiveAssignedTo?.user_id && !effectiveAssignedTo?.role);

              if (isUnassigned) return true;

              // assignedTo is an array of user assignments
              if (Array.isArray(effectiveAssignedTo)) {
                // If it contains any assignment to someone else, tele_caller should not see it
                const hasOtherAssignee = effectiveAssignedTo.some(
                  (assignment) => assignment?.user_id && assignment.user_id !== currentUserInfo.user_id
                );

                const hasOtherRole = effectiveAssignedTo.some(
                  (assignment) => assignment?.role && assignment.role !== 'tele_caller'
                );

                if (hasOtherAssignee || hasOtherRole) return false;

                return effectiveAssignedTo.some(assignment => assignment?.user_id === currentUserInfo.user_id);
              }

              // assignedTo is a single object assignment
              if (typeof effectiveAssignedTo === 'object') {
                if (effectiveAssignedTo?.role && effectiveAssignedTo.role !== 'tele_caller') return false;
                return effectiveAssignedTo?.user_id === currentUserInfo.user_id;
              }

              // assignedTo is a role string
              if (typeof effectiveAssignedTo === 'string') {
                return effectiveAssignedTo === 'tele_caller';
              }

              return false;
            }

            return true;
          }
          
          // User can see lead if it's currently assigned to them specifically (by user_id)
          if (effectiveAssignedTo && Array.isArray(effectiveAssignedTo)) {
            return effectiveAssignedTo.some(assignment => 
              assignment.user_id === currentUserInfo.user_id
            );
          }

          // Handle case where assignedTo is a single object
          if (effectiveAssignedTo && typeof effectiveAssignedTo === 'object') {
            return effectiveAssignedTo.user_id === currentUserInfo.user_id;
          }

          return false;
        });
      }

      setLeads(Array.isArray(leadsData) ? leadsData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      // setLoading(false);
    }
  };


  const fetchApprovedLeads = async () => {
    try {
      setLoading(true);
      setError(null);
      const currentUserInfo = getCurrentUserInfo();
      const userRole = getCurrentUserRole();
      const userId = isAdmin() ? null : currentUserInfo.user_id;
      const adminId = isAdmin() ? currentUserInfo.user_id : null;
      const response = await leadsAPI.getApproved(userId, userRole, adminId);
      let approvedLeadsData = response.data || response;

      // Apply frontend filtering for non-admin users
      if (!isAdmin() && Array.isArray(approvedLeadsData)) {
        const currentUserRole = getCurrentUserRole();

        approvedLeadsData = approvedLeadsData.filter(lead => {
          const effectiveAssignedTo = getEffectiveAssignedTo(lead);
          // User can see lead if they created it
          if (lead.created_by === currentUserInfo.user_id) {
            // Special rule: tele_caller should NOT see leads they created once assigned to someone else
            if (currentUserRole === 'tele_caller') {
              const isUnassigned =
                !effectiveAssignedTo ||
                (Array.isArray(effectiveAssignedTo) && effectiveAssignedTo.length === 0) ||
                (typeof effectiveAssignedTo === 'object' && !Array.isArray(effectiveAssignedTo) && !effectiveAssignedTo?.user_id && !effectiveAssignedTo?.role);

              if (isUnassigned) return true;

              // assignedTo is an array of user assignments
              if (Array.isArray(effectiveAssignedTo)) {
                const hasOtherAssignee = effectiveAssignedTo.some(
                  (assignment) => assignment?.user_id && assignment.user_id !== currentUserInfo.user_id
                );
                const hasOtherRole = effectiveAssignedTo.some(
                  (assignment) => assignment?.role && assignment.role !== 'tele_caller'
                );
                if (hasOtherAssignee || hasOtherRole) return false;
                return effectiveAssignedTo.some(assignment => assignment?.user_id === currentUserInfo.user_id);
              }

              // assignedTo is a single object assignment
              if (typeof effectiveAssignedTo === 'object') {
                if (effectiveAssignedTo?.role && effectiveAssignedTo.role !== 'tele_caller') return false;
                return effectiveAssignedTo?.user_id === currentUserInfo.user_id;
              }

              // assignedTo is a role string
              if (typeof effectiveAssignedTo === 'string') {
                return effectiveAssignedTo === 'tele_caller';
              }

              return false;
            }

            return true;
          }
          
          // User can see lead if it's currently assigned to them specifically (by user_id)
          if (effectiveAssignedTo && Array.isArray(effectiveAssignedTo)) {
            return effectiveAssignedTo.some(assignment => 
              assignment.user_id === currentUserInfo.user_id
            );
          }

          // Handle case where assignedTo is a single object
          if (effectiveAssignedTo && typeof effectiveAssignedTo === 'object') {
            return effectiveAssignedTo.user_id === currentUserInfo.user_id;
          }

          return false;
        });
      }

      setApprovedLeads(Array.isArray(approvedLeadsData) ? approvedLeadsData : []);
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
      const currentUserInfo = getCurrentUserInfo();
      const userRole = getCurrentUserRole();
      const userId = isAdmin() ? null : currentUserInfo.user_id;
      const adminId = isAdmin() ? currentUserInfo.user_id : null;
      const response = await leadsAPI.getPurchased(userId, userRole, adminId);
      let purchasedLeadsData = response.data || response;

      // Apply frontend filtering for non-admin users
      if (!isAdmin() && Array.isArray(purchasedLeadsData)) {
        const currentUserRole = getCurrentUserRole();

        purchasedLeadsData = purchasedLeadsData.filter(lead => {
          const effectiveAssignedTo = getEffectiveAssignedTo(lead);
          // User can see lead if they created it
          if (lead.created_by === currentUserInfo.user_id) {
            // Special rule: tele_caller should NOT see leads they created once assigned to someone else
            if (currentUserRole === 'tele_caller') {
              const isUnassigned =
                !effectiveAssignedTo ||
                (Array.isArray(effectiveAssignedTo) && effectiveAssignedTo.length === 0) ||
                (typeof effectiveAssignedTo === 'object' && !Array.isArray(effectiveAssignedTo) && !effectiveAssignedTo?.user_id && !effectiveAssignedTo?.role);

              if (isUnassigned) return true;

              // assignedTo is an array of user assignments
              if (Array.isArray(effectiveAssignedTo)) {
                const hasOtherAssignee = effectiveAssignedTo.some(
                  (assignment) => assignment?.user_id && assignment.user_id !== currentUserInfo.user_id
                );
                const hasOtherRole = effectiveAssignedTo.some(
                  (assignment) => assignment?.role && assignment.role !== 'tele_caller'
                );
                if (hasOtherAssignee || hasOtherRole) return false;
                return effectiveAssignedTo.some(assignment => assignment?.user_id === currentUserInfo.user_id);
              }

              // assignedTo is a single object assignment
              if (typeof effectiveAssignedTo === 'object') {
                if (effectiveAssignedTo?.role && effectiveAssignedTo.role !== 'tele_caller') return false;
                return effectiveAssignedTo?.user_id === currentUserInfo.user_id;
              }

              // assignedTo is a role string
              if (typeof effectiveAssignedTo === 'string') {
                return effectiveAssignedTo === 'tele_caller';
              }

              return false;
            }

            return true;
          }
          
          // User can see lead if it's currently assigned to them specifically (by user_id)
          if (effectiveAssignedTo && Array.isArray(effectiveAssignedTo)) {
            return effectiveAssignedTo.some(assignment => 
              assignment.user_id === currentUserInfo.user_id
            );
          }

          // Handle case where assignedTo is a single object
          if (effectiveAssignedTo && typeof effectiveAssignedTo === 'object') {
            return effectiveAssignedTo.user_id === currentUserInfo.user_id;
          }

          return false;
        });
      }

      setPurchasedLeads(Array.isArray(purchasedLeadsData) ? purchasedLeadsData : []);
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

  const createLead = async (leadData, files = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await leadsAPI.create(leadData, files);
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
          role: parsed.role || 'tele_caller',
          calculation: parsed.calculation || 'no',
          created_by: parsed.created_by
        }
      } catch (e) {
        console.error('❌ Error parsing user data from storage:', e)
      }
    }

    // Fallback values when no user data is found
    const fallbackUser = {
      user_id: 'unknown_user',
      name: 'Unknown User',
      role: 'tele_caller',
      calculation: 'no',
      created_by: null
    }
    return fallbackUser
  }, []);

  const getAssignedUserInfo = useCallback((role, selectedUserId = null, users = []) => {
    // Debug logging to understand the input

    // Handle different input types for role parameter
    let roleValue = role;

    if (Array.isArray(role)) {
      // If it's an array, take the first element
      roleValue = role[0];

      // If the extracted element is an object with a role property, extract the role string
      if (roleValue && typeof roleValue === 'object' && roleValue.role) {
        roleValue = roleValue.role;
      }
    } else if (role && typeof role === 'object' && role.role) {
      // If it's a user object, extract the role string
      roleValue = role.role;
    }
   
    // If a specific user ID is provided, find that user's info
    if (selectedUserId && users.length > 0) {
      const selectedUser = users.find(user =>
        (user._id || user.user_id || user.id) === selectedUserId
      );

      if (selectedUser) {
        return {
          user_id: selectedUserId,
          name: selectedUser.name || `User ${selectedUserId}`,
          role: roleValue || selectedUser.role
        };
      }
    }
   
    // If no specific user found or no selectedUserId, use current user info for same role or create role-based user
    if (!roleValue || roleValue === getCurrentUserRole()) {
      return getCurrentUserInfo()
    }
   
    // Default: create a user object for the role
    const currentUserInfo = getCurrentUserInfo();
    const result = {
      user_id: currentUserInfo.user_id || 'unknown_user',
      name: `${roleValue && typeof roleValue === 'string' ? roleValue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown Role'}`,
      role: roleValue
    };

    return result;
  }, [getCurrentUserRole]);

  // Form validation
  const validateLeadForm = useCallback((formData, originalData = null) => {
    const nextErrors = {}

    const roleRaw = getCurrentUserRole()
    const effectiveRole = roleRaw === "analytics_team" || roleRaw === "field_study" ? "feasibility_team" : roleRaw
    const canViewSensitiveContactFields = effectiveRole === "admin" || ["tele_caller", "land_executive", "management"].includes(effectiveRole)

    if (canViewSensitiveContactFields) {
      if (!formData.contactNumber?.trim()) {
        nextErrors.contactNumber = "Contact number is required"
      } else if (!/^[+]?[0-9]{10,15}$/.test(formData.contactNumber.replace(/\s/g, ""))) {
        nextErrors.contactNumber = "Invalid contact number format"
      }

      if (!formData.mediatorName?.trim()) nextErrors.mediatorName = "Mediator/Owner name is required"
    }
    if (!formData.location) nextErrors.location = "Location is required"
    if (!formData.landName?.trim()) nextErrors.landName = "Land name is required"
    if (!formData.sourceCategory) nextErrors.sourceCategory = "Source category is required"
    if (!formData.source) nextErrors.source = "Source is required"
    
    // assignedTo is required for new leads
    // if (!formData.assignedTo) nextErrors.assignedTo = "Assigned to role is required"
    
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
      const maxSize = 2 * 1024 * 1024 // Match backend limit of 2MB
      const allowed = ["image/jpeg", "image/jpg", "image/png"]
      if (file.size > maxSize) return "File size must be less than 2MB"
      if (!allowed.includes(file.type)) return "Invalid file type. Only JPG/PNG images are allowed"
      return ""
    }

    if (formData.checkFMBSketch) {
      const hasNewFile = Boolean(formData.fileFMBSketch);
      const hasExistingFile = Boolean(formData.checkListPage?.[0]?.fmbSketchPath || originalData?.checkListPage?.[0]?.fmbSketchPath);
      
      if (!hasNewFile && !hasExistingFile) {
        nextErrors.fileFMBSketch = "FMB Sketch file is required when checkbox is checked";
      } else if (hasNewFile) {
        const msg = validateFile("fileFMBSketch", formData.fileFMBSketch);
        if (msg) nextErrors.fileFMBSketch = msg;
      }
    }

    if (formData.checkPattaChitta) {
      const hasNewFile = Boolean(formData.filePattaChitta);
      const hasExistingFile = Boolean(formData.checkListPage?.[0]?.pattaChittaPath || originalData?.checkListPage?.[0]?.pattaChittaPath);
      
      if (!hasNewFile && !hasExistingFile) {
        nextErrors.filePattaChitta = "Patta/Chitta file is required when checkbox is checked";
      } else if (hasNewFile) {
        const msg = validateFile("filePattaChitta", formData.filePattaChitta);
        if (msg) nextErrors.filePattaChitta = msg;
      }
    }

    // Validate call date and time when call notes are entered
    // const callNotesValue = formData.callNotes || (formData.calls?.[0]?.note) || "";
    // if (callNotesValue.trim()) {
    //   const callDateValue = formData.callDate || (formData.calls?.[0]?.callDate) || "";
    //   const callTimeValue = formData.callTime || (formData.calls?.[0]?.callTime) || "";
      
    //   if (!callDateValue) {
    //     nextErrors.callDate = "Call date is required when call notes are entered";
    //   } else {
    //     // Validate that call date is not in the future
    //     const selectedDate = new Date(callDateValue);
    //     const today = new Date();
    //     today.setHours(23, 59, 59, 999); // End of today
    //     if (selectedDate > today) {
    //       nextErrors.callDate = "Call date cannot be in the future";
    //     }
    //   }
      
    //   if (!callTimeValue) {
    //     nextErrors.callTime = "Call time is required when call notes are entered";
    //   } else if (callDateValue) {
    //     // Validate that call date + time is not in the future
    //     const selectedDate = new Date(callDateValue);
    //     const [hours, minutes] = callTimeValue.split(':').map(Number);
    //     const callDateTime = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), hours || 0, minutes || 0);
    //     const now = new Date();
        
    //     // Check if selected date is today
    //     const isToday = selectedDate.toDateString() === now.toDateString();
        
    //     if (callDateTime > now) {
    //       if (isToday) {
    //         nextErrors.callTime = "Call time cannot be in the future for today";
    //       } else {
    //         nextErrors.callTime = "Call time cannot be in the future";
    //       }
    //     }
    //   }
    // }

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
  const transformLeadPayload = useCallback((formData, originalData = null, users = []) => {
    const yesNo = (v) => (v ? "Yes" : "No")
    const currentRoleValue = getCurrentUserRole()

    // Use competitorAnalysis array from CompetitorAnalysisCard component
    const competitorAnalysis = Array.isArray(formData.competitorAnalysis) 
      ? formData.competitorAnalysis.map(comp => ({
          developerName: comp.developerName || "",
          projectName: comp.projectName || "",
          productType: comp.productType || "",
          location: comp.location || "",
          plotUnitSize: comp.plotUnitSize || "",
          landExtent: comp.landExtent || "",
          priceRange: comp.priceRange || "",
          approxPrice: comp.approxPrice || "",
          approxPriceCent: comp.approxPriceCent || "",
          totalPlotsUnits: comp.totalPlotsUnits || "",
          keyAmenities: Array.isArray(comp.keyAmenities) ? comp.keyAmenities : 
            (String(comp.keyAmenities || "").split(",").map((s) => s.trim()).filter(Boolean)),
          uspPositioning: comp.uspPositioning || "",
        }))
      : [];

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
        airportExpansion: yesNo(formData.checkAirportExpansion),
        roadExpansion: yesNo(formData.checkRoadExpansion),
        school: yesNo(formData.checkSchool),
        malls: yesNo(formData.checkMalls),
        itParks: yesNo(formData.checkITParks),
        hospitals: yesNo(formData.checkHospitals),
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
        fmbSketch: yesNo(formData.checkFMBSketch),
        pattaChitta: yesNo(formData.checkPattaChitta),
        // Preserve existing file paths when editing and no new file is uploaded
        fmbSketchPath: (originalData?.checkListPage?.[0]?.fmbSketchPath && formData.checkFMBSketch && !formData.fileFMBSketch) ? originalData.checkListPage[0].fmbSketchPath : undefined,
        pattaChittaPath: (originalData?.checkListPage?.[0]?.pattaChittaPath && formData.checkPattaChitta && !formData.filePattaChitta) ? originalData.checkListPage[0].pattaChittaPath : undefined,
      },
    ]

    // For new leads, send all fields
    if (!originalData) {
      const assignedUserInfo = getAssignedUserInfo(formData.assignedTo || 'tele_caller', formData.assignToUser, users);
      
      // For new leads, currentRole should always be 'tele_caller'
      // but update to match assignedTo role when assignment changes
      // const currentRoleForLead = formData.assignedTo || 'tele_caller';
      // const currentRoleUserInfo = getAssignedUserInfo(currentRoleForLead, null, users);
        const currentRoleUserInfo = getCurrentUserInfo()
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
          user_id: currentRoleUserInfo.user_id,
          name: currentRoleUserInfo.name,
          role: currentRoleUserInfo.role
        }],
        assignedTo: [{
          user_id: assignedUserInfo.user_id,
          name: assignedUserInfo.name,
          role: assignedUserInfo.role
        }],
        // Also send as assignTo for backend compatibility
        assignTo: [{
          user_id: assignedUserInfo.user_id,
          name: assignedUserInfo.name,
          role: assignedUserInfo.role
        }],
        competitorAnalysis,
        checkListPage,
      }

      // Add optional fields
      const optionalFields = [
        'mediatorId', 'zone', 'unit', 'propertyType', 'fsi', 'asp', 'revenue',
        'transactionType', 'rate', 'builderShare', 'refundable', 'nonRefundable',
        'landmark', 'frontage', 'roadWidth', 'sspde', 'remark', 'lead_stage',
        'inquiredBy', 'L1_Qualification', 'directorSVStatus', 'callDate', 'callTime', 'note',
        'lision_stage', 'lision_message'
      ]

      if (optionalFields && Array.isArray(optionalFields)) {
        optionalFields.forEach(field => {
          if (field === 'lead_stage') payload.lead_stage = formData[field]
            else if (field === 'leadStatus') payload.lead_status = formData[field]
            else if (field === 'note') payload.note = formData.callNotes // Map callNotes to note
            else if (formData[field]) payload[field] = formData[field]
        })
      }

      // Add current user ID for call creation
      payload.userId = getCurrentUserInfo().user_id

      // ✅ Always send lead_stage (from form leadStatus)
      payload.lead_stage = formData.lead_stage || null

      // ✅ Always send lead_status separately (from form lead_stage)
      payload.lead_status = formData.leadStatus || null
      const hasExistingCalls = formData.calls && formData.calls.length > 0;
      const hasNewCallNotes = formData.callNotes && formData.callNotes.trim();
      const latestCall = hasExistingCalls ? formData.calls[0] : null;
      const isUpdatingExistingCall = hasExistingCalls && latestCall && latestCall.note !== formData.callNotes;
      
      if (hasNewCallNotes && (!hasExistingCalls || isUpdatingExistingCall)) {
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


      // OSR data - use calculated areaInCents instead of form value
      const osrPercentage = parseFloat(formData.osrPercentage) || 0;


      payload.osr = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.osrManualRoadArea) || 0,
        percentage: osrPercentage
      }

      // TNEB data - use calculated areaInCents instead of form value
      const tnebPercentage = parseFloat(formData.tnebPercentage) || 0;


      payload.tneb = {
        siteArea: areaInCents,
        manualRoadArea: parseFloat(formData.tnebManualRoadArea) || 0,
        percentage: tnebPercentage
      }

      // Local Body data - use calculated areaInCents instead of form value
      const localBodyPercentage = parseFloat(formData.localBodyPercentage) || 0;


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
      } else {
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
    const assignedUserInfo = getAssignedUserInfo(formData.assignedTo || currentRoleValue, formData.assignToUser, users);
   
    // Ensure we're comparing role strings properly - handle all data formats
    const getRoleFromData = (data) => {
      if (!data) return null;
      if (Array.isArray(data) && data.length > 0) return data[0]?.role || null;
      if (typeof data === 'object' && data !== null) return data.role || null;
      if (typeof data === 'string') return data;
      return null;
    };
    
    const originalCurrentRole = getRoleFromData(originalData?.currentRole);
    const originalAssignedRole = getRoleFromData(originalData?.assignedTo);
    const newAssignedRole = assignedUserInfo?.role;

    if (!originalCurrentRole || originalCurrentRole !== currentUserInfo.role) {
      payload.currentRole = [currentUserInfo];
    }
    
    // Always send assignment if there's no original assignment or if role changed
    // This ensures leads created without assignment will get properly assigned on edit
    if (!originalAssignedRole || originalAssignedRole !== newAssignedRole || formData.assignToUser) {
      payload.assignedTo = [assignedUserInfo];
      // Also send as assignTo for backend compatibility (backend looks for this field)
      payload.assignTo = [assignedUserInfo];
    }


    // Check other fields
    const fieldsToCheck = [
      'mediatorId', 'zone', 'extent', 'unit', 'propertyType', 'fsi', 'asp', 'revenue',
      'transactionType', 'rate', 'builderShare', 'refundable', 'nonRefundable',
      'landmark', 'frontage', 'roadWidth', 'sspde', 'remark', 'lead_stage',
      'inquiredBy', 'L1_Qualification', 'directorSVStatus', 'callDate', 'callTime',
      'lision_stage', 'lision_message'
    ]

    if (fieldsToCheck && Array.isArray(fieldsToCheck)) {
      fieldsToCheck.forEach(field => {
        addIfChanged(field, formData[field], originalData?.[field])
      })
    }

    // Handle lead_status from form lead_stage and lead_stage from form leadStatus
    addIfChanged("lead_stage", (formData.lead_stage), (originalData?.lead_stage))

    addIfChanged(
      "lead_status",
      formData.leadStatus,
      originalData?.leadStatus
    )

    // Calls/Notes: ONLY send note when user actually entered call notes.
    // Sending an empty note triggers backend default ("Lead updated") and creates noisy call entries.
    const latestOriginalCall = originalData?.calls?.[0]
    const originalCallNote = latestOriginalCall?.note || originalData?.callNotes || ""
    const trimmedCallNotes = (formData.callNotes || "").trim()

    if (trimmedCallNotes && trimmedCallNotes !== String(originalCallNote || "").trim()) {
      payload.note = trimmedCallNotes
      const currentUser = getCurrentUserInfo()
      payload.userId = currentUser.user_id
      payload.role = currentUser.role
      payload.name = currentUser.name || formData.mediatorName || "Unknown User"
      payload.callDate = formData.callDate
      payload.callTime = formData.callTime
    }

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

    // Check calls - compare content instead of reference
    if (formData.calls && Array.isArray(formData.calls)) {
      const originalCalls = originalData?.calls || []
      const currentCalls = formData.calls
      
      // Only update if calls actually changed content-wise
      let callsChanged = false;
      if (currentCalls.length !== originalCalls.length) {
        callsChanged = true;
      } else {
        for (let i = 0; i < currentCalls.length; i++) {
          const currentCall = currentCalls[i];
          const originalCall = originalCalls[i];
          
          if (!originalCall || 
              currentCall._id !== originalCall._id ||
              currentCall.note !== originalCall.note ||
              currentCall.created_at !== originalCall.created_at) {
            callsChanged = true;
            break;
          }
        }
      }
      
      if (callsChanged) {
        payload.calls = currentCalls;
      }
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
  const submitLeadForm = useCallback(async (formData, originalData = null, files = {}, users = []) => {
    const validationErrors = validateLeadForm(formData, originalData)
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
     
    try {
      const leadPayload = transformLeadPayload(formData, originalData, users)
     
      // Use the files parameter passed from Leads component
      const filesToUpload = files || {};

      let result;
      if (originalData) {
        // Update existing lead
        result = await updateLead(originalData._id || originalData.id, leadPayload, filesToUpload)
      } else {

        result = await createLead(leadPayload, filesToUpload)
      }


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
        isAdmin,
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
