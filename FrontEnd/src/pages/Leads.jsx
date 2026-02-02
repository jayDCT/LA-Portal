//view mode popups (not a popup).... 
import { useState, useEffect, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useMediators } from "../context/MediatorsContext.jsx"
import { useUsers } from "../context/UsersContext.jsx"
import { useMaster } from "../context/Mastercontext.jsx"
import { useLeads } from "../context/LeadsContext.jsx"
import { useYield } from "../context/YieldContext.jsx"
import { ChevronLeft, Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import LeadStepper from "@/components/ui/LeadStepper"
import toast from "react-hot-toast"

const yesNo = (v) => (v ? "Yes" : "No")

export default function Leads({ data = null, onSubmit, onClose, viewMode = false, currentStep, onStepChange, editableFields = null, stepperOnly = false, hideStepper = false, calls = [] }) {
  const { mediators, loading: mediatorsLoading, fetched: mediatorsFetched, fetchMediators } = useMediators()
  const { users, loading: usersLoading, fetchUsers } = useUsers()
  const { masters, loading: stagesLoading, fetchStages } = useMaster()
  const { formError, formLoading, clearFormError, getCurrentUserRole, setFormError, transformLeadPayload, submitLeadForm } = useLeads()
  const { yieldResult, calculateYieldPercentage, updateYieldData, updateNestedYieldData } = useYield()

  // Helper function to check if a field is editable
  const isFieldEditable = (fieldName) => {
    if (viewMode) return false;
    if (editableFields === null) return true; // All fields editable by default
    return editableFields.includes(fieldName);
  };

  // Form persistence key
  // const FORM_STORAGE_KEY = 'leads_form_draft';

  // Track if form has unsaved changes
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Static roles for assignment (matching LeadStepper)
  const STATIC_ROLES = [
    "tele_caller",
    "land_executive",
    "analytics_team",
    "feasibility_team",
    "field_study_product_team",
    "management_md_1st_level",
    "l1_md",
    "cmo_cro",
    "legal",
    "liaison",
    "finance",
    "admin"
  ]

  // Define role hierarchy - matching Lead Stepper workflow order
  const roleHierarchy = {
    'tele_caller': 1,
    'land_executive': 2,
    'analytics_team': 3,
    'feasibility_team': 4,
    'field_study_product_team': 5,
    'management_md_1st_level': 6,
    'l1_md': 7,
    'cmo_cro': 8,
    'legal': 9,
    'liaison': 10,
    'finance': 11,
    'admin': 12
  }

  // Get static roles filtered by hierarchy - only show next 1 role in workflow, except for admin
  const getFilteredStaticRoles = () => {
    const currentUserRole = getCurrentUserRole()
    const currentUserLevel = roleHierarchy[currentUserRole] || 1

    // Admin can see all roles except themselves
    if (currentUserRole?.toLowerCase() === 'admin') {
      const adminRoles = STATIC_ROLES
        .filter(role => role !== 'admin') // Exclude admin from assigning to admin
        .sort((a, b) => (roleHierarchy[a] || 12) - (roleHierarchy[b] || 12)) // Sort by workflow order
      return adminRoles
    }

    // For other users, show only the next 1 role in the workflow (higher numbers = next steps)
    const filteredRoles = STATIC_ROLES
      .filter(role => (roleHierarchy[role] || 12) > currentUserLevel) // Only next steps in workflow (higher numbers)
      .sort((a, b) => (roleHierarchy[a] || 12) - (roleHierarchy[b] || 12)) // Sort by workflow order
      .slice(0, 1) // Take only the first 1 (next in hierarchy)

    return filteredRoles
  }

  // Check if a role can be selected (not same as current user's role)
  const canSelectRole = (role) => {
    const currentUserRole = getCurrentUserRole()
    const canSelect = role?.toLowerCase() !== currentUserRole?.toLowerCase()
    return canSelect
  }

  const [formData, setFormData] = useState({
    // Basic Lead Information
    leadType: "mediator",
    contactNumber: "",
    mediatorName: "",
    mediatorId: "",
    location: "",
    zone: "",
    area: "",
    areaValue: "",
    areaUnit: "hectare",
    landName: "",
    sourceCategory: "",
    source: "",
    extent: "",
    unit: "",
    propertyType: "",
    fsi: "",
    asp: "",
    revenue: "",
    transactionType: " ",
    rate: "",
    builderShare: "",
    refundable: "",
    nonRefundable: "",
    landmark: "",
    frontage: "",
    roadWidth: "",
    sspde: "No",
    leadStatus: "warm",
    remark: "",
    lead_stage: "Enquired",

    // Yield Calculation (UI-only for now; backend schema doesn't store these fields yet)
    yield: "",

    // Competitor Analysis (mapped to competitorAnalysis[] on submit)
    competitorDeveloperName: "",
    competitorProjectName: "",
    competitorProductType: "",
    competitorLocation: "",
    competitorPlotSize: "",
    competitorLandExtent: "",
    competitorPriceRange: "",
    competitorApproxPrice: "",
    competitorApproxPriceCent: "",
    competitorTotalUnits: "",
    competitorKeyAmenities: "",
    competitorUSP: "",

    // Site Visit Checklist (mapped to checkListPage[] on submit)
    checkLandLocation: "",
    checkLandExtent: "",
    checkLandZone: "",
    checkLandClassification: "",
    checkGooglePin: "",
    checkApproachRoadWidth: "",
    checkSoilType: "",
    checkSellingPrice: "",
    checkGuidelineValue: "",
    checkLocationSellingPrice: "",
    checkMarketingPrice: "",
    checkRoadWidth: "",
    checkTotalSaleableArea: "",
    checkOwnerName: "",
    checkConsultantName: "",
    checkNotes: "",
    checkProjects: "",
    checkGoogleLocation: "",

    // Checkboxes
    checkEBLine: false,
    checkQuarryCrusher: false,
    checkGovtLandAcquisition: false,
    checkRailwayTrackNOC: false,
    checkBankIssues: false,
    checkDumpyardQuarry: false,
    checkWaterbodyNearby: false,
    checkNearbyHTLine: false,
    checkTempleLand: false,
    checkFutureGovtProjects: false,
    checkFarmLand: false,
    checkLandCleaning: false,
    checkSubDivision: false,
    checkSoilTest: false,
    checkWaterList: false,

    // Special Fields (Checkbox + Upload)
    checkFMBSketch: false,
    fileFMBSketch: null,
    checkPattaChitta: false,
    filePattaChitta: null,

    currentRole: "",
    assignedTo: "",
    assignToUser: "", // New field for specific user assignment
    inquiredBy: "", // New field for inquiry status (only enabled when leadStatus is "Pending"/Enquired)
    L1_Qualification: "", // L1 Qualification status
    directorSVStatus: "", // Director SV status
    callDate: "", // Call date for calls and notes
    callTime: "", // Call time for calls and notes
    callNotes: "", // Call notes for calls

    // Site area fields for yield calculation
    roadSiteArea: "",
    osrSiteArea: "",
    tnebSiteArea: "",
    localBodySiteArea: "",
    manualRoadArea: "",
    osrManualRoadArea: "",
    tnebManualRoadArea: "",
    localBodyManualRoadArea: "",
    osrPercentage: "10",
    tnebPercentage: "0.5",
    localBodyPercentage: "0.5",

    // Channel, gas line, HT tower line fields
    channelWidth: "",
    channelLength: "",
    channelInBetween: "",
    channelNearBoundary: "",
    gasLineWidth: "",
    gasLineLength: "",
    gasLineInBetween: "",
    gasLineNearBoundary: "",
    htTowerLineWidth: "",
    htTowerLineLength: "",
    htTowerLineInBetween: "",
    htTowerLineNearBoundary: "",

    // River, lake, railway, burial, highway fields
    riverLength: "",
    riverNearBoundary: "",
    lakeLength: "",
    lakeNearBoundary: "",
    railwayBoundaryLength: "",
    railwayBoundaryNearBoundary: "",
    burialGroundLength: "",
    burialGroundNearBoundary: "",
    highwayLength: "",
    highwayNearBoundary: "",
  })

  // Calculate OSR eligibility based on area input
  const isOSREligible = useCallback((areaValue, areaUnit) => {
    if (!areaValue || !areaUnit) return false;

    const value = parseFloat(areaValue);
    if (isNaN(value) || value <= 0) return false;

    // Convert area to cents
    let areaInCents;
    switch (areaUnit) {
      case "cents":
        areaInCents = value;
        break;
      case "acres":
        areaInCents = value * 100;
        break;
      case "hectare":
        areaInCents = value * 247.105;
        break;
      default:
        return false;
    }

    // OSR eligible if area > 247.11 cents (matching backend)
    return areaInCents > 247.11;
  }, []);

  // Calculate yield with current form data
  const handleCalculateYield = useCallback(() => {
    console.log('🔥 Calculate Yield Button Clicked!');
    console.log('📝 Current formData:', {
      areaValue: formData.areaValue,
      areaUnit: formData.areaUnit,
      channelWidth: formData.channelWidth,
      channelLength: formData.channelLength,
      channelNearBoundary: formData.channelNearBoundary,
      htTowerLineWidth: formData.htTowerLineWidth,
      htTowerLineLength: formData.htTowerLineLength,
      manualRoadArea: formData.manualRoadArea,
      osrManualRoadArea: formData.osrManualRoadArea,
      osrPercentage: formData.osrPercentage
    });

    // Prepare yield data from current form data
    const yieldData = {
      area: {
        value: parseFloat(formData.areaValue) || 0,
        unit: formData.areaUnit || 'cents'
      },
      channel: {
        width: parseFloat(formData.channelWidth) || 0,
        manualLength: parseFloat(formData.channelLength) || 0,
        inBetweenSite: parseFloat(formData.channelInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.channelNearBoundary) || 0
      },
      gasLine: {
        width: parseFloat(formData.gasLineWidth) || 0,
        length: parseFloat(formData.gasLineLength) || 0,
        inBetweenSite: parseFloat(formData.gasLineInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.gasLineNearBoundary) || 0
      },
      htTowerLine: {
        width: parseFloat(formData.htTowerLineWidth) || 0,
        manualLength: parseFloat(formData.htTowerLineLength) || 0,
        inBetweenSite: parseFloat(formData.htTowerLineInBetween) || 0,
        nearBySiteBoundary: parseFloat(formData.htTowerLineNearBoundary) || 0
      },
      river: {
        length: parseFloat(formData.riverLength) || 0,
        nearBySiteBoundary: parseFloat(formData.riverNearBoundary) || 0
      },
      lake: {
        length: parseFloat(formData.lakeLength) || 0,
        nearBySiteBoundary: parseFloat(formData.lakeNearBoundary) || 0
      },
      railwayBoundary: {
        length: parseFloat(formData.railwayBoundaryLength) || 0,
        nearBySiteBoundary: parseFloat(formData.railwayBoundaryNearBoundary) || 0
      },
      burialGround: {
        length: parseFloat(formData.burialGroundLength) || 0,
        nearBySiteBoundary: parseFloat(formData.burialGroundNearBoundary) || 0
      },
      highway: {
        length: parseFloat(formData.highwayLength) || 0,
        nearBySiteBoundary: parseFloat(formData.highwayNearBoundary) || 0
      },
      roadArea: {
        siteArea: parseFloat(formData.roadSiteArea) || 0,
        manualRoadArea: parseFloat(formData.manualRoadArea) || 0
      },
      osr: isOSREligible(formData.areaValue, formData.areaUnit) ? {
        siteArea: parseFloat(formData.osrSiteArea) || 0,
        manualRoadArea: parseFloat(formData.osrManualRoadArea) || 0,
        percentage: parseFloat(formData.osrPercentage) || 0
      } : null,
      tneb: {
        siteArea: parseFloat(formData.tnebSiteArea) || 0,
        manualRoadArea: parseFloat(formData.tnebManualRoadArea) || 0,
        percentage: parseFloat(formData.tnebPercentage) || 0
      },
      localBody: {
        siteArea: parseFloat(formData.localBodySiteArea) || 0,
        manualRoadArea: parseFloat(formData.localBodyManualRoadArea) || 0,
        percentage: parseFloat(formData.localBodyPercentage) || 0
      }
    };

    console.log('📊 Yield Data:', yieldData);

    // Update context data (for persistence)
    Object.entries(yieldData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (typeof value === 'object' && !Array.isArray(value)) {
          Object.entries(value).forEach(([subKey, subValue]) => {
            updateNestedYieldData(key, subKey, subValue);
          });
        } else {
          updateYieldData(key, value);
        }
      }
    });

    // Calculate yield directly with current data (no async issues)
    const result = calculateYieldPercentage(yieldData);

  }, [
    formData,
    isOSREligible,
    updateYieldData,
    updateNestedYieldData,
    calculateYieldPercentage,
    yieldResult
  ]);

  // Store original data for change tracking
  const [originalData, setOriginalData] = useState(null)

  const [loading, setLoading] = useState({ submit: false })
  const [errors, setErrors] = useState({})

  // Form persistence functions
  // const saveFormDraft = useCallback((formData) => {
  //   if (!viewMode && !data) { // Only save drafts for new forms
  //     try {
  //       localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify({
  //         ...formData,
  //         timestamp: Date.now()
  //       }));
  //     } catch (error) {
  //       console.warn('Could not save form draft:', error);
  //     }
  //   }
  // }, [viewMode, data]);

  // const loadFormDraft = useCallback(() => {
  //   if (!viewMode && !data) { // Only load drafts for new forms
  //     try {
  //       const saved = localStorage.getItem(FORM_STORAGE_KEY);
  //       if (saved) {
  //         const parsed = JSON.parse(saved);
  //         // Check if draft is less than 24 hours old
  //         if (Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
  //           delete parsed.timestamp;
  //           return parsed;
  //         } else {
  //           // Remove old draft
  //           localStorage.removeItem(FORM_STORAGE_KEY);
  //         }
  //       }
  //     } catch (error) {
  //       console.warn('Could not load form draft:', error);
  //       localStorage.removeItem(FORM_STORAGE_KEY);
  //     }
  //   }
  //   return null;
  // }, [viewMode, data]);

  // const clearFormDraft = useCallback(() => {
  //   try {
  //     localStorage.removeItem(FORM_STORAGE_KEY);
  //     setHasUnsavedChanges(false);
  //   } catch (error) {
  //     console.warn('Could not clear form draft:', error);
  //   }
  // }, []);

  // Warn user about unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges && !isSubmitting) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, isSubmitting]);

  const validateForm = (dataToValidate) => {
    const nextErrors = {}

    if (!dataToValidate.contactNumber?.trim()) {
      nextErrors.contactNumber = "Contact number is required"
    } else if (!/^[+]?[0-9]{10,15}$/.test(dataToValidate.contactNumber.replace(/\s/g, ""))) {
      nextErrors.contactNumber = "Invalid contact number format"
    }

    if (!dataToValidate.mediatorName?.trim()) nextErrors.mediatorName = "Mediator/Owner name is required"
    if (!dataToValidate.location) nextErrors.location = "Location is required"
    if (!dataToValidate.landName?.trim()) nextErrors.landName = "Land name is required"
    if (!dataToValidate.sourceCategory) nextErrors.sourceCategory = "Source category is required"
    if (!dataToValidate.source) nextErrors.source = "Source is required"

      // Assign To (User) is required when Assigned To (Role) is selected
      // if (dataToValidate.assignedTo && !dataToValidate.assignToUser?.trim()) {
      //   nextErrors.assignToUser = "Please select a user when a role is assigned"
      // }

      // Numeric fields (soft validation)
      ;["extent", "fsi", "asp", "revenue", "rate", "builderShare"].forEach((k) => {
        const v = dataToValidate[k]
        if (v && isNaN(parseFloat(v))) nextErrors[k] = `${k} must be a number`
      })

    // Files: backend allows only JPG/PNG/JPEG and 2MB
    const validateFile = (fileKey, file) => {
      if (!file) return ""
      const maxSize = 2 * 1024 * 1024
      const allowed = ["image/jpeg", "image/jpg", "image/png"]
      if (file.size > maxSize) return "File size must be less than 2MB"
      if (!allowed.includes(file.type)) return "Invalid file type. Only JPG/PNG images are allowed"
      return ""
    }

    if (dataToValidate.checkFMBSketch) {
      if (!dataToValidate.fileFMBSketch) nextErrors.fileFMBSketch = "FMB Sketch file is required when checkbox is checked"
      else {
        const msg = validateFile("fileFMBSketch", dataToValidate.fileFMBSketch)
        if (msg) nextErrors.fileFMBSketch = msg
      }
    }

    if (dataToValidate.checkPattaChitta) {
      if (!dataToValidate.filePattaChitta) nextErrors.filePattaChitta = "Patta/Chitta file is required when checkbox is checked"
      else {
        const msg = validateFile("filePattaChitta", dataToValidate.filePattaChitta)
        if (msg) nextErrors.filePattaChitta = msg
      }
    }

    return nextErrors
  }

  const fetchLocations = useCallback(async () => {
    // Locations are now handled by the masters context
    // This function is kept for compatibility but doesn't need to do anything
    console.log('Locations are handled by masters context');
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch all masters data (locations, types, stages)
        await fetchStages()
        console.log('Stages fetched:', masters.stages)

        // Only fetch mediators if they haven't been fetched yet
        if (!mediatorsFetched && !mediatorsLoading && !mediators.length) {
          try {
            await fetchMediators()
          } catch (err) {
            console.error('Failed to load mediators:', err)
            toast.error('Failed to load mediators. Some features may be limited.')
          }
        }

        // Fetch users
        if (!usersLoading && !users.length) {
          const usersToast = toast.loading('Loading users...')
          try {
            await fetchUsers()
            toast.success('Users loaded successfully', { id: usersToast })
          } catch (err) {
            console.error('Failed to load users:', err)
            toast.error('Failed to load users. Some features may be limited.', { id: usersToast })
          }
        }
      } catch (error) {
        console.error('Initial data loading error:', error)
      }
    };

    loadData()
  }, []) // Remove all dependencies to prevent infinite loops

  useEffect(() => {
    if (!data) {
      const userRole = getCurrentUserRole()


      setFormData({
        leadType: "mediator",
        contactNumber: "",
        mediatorName: "",
        mediatorId: "",
        location: "",
        zone: "",
        area: "",
        areaValue: "", // Added for area calculation
        areaUnit: "hectare", // Added for area calculation
        landName: "",
        sourceCategory: "",
        source: "",
        extent: "",
        unit: "",
        propertyType: "",
        fsi: "",
        asp: "",
        revenue: "",
        transactionType: " ",
        rate: "",
        builderShare: "",
        refundable: "",
        nonRefundable: "",
        landmark: "",
        frontage: "",
        roadWidth: "",
        sspde: "No",
        leadStatus: "warm",
        remark: "",
        lead_stage: "Enquired",

        // Yield Calculation
        yield: "",

        competitorDeveloperName: "",
        competitorProjectName: "",
        competitorProductType: "",
        competitorLocation: "",
        competitorPlotSize: "",
        competitorLandExtent: "",
        competitorPriceRange: "",
        competitorApproxPrice: "",
        competitorApproxPriceCent: "",
        competitorTotalUnits: "",
        competitorKeyAmenities: "",
        competitorUSP: "",

        // Site Visit Checklist
        checkLandLocation: "",
        checkLandExtent: "",
        checkLandZone: "",
        checkLandClassification: "",
        checkGooglePin: "",
        checkApproachRoadWidth: "",
        checkSoilType: "",
        checkSellingPrice: "",
        checkGuidelineValue: "",
        checkLocationSellingPrice: "",
        checkMarketingPrice: "",
        checkRoadWidth: "",
        checkTotalSaleableArea: "",
        checkOwnerName: "",
        checkConsultantName: "",
        checkNotes: "",
        checkProjects: "",
        checkGoogleLocation: "",

        // Checkboxes
        checkEBLine: false,
        checkQuarryCrusher: false,
        checkGovtLandAcquisition: false,
        checkRailwayTrackNOC: false,
        checkBankIssues: false,
        checkDumpyardQuarry: false,
        checkWaterbodyNearby: false,
        checkNearbyHTLine: false,
        checkTempleLand: false,
        checkFutureGovtProjects: false,
        checkFarmLand: false,
        checkLandCleaning: false,
        checkSubDivision: false,
        checkSoilTest: false,
        checkWaterList: false,

        checkFMBSketch: false,
        fileFMBSketch: null,
        checkPattaChitta: false,
        filePattaChitta: null,

        currentRole: userRole,
        assignedTo: "",
        assignToUser: "",
        inquiredBy: "",
        L1_Qualification: "",
        directorSVStatus: "",
        callDate: "",
        callTime: "",
        callNotes: "",

        // Site area fields for yield calculation
        roadSiteArea: "",
        osrSiteArea: "",
        tnebSiteArea: "",
        localBodySiteArea: "",
        manualRoadArea: "",
        osrManualRoadArea: "",
        tnebManualRoadArea: "",
        localBodyManualRoadArea: "",
        osrPercentage: "10",
        tnebPercentage: "0.5",
        localBodyPercentage: "0.5",

        // Channel, gas line, HT tower line fields
        channelWidth: "",
        channelLength: "",
        channelInBetween: "",
        channelNearBoundary: "",
        gasLineWidth: "",
        gasLineLength: "",
        gasLineInBetween: "",
        gasLineNearBoundary: "",
        htTowerLineWidth: "",
        htTowerLineLength: "",
        htTowerLineInBetween: "",
        htTowerLineNearBoundary: "",

        // River, lake, railway, burial, highway fields
        riverLength: "",
        riverNearBoundary: "",
        lakeLength: "",
        lakeNearBoundary: "",
        railwayBoundaryLength: "",
        railwayBoundaryNearBoundary: "",
        burialGroundLength: "",
        burialGroundNearBoundary: "",
        highwayLength: "",
        highwayNearBoundary: "",
      })
      setOriginalData(null)
      setHasUnsavedChanges(false)
    }
  }, [data])

  useEffect(() => {
    if (!data) return

    const firstCompetitor = Array.isArray(data.competitorAnalysis) ? data.competitorAnalysis[0] : null
    const firstChecklist = Array.isArray(data.checkListPage) ? data.checkListPage[0] : null

    const hydratedData = {
      ...data,
      Area: data.area || "",
      leadType: data.leadType || data.lead_type || "mediator", // Ensure leadType is properly mapped
      leadStatus: data.lead_status || "",
      lead_stage: data.lead_stage || "Enquired",
      mediatorId: data.mediatorId || "",
      inquiredBy: data.inquiredBy || "",
      L1_Qualification: data.L1_Qualification || "",
      directorSVStatus: data.directorSVStatus || "",
      callDate: data.callDate || "",
      callTime: data.callTime || "",
      callNotes: data.callNotes || "",

      // Area calculation fields - prioritize yieldCalculation data
      areaValue: (data.yieldCalculation?.area?.value ?? data.areaValue)?.toString() ?? "",
      areaUnit: data.yieldCalculation?.area?.unit ?? data.areaUnit ?? "hectare",

      // Missing basic fields from API
      propertyType: data.propertyType || "",
      fsi: data.fsi || "",
      asp: data.asp || "",
      revenue: data.revenue || "",
      transactionType: data.transactionType || "",
      rate: data.rate || "",
      builderShare: data.builderShare || "",
      refundable: data.refundable || "",
      nonRefundable: data.nonRefundable || "",
      landmark: data.landmark || "",
      frontage: data.frontage || "",
      roadWidth: data.roadWidth || "",
      sspde: data.sspde || "No",

      // competitor..
      competitorDeveloperName: firstCompetitor?.developerName || "",
      competitorProjectName: firstCompetitor?.projectName || "",
      competitorProductType: firstCompetitor?.productType || "",
      competitorLocation: firstCompetitor?.location || "",
      competitorPlotSize: firstCompetitor?.plotUnitSize || "",
      competitorLandExtent: firstCompetitor?.landExtent || "",
      competitorPriceRange: firstCompetitor?.priceRange || "",
      competitorApproxPrice: firstCompetitor?.approxPrice || "",
      competitorApproxPriceCent: firstCompetitor?.approxPriceCent || "",
      competitorTotalUnits: firstCompetitor?.totalPlotsUnits || "",
      competitorKeyAmenities: Array.isArray(firstCompetitor?.keyAmenities) ? firstCompetitor.keyAmenities.join(", ") : "",
      competitorUSP: firstCompetitor?.uspPositioning || "",

      // checklist
      checkLandLocation: firstChecklist?.landLocation || "",
      checkLandExtent: firstChecklist?.landExtent || "",
      checkLandZone: firstChecklist?.landZone || "",
      checkLandClassification: firstChecklist?.classificationOfLand || "",
      checkGooglePin: firstChecklist?.googlePin || "",
      checkApproachRoadWidth: firstChecklist?.approachRoadWidth || "",
      checkSoilType: firstChecklist?.soilType || "",
      checkSellingPrice: firstChecklist?.sellingPrice || "",
      checkGuidelineValue: firstChecklist?.guidelineValue || "",
      checkLocationSellingPrice: firstChecklist?.locationSellingPrice || "",
      checkMarketingPrice: firstChecklist?.marketingPrice || "",
      checkRoadWidth: firstChecklist?.roadWidth || "",
      checkTotalSaleableArea: firstChecklist?.totalSaleableArea || "",
      checkOwnerName: firstChecklist?.ownerName || "",
      checkConsultantName: firstChecklist?.consultantName || "",
      checkNotes: firstChecklist?.notes || "",
      checkProjects: firstChecklist?.projects || "",
      checkGoogleLocation: firstChecklist?.googleLocation || "",

      // checkbox strings -> booleans
      checkEBLine: (firstChecklist?.ebLine || "").toLowerCase() === "yes",
      checkQuarryCrusher: (firstChecklist?.quarryCrusher || "").toLowerCase() === "yes",
      checkGovtLandAcquisition: (firstChecklist?.govtLandAcquisition || "").toLowerCase() === "yes",
      checkRailwayTrackNOC: (firstChecklist?.railwayTrackNoc || "").toLowerCase() === "yes",
      checkBankIssues: (firstChecklist?.bankIssues || "").toLowerCase() === "yes",
      checkDumpyardQuarry: (firstChecklist?.dumpyardQuarryCheck || "").toLowerCase() === "yes",
      checkWaterbodyNearby: (firstChecklist?.waterbodyNearby || "").toLowerCase() === "yes",
      checkNearbyHTLine: (firstChecklist?.nearbyHtLine || "").toLowerCase() === "yes",
      checkTempleLand: (firstChecklist?.templeLand || "").toLowerCase() === "yes",
      checkFutureGovtProjects: (firstChecklist?.futureGovtProjects || "").toLowerCase() === "yes",
      checkFarmLand: (firstChecklist?.farmLand || "").toLowerCase() === "yes",
      checkLandCleaning: (firstChecklist?.landCleaning || "").toLowerCase() === "yes",
      checkSubDivision: (firstChecklist?.subDivision || "").toLowerCase() === "yes",
      checkSoilTest: (firstChecklist?.soilTest || "").toLowerCase() === "yes",
      checkWaterList: (firstChecklist?.waterList || "").toLowerCase() === "yes",

      // Document upload fields
      checkFMBSketch: !!(firstChecklist?.fmbSketchPath),
      checkPattaChitta: !!(firstChecklist?.pattaChittaPath),

      channelWidth: (data.yieldCalculation?.inputs?.channel?.width ?? 0).toString(),
      channelLength: (data.yieldCalculation?.inputs?.channel?.mannualLength ?? data.yieldCalculation?.inputs?.channel?.length ?? 0).toString(),
      channelInBetween: (data.yieldCalculation?.inputs?.channel?.inBetweenSite ?? data.yieldCalculation?.inputs?.channel?.inBetween ?? 0).toString(),
      channelNearBoundary: (data.yieldCalculation?.inputs?.channel?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.channel?.nearBoundary ?? 0).toString(),

      // Gas line fields
      gasLineWidth: (data.yieldCalculation?.inputs?.gasLine?.width ?? 0).toString(),
      gasLineLength: (data.yieldCalculation?.inputs?.gasLine?.length ?? 0).toString(),
      gasLineInBetween: (data.yieldCalculation?.inputs?.gasLine?.inBetweenSite ?? data.yieldCalculation?.inputs?.gasLine?.inBetween ?? 0).toString(),
      gasLineNearBoundary: (data.yieldCalculation?.inputs?.gasLine?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.gasLine?.nearBoundary ?? 0).toString(),

      // HT tower line fields
      htTowerLineWidth: (data.yieldCalculation?.inputs?.htTowerLine?.width ?? 0).toString(),
      htTowerLineLength: (data.yieldCalculation?.inputs?.htTowerLine?.manualLength ?? data.yieldCalculation?.inputs?.htTowerLine?.length ?? 0).toString(),
      htTowerLineInBetween: (data.yieldCalculation?.inputs?.htTowerLine?.inBetweenSite ?? data.yieldCalculation?.inputs?.htTowerLine?.inBetween ?? 0).toString(),
      htTowerLineNearBoundary: (data.yieldCalculation?.inputs?.htTowerLine?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.htTowerLine?.nearBoundary ?? 0).toString(),

      // River, lake, railway, burial, highway fields
      riverLength: (data.yieldCalculation?.inputs?.river?.length ?? 0).toString(),
      riverNearBoundary: (data.yieldCalculation?.inputs?.river?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.river?.nearBoundary ?? 0).toString(),
      lakeLength: (data.yieldCalculation?.inputs?.lake?.length ?? 0).toString(),
      lakeNearBoundary: (data.yieldCalculation?.inputs?.lake?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.lake?.nearBoundary ?? 0).toString(),
      railwayBoundaryLength: (data.yieldCalculation?.inputs?.railwayBoundary?.length ?? 0).toString(),
      railwayBoundaryNearBoundary: (data.yieldCalculation?.inputs?.railwayBoundary?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.railwayBoundary?.nearBoundary ?? 0).toString(),
      burialGroundLength: (data.yieldCalculation?.inputs?.burialGround?.length ?? 0).toString(),
      burialGroundNearBoundary: (data.yieldCalculation?.inputs?.burialGround?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.burialGround?.nearBoundary ?? 0).toString(),
      highwayLength: (data.yieldCalculation?.inputs?.highway?.length ?? 0).toString(),
      highwayNearBoundary: (data.yieldCalculation?.inputs?.highway?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.highway?.nearBoundary ?? 0).toString(),

      // Site area fields for yield calculation
      roadSiteArea: (data.yieldCalculation?.inputs?.roadArea?.siteArea ?? 0).toString(),
      manualRoadArea: (data.yieldCalculation?.inputs?.roadArea?.manualRoadArea ?? 0).toString(),
      osrSiteArea: (data.yieldCalculation?.inputs?.osr?.siteArea ?? 0).toString(),
      osrManualRoadArea: (data.yieldCalculation?.inputs?.osr?.manualRoadArea ?? 0).toString(),
      osrPercentage: (data.yieldCalculation?.inputs?.osr?.percentage ?? 10).toString(),
      tnebSiteArea: (data.yieldCalculation?.inputs?.tneb?.siteArea ?? 0).toString(),
      tnebManualRoadArea: (data.yieldCalculation?.inputs?.tneb?.manualRoadArea ?? 0).toString(),
      tnebPercentage: (data.yieldCalculation?.inputs?.tneb?.percentage ?? 0.5).toString(),
      localBodySiteArea: (data.yieldCalculation?.inputs?.localBody?.siteArea ?? 0).toString(),
      localBodyManualRoadArea: (data.yieldCalculation?.inputs?.localBody?.manualRoadArea ?? 0).toString(),
      localBodyPercentage: (data.yieldCalculation?.inputs?.localBody?.percentage ?? 0.5).toString(),

      // Yield percentage from yieldCalculation
      yield: data.yieldCalculation?.yieldPercentage ? (data.yieldCalculation.yieldPercentage * 100).toFixed(2) : "",

      // Assignment fields
      assignedTo: (() => {
        if (Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
          // Extract the role from the first assigned user
          return data.assignedTo[0].role || "";
        }
        return "";
      })(),
      assignToUser: (() => {
        if (Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
          // Extract the user_id from the first assigned user
          return data.assignedTo[0].user_id || "";
        }
        return "";
      })(),
      currentRole: (() => {
        console.log('🔍 Data hydration - data.currentRole:', data.currentRole);
        console.log('🔍 Data hydration - data.assignedTo:', data.assignedTo);

        // For view/edit modes, currentRole should be the lead's current workflow stage (assignedTo)
        if (data.assignedTo && Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
          const leadCurrentRole = data.assignedTo[0].role;
          console.log('🔍 Using assignedTo role as currentRole:', leadCurrentRole);
          return leadCurrentRole || "";
        }

        // Fallback to currentRole field if assignedTo is not available
        console.log('🔍 Using data.currentRole as fallback:', data.currentRole);
        return data.currentRole || "";
      })(), // Use lead's current workflow stage for edit/view modes
    }

    setFormData((prev) => ({ ...prev, ...hydratedData }))

    // Store original data for change tracking (deep clone to avoid reference issues)
    setOriginalData(JSON.parse(JSON.stringify(hydratedData)))

    // Populate site areas after data is hydrated
    setTimeout(() => {
      populateSiteAreas();
    }, 0);
  }, [data?._id]) // Use only the data ID as dependency to prevent infinite loops

  // Calculate area in cents from areaValue and areaUnit
  const calculateAreaInCents = useCallback(() => {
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
  }, []);

  // Auto-populate site area fields when area changes
  const populateSiteAreas = useCallback(() => {
    const areaInCents = calculateAreaInCents();

    if (areaInCents > 0) {
      console.log('🔄 Auto-mapping area to site fields:', areaInCents, 'cents');

      // Update all site area fields with the calculated area in cents
      const siteAreaUpdates = {
        roadSiteArea: areaInCents.toString(),
        osrSiteArea: areaInCents.toString(),
        tnebSiteArea: areaInCents.toString(),
        localBodySiteArea: areaInCents.toString()
      };

      setFormData(prev => ({ ...prev, ...siteAreaUpdates }));

      // Also update the yield context with the new site areas
      Object.entries(siteAreaUpdates).forEach(([field, value]) => {
        const contextField = field.replace('SiteArea', 'siteArea');
        const contextSection = field.replace('SiteArea', '').toLowerCase();
        if (contextSection === 'road') {
          updateNestedYieldData('roadArea', 'siteArea', parseFloat(value) || 0);
        } else if (contextSection === 'osr') {
          updateNestedYieldData('osr', 'siteArea', parseFloat(value) || 0);
        } else if (contextSection === 'tneb') {
          updateNestedYieldData('tneb', 'siteArea', parseFloat(value) || 0);
        } else if (contextSection === 'localbody') {
          updateNestedYieldData('localBody', 'siteArea', parseFloat(value) || 0);
        }
      });


      // Return the updates for immediate use
      return siteAreaUpdates;
    }
    return {};
  }, [calculateAreaInCents, updateNestedYieldData]);

  const handleChange = useCallback((key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }))

    // Clear error for this field when user starts typing
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[key]
        return newErrors
      })
    }

    // Auto-populate site areas when area value or unit changes
    if (key === 'areaValue' || key === 'areaUnit') {
      // Use setTimeout to ensure the form state is updated before calculating
      setTimeout(() => {
        populateSiteAreas();
      }, 0);
    }
  }, [errors, populateSiteAreas])

  const handleMultipleChanges = (changes) => {
    const newFormData = { ...formData, ...changes };
    setFormData(newFormData);
    setHasUnsavedChanges(true);

    // Auto-save draft (debounced)
    if (!viewMode && !data) {
      clearTimeout(window.formDraftTimeout);
      window.formDraftTimeout = setTimeout(() => {
        saveFormDraft(newFormData);
      }, 1000);
    }
  };

  const handleCheckboxChange = (key, checked) => {
    const newFormData = { ...formData, [key]: checked };
    setFormData(newFormData);
    setHasUnsavedChanges(true);

    // Auto-save draft (debounced)
    if (!viewMode && !data) {
      clearTimeout(window.formDraftTimeout);
      window.formDraftTimeout = setTimeout(() => {
        saveFormDraft(newFormData);
      }, 1000);
    }
  };

  // Update currentStep when assignedTo changes to sync with LeadStepper
  useEffect(() => {
    if (formData.assignedTo && onStepChange) {
      // Find the step number for the assigned role
      const roleToStepMap = {
        'tele_caller': 1,
        'land_executive': 2,
        'analytics_team': 3,
        'feasibility_team': 4,
        'field_study_product_team': 5,
        'management_md_1st_level': 6,
        'l1_md': 7,
        'cmo_cro': 8,
        'legal': 9,
        'liaison': 10,
        'finance': 11,
        'admin': 12
      }

      const stepNumber = roleToStepMap[formData.assignedTo]
      if (stepNumber) {
        onStepChange(stepNumber)
      }
    }
  }, [formData.assignedTo, onStepChange])

  // Calculate yield when relevant form data changes - DISABLED to prevent infinite loops
  // useEffect(() => {
  //   // Only calculate if we have the necessary data
  //   if (formData.area && formData.areaValue) {
  //     const yieldData = {
  //       area: {
  //         value: parseFloat(formData.areaValue) || 0,
  //         unit: formData.areaUnit || 'cents'
  //       },
  //       channel: {
  //         width: parseFloat(formData.channelWidth) || 0,
  //         length: parseFloat(formData.channelLength) || 0,
  //         inBetween: parseFloat(formData.channelInBetween) || 0,
  //         nearBoundary: parseFloat(formData.channelNearBoundary) || 0
  //       },
  //       gasLine: {
  //         width: parseFloat(formData.gasLineWidth) || 0,
  //         length: parseFloat(formData.gasLineLength) || 0,
  //         inBetween: parseFloat(formData.gasLineInBetween) || 0,
  //         nearBoundary: parseFloat(formData.gasLineNearBoundary) || 0
  //       },
  //       htTowerLine: {
  //         width: parseFloat(formData.htTowerLineWidth) || 0,
  //         length: parseFloat(formData.htTowerLineLength) || 0,
  //         inBetween: parseFloat(formData.htTowerLineInBetween) || 0,
  //         nearBoundary: parseFloat(formData.htTowerLineNearBoundary) || 0
  //       },
  //       river: {
  //         length: parseFloat(formData.riverLength) || 0,
  //         nearBoundary: parseFloat(formData.riverNearBoundary) || 0
  //       },
  //       lake: {
  //         length: parseFloat(formData.lakeLength) || 0,
  //         nearBoundary: parseFloat(formData.lakeNearBoundary) || 0
  //       },
  //       railwayBoundary: {
  //         length: parseFloat(formData.railwayBoundaryLength) || 0,
  //         nearBoundary: parseFloat(formData.railwayBoundaryNearBoundary) || 0
  //       },
  //       burialGround: {
  //         length: parseFloat(formData.burialGroundLength) || 0,
  //         nearBoundary: parseFloat(formData.burialGroundNearBoundary) || 0
  //       },
  //       highway: {
  //         length: parseFloat(formData.highwayLength) || 0,
  //         nearBoundary: parseFloat(formData.highwayNearBoundary) || 0
  //       },
  //       roadArea: {
  //         siteArea: parseFloat(formData.roadSiteArea) || 0,
  //         manualRoadArea: parseFloat(formData.manualRoadArea) || 0
  //       },
  //       osr: isOSREligible() ? {
  //         siteArea: parseFloat(formData.osrSiteArea) || 0,
  //         manualRoadArea: parseFloat(formData.osrManualRoadArea) || 0,
  //         percentage: parseFloat(formData.osrPercentage) || 0
  //       } : null,
  //       tneb: {
  //         siteArea: parseFloat(formData.tnebSiteArea) || 0,
  //         manualRoadArea: parseFloat(formData.tnebManualRoadArea) || 0,
  //         percentage: parseFloat(formData.tnebPercentage) || 0
  //       },
  //       localBody: {
  //         siteArea: parseFloat(formData.localBodySiteArea) || 0,
  //         manualRoadArea: parseFloat(formData.localBodyManualRoadArea) || 0,
  //         percentage: parseFloat(formData.localBodyPercentage) || 0
  //       }
  //     };

  //     // Update the yield context data
  //     Object.entries(yieldData).forEach(([key, value]) => {
  //       if (value !== null && value !== undefined) {
  //         if (typeof value === 'object' && !Array.isArray(value)) {
  //           Object.entries(value).forEach(([subKey, subValue]) => {
  //             // Update nested data in context
  //             updateNestedYieldData(key, subKey, subValue);
  //           });
  //         } else {
  //           // Update simple data in context
  //           updateYieldData(key, value);
  //         }
  //       }
  //     });

  //     // Calculate yield percentage
  //     calculateYieldPercentage();
  //   }
  // }, [
  //   formData.area, 
  //   formData.areaValue, 
  //   formData.areaUnit,
  //   formData.channelWidth, 
  //   formData.channelLength, 
  //   formData.channelInBetween, 
  //   formData.channelNearBoundary,
  //   formData.gasLineWidth, 
  //   formData.gasLineLength, 
  //   formData.gasLineInBetween, 
  //   formData.gasLineNearBoundary,
  //   formData.htTowerLineWidth, 
  //   formData.htTowerLineLength, 
  //   formData.htTowerLineInBetween, 
  //   formData.htTowerLineNearBoundary,
  //   formData.riverLength, 
  //   formData.riverNearBoundary,
  //   formData.lakeLength, 
  //   formData.lakeNearBoundary,
  //   formData.railwayBoundaryLength, 
  //   formData.railwayBoundaryNearBoundary,
  //   formData.burialGroundLength, 
  //   formData.burialGroundNearBoundary,
  //   formData.highwayLength, 
  //   formData.highwayNearBoundary,
  //   formData.roadSiteArea, 
  //   formData.manualRoadArea,
  //   formData.osrSiteArea, 
  //   formData.osrManualRoadArea, 
  //   formData.osrPercentage,
  //   formData.tnebSiteArea, 
  //   formData.tnebManualRoadArea, 
  //   formData.tnebPercentage,
  //   formData.localBodySiteArea, 
  //   formData.localBodyManualRoadArea, 
  //   formData.localBodyPercentage,
  //   calculateYieldPercentage,
  //   updateYieldData,
  //   updateNestedYieldData,
  //   isOSREligible
  // ])

  const handleFileChange = (key, file) => {
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf']
      if (!validTypes.includes(file.type)) {
        toast.error('Invalid file type. Please upload a JPG, PNG, or PDF file.')
        return
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size > maxSize) {
        toast.error('File size too large. Maximum size is 5MB.')
        return
      }

      toast.success(`${key === 'fileFMBSketch' ? 'FMB Sketch' : 'Patta/Chitta'} file selected: ${file.name}`, {
        duration: 2000
      })
    }
    setFormData((prev) => ({ ...prev, [key]: file || null }))
  }

  // Prevent wheel behavior on number inputs
  useEffect(() => {
    const handleWheel = (e) => {
      if (e.target.type === 'number') {
        e.preventDefault();
      }
    };

    // Add event listener to the document
    document.addEventListener('wheel', handleWheel, { passive: false });

    // Cleanup on unmount
    return () => {
      document.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handleLocationChange = (value) => {
    setFormData((prev) => ({ ...prev, location: value, zone: "", area: "" }))
  }

  const handleZoneChange = (value) => {
    setFormData((prev) => ({ ...prev, zone: value, area: "" }))
  }

  const getOptions = useCallback(
    (type) => {
      if (type === "location") return masters.locations.map((l) => ({ value: l.name, label: l.name }))
      if (type === "region") {
        if (!formData.location) return []
        return masters.regions.filter((r) => r.location === formData.location).map((r) => ({ value: r.region, label: r.region }))
      }
      if (type === "zone") {
        if (!formData.location || !formData.zone) return []
        return masters.zones
          .filter((z) => z.location === formData.location && z.region === formData.zone)
          .map((z) => ({ value: z.zone, label: z.zone }))
      }
    },
    [masters, formData.location, formData.zone],
  )

  // Function to calculate site areas and return updated form data
  const calculateSiteAreasForPayload = useCallback(() => {
    // Get current form values directly to avoid closure issues
    const currentAreaValue = formData.areaValue;
    const currentAreaUnit = formData.areaUnit;

    console.log('🔍 Current area values:', { currentAreaValue, currentAreaUnit });

    // Calculate area in cents directly
    let areaInCents = 0;
    if (currentAreaValue && currentAreaUnit) {
      const value = parseFloat(currentAreaValue);
      if (!isNaN(value) && value > 0) {
        switch (currentAreaUnit) {
          case "cents":
            areaInCents = value;
            break;
          case "acres":
            areaInCents = value * 100;
            break;
          case "hectare":
            areaInCents = value * 247.105;
            break;
          default:
            areaInCents = 0;
        }
      }
    }

    console.log('🔄 Calculated areaInCents:', areaInCents);

    if (areaInCents > 0) {
      // Create site area updates
      const siteAreaUpdates = {
        roadSiteArea: areaInCents.toString(),
        osrSiteArea: areaInCents.toString(),
        tnebSiteArea: areaInCents.toString(),
        localBodySiteArea: areaInCents.toString()
      };

      // Return updated form data with calculated site areas
      const updatedFormData = { ...formData, ...siteAreaUpdates };

      return updatedFormData;
    }

    console.log('⚠️ No valid area calculated, returning original formData');
    return formData;
  }, [formData]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Calculate site areas and get updated form data immediately
      const updatedFormData = calculateSiteAreasForPayload();

      const leadPayload = transformLeadPayload(updatedFormData, data);

      const files = {
        ...(updatedFormData.checkFMBSketch && updatedFormData.fileFMBSketch ? { fmb_sketch: updatedFormData.fileFMBSketch } : {}),
        ...(updatedFormData.checkPattaChitta && updatedFormData.filePattaChitta ? { patta_chitta: updatedFormData.filePattaChitta } : {}),
        ...(formData.checkPattaChitta && formData.filePattaChitta ? { patta_chitta: formData.filePattaChitta } : {}),
      }

      const result = await submitLeadForm(formData, data, files);

      // Call onSubmit if provided (for backward compatibility)
      if (onSubmit) {
        try {
          await onSubmit(leadPayload, files);

          if (Object.keys(files).length > 0) {
            toast.success('Files uploaded successfully', { duration: 2000 })
          }
        } catch (onSubmitError) {
          throw onSubmitError // Re-throw to be caught by outer catch
        }
      }
    } catch (error) {
      // Set validation errors if they exist
      if (error.validationErrors) {
        setErrors(error.validationErrors)
      }
      console.error("Submit error:", error)
    } finally {
      setIsSubmitting(false);
    }
  }

  // CSS for disabling all inputs except Lead Stage when editableFields is restricted
  const getFormWrapperClass = () => {
    if (editableFields && editableFields.length > 0 && !editableFields.includes('*')) {
      return 'restricted-edit-mode'
    }
    return ''
  }

  const CheckboxTile = ({ label, checked, onChange }) => (
    <label
      className={`
        flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-200
        ${checked ? "bg-indigo-50 border-indigo-200 shadow-sm" : "bg-white border-gray-200 hover:border-indigo-200 hover:bg-gray-50"}
      `}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
        disabled={viewMode}
      />
      <span className={`text-sm font-medium ${checked ? "text-indigo-900" : "text-gray-600"}`}>{label}</span>
    </label>
  )

  const ReadonlyField = ({ label, value, children }) => (
    <div className="space-y-2">
      <Label className="text-gray-700 font-medium">{label}</Label>
      {children || (
        <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
          {value || "-"}
        </div>
      )}
    </div>
  )

  const SectionHeader = ({ title, icon: Icon }) => (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
      {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
      <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
    </div>
  )

  return (
    <>
      <style>{`
      .restricted-edit-mode input:not([data-editable="true"]),
      .restricted-edit-mode select:not([data-editable="true"]),
      .restricted-edit-mode textarea:not([data-editable="true"]),
      .restricted-edit-mode [role="combobox"]:not([data-editable="true"]) {
        opacity: 0.5;
        pointer-events: none;
        cursor: not-allowed;
      }
      
      /* Hide number input arrows */
      input[type="number"]::-webkit-outer-spin-button,
      input[type="number"]::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
      
      input[type="number"] {
        -moz-appearance: textfield;
      }
      
      /* Prevent scroll wheel behavior on number inputs */
      input[type="number"] {
        scroll-behavior: auto;
      }
      
      input[type="number"]:hover {
        scroll-behavior: auto;
      }
    `}</style>

      {/* Stepper Only Mode - Show only the LeadStepper */}
      {stepperOnly ? (
        <div className="w-full">
          <LeadStepper
            stageName={(() => {
              const assignedRole = Array.isArray(formData.assignedTo) ? formData.assignedTo[0]?.role : formData.assignedTo;
              const currentRole = Array.isArray(formData.currentRole) ? formData.currentRole[0]?.role : formData.currentRole;
              return assignedRole || currentRole || "tele_caller";
            })()}
            currentStep={currentStep}
            className="w-full"
            isNewLead={!data}
          />
        </div>
      ) : (
        /* Full Form Mode */
        <div className={`bg-slate-50/50 p-4 md:p-8 ${getFormWrapperClass()}`}>
          {/* Lead Stepper - Full Width (conditionally hidden) */}
          {!hideStepper && (
            <div className="w-full">
              <LeadStepper
                stageName={(() => {
                  const assignedRole = Array.isArray(formData.assignedTo) ? formData.assignedTo[0]?.role : formData.assignedTo;
                  const currentRole = Array.isArray(formData.currentRole) ? formData.currentRole[0]?.role : formData.currentRole;
                  return assignedRole || currentRole || "tele_caller";
                })()}
                currentStep={currentStep}
                className="w-full"
                isNewLead={!data}
              />
            </div>
          )}

          <div className="w-full">

            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                {onClose && (
                  <Button variant="outline" size="icon" onClick={onClose} className="bg-white shadow-sm hover:bg-gray-100">
                    <ChevronLeft className="h-5 w-5 text-gray-600" />
                  </Button>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-indigo-600 tracking-tight">
                    {viewMode ? "View Lead" : data ? "Edit Lead" : "New Lead"}
                  </h1>
                  <p className="text-gray-500 text-sm mt-1">
                    {viewMode ? "View the lead details below." : "Fill in the details below to create a new property lead"}
                  </p>
                </div>
              </div>
            </div>

            {formError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                <div className="flex-1">
                  <p className="text-red-800 font-medium">Error</p>
                  <p className="text-red-600 text-sm">{formError}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={clearFormError} className="text-red-600 hover:text-red-800 hover:bg-red-100">
                  ×
                </Button>
              </div>
            )}

            {/* ===== TWO COLUMN ROW START ===== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT COLUMN – BASIC INFO */}
              <div className="lg:col-span-8">
                <Card className="border-0 shadow-md bg-white overflow-hidden">

                  <div className="h-2 bg-indigo-500 w-full" />
                  <CardHeader>
                    <CardTitle className="text-xl text-gray-800">Basic Information</CardTitle>
                    <CardDescription>Primary contact and property details.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* 3x3 Grid Layout for Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label className="text-gray-700">Lead Type</Label>
                        {viewMode || !isFieldEditable('leadType') ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {formData.leadType || "-"}
                          </div>
                        ) : (
                          <div className="flex gap-2 p-1 bg-gray-100 rounded-lg w-fit">
                            {["mediator", "owner"].map((type) => (
                              <button
                                key={type}
                                type="button"
                                onClick={() => {
                                  // Update both leadType and clear mediatorName in a single state update
                                  const changes = { leadType: type };
                                  if (formData.leadType !== type) {
                                    changes.mediatorName = "";
                                  }
                                  handleMultipleChanges(changes);
                                }}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${formData.leadType === type
                                  ? "bg-indigo-600 text-white shadow-sm"
                                  : "bg-transparent text-gray-600 hover:bg-gray-200"
                                  }`}
                              >
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Contact & Mediator - Hidden for specific roles */}
                      {!["feasibility_team", "l1_md", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                        <div>
                          <div className="space-y-2">
                            <Label>Contact Number</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.contactNumber || "-"}
                              </div>
                            ) : (
                              <Input
                                type="number"
                                value={formData.contactNumber}
                                onChange={(e) => handleChange("contactNumber", e.target.value)}
                                className={errors.contactNumber ? "border-red-500 focus:border-red-500" : ""}
                                placeholder="+91 XXXXX XXXXX"
                              />
                            )}
                            {errors.contactNumber && !viewMode && (
                              <p className="text-red-500 text-sm flex items-center gap-1">
                                <AlertCircle className="h-4 w-4" />
                                {errors.contactNumber}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label>{formData.leadType === "owner" ? "Owner Name" : "Mediator Name"}</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.mediatorName || "-"}
                              </div>
                            ) : formData.leadType === "owner" ? (
                              // Show text input when owner is selected
                              <Input
                                value={formData.mediatorName}
                                onChange={(e) => handleChange("mediatorName", e.target.value)}
                                className={errors.mediatorName ? "border-red-500 focus:border-red-500" : ""}
                                placeholder="Enter owner name"
                              />
                            ) : (
                              // Show dropdown when mediator is selected
                              <Select value={formData.mediatorName} onValueChange={(v) => handleChange("mediatorName", v)}>
                                <SelectTrigger className={errors.mediatorName ? "border-red-500 focus:border-red-500" : ""}>
                                  {mediatorsLoading ? (
                                    <div className="flex items-center gap-2">
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                      <SelectValue placeholder="Loading..." />
                                    </div>
                                  ) : (
                                    <SelectValue placeholder="Select Mediator" />
                                  )}
                                </SelectTrigger>
                                <SelectContent className="bg-white z-50 shadow-lg">
                                  {mediators.map((m) => (
                                    <SelectItem key={m._id || m.id} value={m.name}>
                                      {m.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                            {errors.mediatorName && !viewMode && (
                              <p className="text-red-500 text-sm flex items-center gap-1">
                                <AlertCircle className="h-4 w-4" />
                                {errors.mediatorName}
                              </p>
                            )}
                          </div>
                        </div>
                      )}


                      <div className="space-y-2 hidden">
                        <Label>Mediator ID (optional)</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.mediatorId || "-"}
                          </div>
                        ) : (
                          <Input value={formData.mediatorId} onChange={(e) => handleChange("mediatorId", e.target.value)} className="bg-gray-50/50" placeholder="Enter mediator ID if applicable" />
                        )}
                      </div>


                      {/* Row 1: Location, Zone, Area */}
                      {/* Location - Hidden for specific roles */}
                      {!["finance"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Location</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.location || "-"}
                            </div>
                          ) : (
                            <Select value={formData.location} onValueChange={handleLocationChange} disabled={formLoading.locations}>
                              <SelectTrigger className={`bg-gray-50/50 ${errors.location ? "border-red-500 focus:border-red-500" : ""}`}>
                                {formLoading.locations ? (
                                  <div className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <SelectValue placeholder="Loading..." />
                                  </div>
                                ) : (
                                  <SelectValue placeholder="Select location" />
                                )}
                              </SelectTrigger>
                              <SelectContent className="bg-white z-50 shadow-xl border-gray-200">
                                {getOptions("location").length > 0 ? (
                                  getOptions("location").map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </SelectItem>
                                  ))
                                ) : (
                                  <div className="px-2 py-1 text-sm text-gray-500 italic">
                                    Locations not found
                                  </div>
                                )}
                              </SelectContent>
                            </Select>
                          )}
                          {errors.location && !viewMode && (
                            <p className="text-red-500 text-sm flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors.location}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Zone</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.zone || "-"}
                          </div>
                        ) : (
                          <Select value={formData.zone} onValueChange={handleZoneChange} disabled={!formData.location || formLoading.regions}>
                            <SelectTrigger className={`bg-gray-50/50 ${errors.zone ? "border-red-500 focus:border-red-500" : ""}`}>
                              {formLoading.regions ? (
                                <div className="flex items-center gap-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  <SelectValue placeholder="Loading..." />
                                </div>
                              ) : (
                                <SelectValue placeholder="Select zone" />
                              )}
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-xl border-gray-200">
                              {getOptions("region").length > 0 ? (
                                getOptions("region").map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))
                              ) : (
                                <div className="px-2 py-1 text-sm text-gray-500 italic">
                                  Zones not found
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Area</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.area && typeof formData.area === 'object'
                              ? `${formData.area.value || 0} ${formData.area.unit || 'cents'}`
                              : formData.area || "-"
                            }
                          </div>
                        ) : (
                          <Select value={formData.area} onValueChange={(val) => handleChange("area", val)} disabled={!formData.zone || formLoading.zones}>
                            <SelectTrigger className={`bg-gray-50/50 ${errors.area ? "border-red-500 focus:border-red-500" : ""}`}>
                              {formLoading.zones ? (
                                <div className="flex items-center gap-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  <SelectValue placeholder="Loading..." />
                                </div>
                              ) : (
                                <SelectValue placeholder="Select area" />
                              )}
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-xl border-gray-200">
                              {getOptions("zone").length > 0 ? (
                                getOptions("zone").map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))
                              ) : (
                                <div className="px-2 py-1 text-sm text-gray-500 italic">
                                  Areas not found
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>Land Name</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.landName || "-"}
                          </div>
                        ) : (
                          <Input value={formData.landName} onChange={(e) => handleChange("landName", e.target.value)} className={errors.landName ? "border-red-500 focus:border-red-500" : ""} />
                        )}
                      </div>

                      {/* Source Category - Hidden for specific roles */}
                      {!["feasibility_team", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label>Source Category</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                              {formData.sourceCategory || "-"}
                            </div>
                          ) : (
                            <Select value={formData.sourceCategory} onValueChange={(v) => handleChange("sourceCategory", v)}>
                              <SelectTrigger className={errors.sourceCategory ? "border-red-500 focus:border-red-500" : ""}>
                                <SelectValue placeholder="Select Category" />
                              </SelectTrigger>
                              <SelectContent className="bg-white z-50 shadow-lg">
                                <SelectItem value="online">Online</SelectItem>
                                <SelectItem value="reference">Reference</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label>Lead Status</Label>
                        <Select value={formData.leadStatus} onValueChange={(v) => handleChange("leadStatus", v)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent className="bg-white z-50 shadow-lg">
                            {/* <SelectItem value="new">New</SelectItem> */}
                            <SelectItem value="Warm">Warm</SelectItem>
                            <SelectItem value="Hot">Hot</SelectItem>
                            <SelectItem value="Cold">Cold</SelectItem>
                            <SelectItem value="ManagementHot">Management Hot</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Source - Hidden for specific roles */}
                      {!["feasibility_team", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label>Source</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                              {formData.source || "-"}
                            </div>
                          ) : (
                            <Select value={formData.source} onValueChange={(v) => handleChange("source", v)}>
                              <SelectTrigger className={errors.source ? "border-red-500 focus:border-red-500" : ""}>
                                <SelectValue placeholder="Select Source" />
                              </SelectTrigger>
                              <SelectContent className="bg-white z-50 shadow-lg">
                                <SelectItem value="Facebook">Facebook</SelectItem>
                                <SelectItem value="Google">Google</SelectItem>
                                <SelectItem value="Referral">Referral</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      )}

                      {/* Row 3: Extent, Unit, Property Type */}
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Extent</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.extent || "-"}
                          </div>
                        ) : (
                          <Input value={formData.extent} onChange={(e) => handleChange("extent", e.target.value)} className="bg-gray-50/50" />
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Unit</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.unit || "-"}
                          </div>
                        ) : (
                          <Select value={formData.unit} onValueChange={(v) => handleChange("unit", v)}>
                            <SelectTrigger className="bg-gray-50/50">
                              <SelectValue placeholder="Unit" />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              <SelectItem value="Acre">Acre</SelectItem>
                              <SelectItem value="Sqft">Sqft</SelectItem>
                              <SelectItem value="Ground">Ground</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Property Type</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {formData.propertyType || "-"}
                          </div>
                        ) : (
                          <Select value={formData.propertyType} onValueChange={(v) => handleChange("propertyType", v)}>
                            <SelectTrigger className="bg-gray-50/50">
                              <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              <SelectItem value="Residential">Residential</SelectItem>
                              <SelectItem value="Commercial">Commercial</SelectItem>
                              <SelectItem value="Mixed">Mixed Use</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>


                      {/* Builder Share - Hidden for specific roles */}
                      {!["feasibility_team"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Builder Share (%)</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.builderShare || "-"}
                            </div>
                          ) : (
                            <Input type="number" value={formData.builderShare} onChange={(e) => handleChange("builderShare", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      {/* Row 5: Transaction Type, Rate, Refundable, Non-Refundable */}
                      {/* Transaction Type - Hidden for specific roles */}
                      {!["feasibility_team", "legal", "liaison"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Transaction Type</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.transactionType || "-"}
                            </div>
                          ) : (
                            <Select value={formData.transactionType} onValueChange={(v) => handleChange("transactionType", v)}>
                              <SelectTrigger className="bg-gray-50/50">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent className="bg-white z-50 shadow-lg">
                                <SelectItem value="JV">JV</SelectItem>
                                <SelectItem value="Sale">Sale</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      )}

                      {/* Rate - Hidden for specific roles */}
                      {!["feasibility_team", "legal", "liaison"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Rate</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.rate || "-"}
                            </div>
                          ) : (
                            <Input type="number" value={formData.rate} onChange={(e) => handleChange("rate", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      {/* Row 6: Refundable, Non-Refundable, Landmark */}
                      {/* Refundable Deposit - Hidden for specific roles */}
                      {!["feasibility_team"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Refundable Deposit</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.refundable || "-"}
                            </div>
                          ) : (
                            <Input type="number" value={formData.refundable} onChange={(e) => handleChange("refundable", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      {/* Non-Refundable Deposit - Hidden for specific roles */}
                      {!["feasibility_team"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Non-Refundable Deposit</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.nonRefundable || "-"}
                            </div>
                          ) : (
                            <Input type="number" value={formData.nonRefundable} onChange={(e) => handleChange("nonRefundable", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      {/* Landmark - Hidden for specific roles */}
                      {!["legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Landmark</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.landmark || "-"}
                            </div>
                          ) : (
                            <Input value={formData.landmark} onChange={(e) => handleChange("landmark", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      {/* Row 7: Frontage, Road Width, SSPDE */}
                      {/* Frontage - Hidden for specific roles */}
                      {!["finance"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Frontage</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.frontage || "-"}
                            </div>
                          ) : (
                            <Input type="number" value={formData.frontage} onChange={(e) => handleChange("frontage", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      {/* Road Width - Hidden for specific roles */}
                      {!["finance"].includes(getCurrentUserRole()) && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Road Width</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.roadWidth || "-"}
                            </div>
                          ) : (
                            <Input type="number" value={formData.roadWidth} onChange={(e) => handleChange("roadWidth", e.target.value)} className="bg-gray-50/50" />
                          )}
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">SSPDE</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.sspde || "-"}
                          </div>
                        ) : (
                          <Select value={formData.sspde} onValueChange={(v) => handleChange("sspde", v)}>
                            <SelectTrigger className="bg-gray-50/50">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              <SelectItem value="Yes">Yes</SelectItem>
                              <SelectItem value="No">No</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      {/* Row 8: Yield, Lead Stage, Inquired By */}
                      <div className="space-y-2 hidden">
                        <Label className="text-gray-700 font-medium">Yield (%)</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.yield || "-"}
                          </div>
                        ) : (
                          <Input value={formData.yield} onChange={(e) => handleChange("yield", e.target.value)} className="bg-gray-50/50" />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Lead Stage <span className="text-red-500">*</span></Label>
                        {!isFieldEditable('lead_stage') ? (
                          <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {formData.lead_stage || "-"}
                          </div>
                        ) : (
                          <Select value={formData.lead_stage} onValueChange={(v) => handleChange("lead_stage", v)}>
                            <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              {/* Show only "Purchased" option when in restricted edit mode (Approved Leads page) */}
                              {editableFields && editableFields.length > 0 && editableFields.includes('lead_stage') ? (
                                <SelectItem value="Purchased">Purchased</SelectItem>
                              ) : (
                                <>

                                  {/* Show stages from API */}
                                  {masters.stages && masters.stages.length > 0 ? (
                                    <>
                                      {masters.stages.map((stage) => (
                                        <SelectItem key={stage.id || stage.stage_id} value={stage.name}>
                                          {stage.name}
                                        </SelectItem>
                                      ))}
                                    </>
                                  ) : (
                                    null
                                  )}
                                </>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      {/* Inquired By field - only show when Lead Stage is "Enquired" (Pending) */}
                      {formData.lead_stage === "Enquired" && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Inquired By</Label>
                          {!isFieldEditable('inquiredBy') ? (
                            <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                              {formData.inquiredBy || "-"}
                            </div>
                          ) : (
                            <Select value={formData.inquiredBy} onValueChange={(v) => handleChange("inquiredBy", v)}>
                              <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                                <SelectValue placeholder="Select inquiry status" />
                              </SelectTrigger>
                              <SelectContent className="bg-white z-50 shadow-lg">
                                <SelectItem value="qualified_by_land_team">Qualified by Land Team</SelectItem>
                                <SelectItem value="rejected_by_land_team">Rejected by Land Team</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Lead Qualification */}
                    {formData.lead_stage === "L1_Qualification" && (
                      <div className="space-y-2">
                        <Label className="text-gray-700">L1_Qualification</Label>
                        {!isFieldEditable('L1_Qualification') ? (
                          <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {formData.L1_Qualification || "-"}
                          </div>
                        ) : (
                          <Select value={formData.L1_Qualification} onValueChange={(v) => handleChange("L1_Qualification", v)}>
                            <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                              <SelectValue placeholder="Select L1_Qualification status" />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              <SelectItem value="eligible_for_sv">eligible for SV</SelectItem>
                              <SelectItem value="rejected_for_sv">eligible for sv</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    )}

                    {/* Director SV Status */}
                    {formData.lead_stage === "director_sv" && (
                      <div className="space-y-2">
                        <Label className="text-gray-700">Director SV Status</Label>
                        {!isFieldEditable('directorSVStatus') ? (
                          <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {formData.directorSVStatus || "-"}
                          </div>
                        ) : (
                          <Select value={formData.directorSVStatus} onValueChange={(v) => handleChange("directorSVStatus", v)}>
                            <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                              <SelectValue placeholder="Select Director SV status" />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              <SelectItem value="sv_pending">SV Pending</SelectItem>
                              <SelectItem value="sv_rejected">SV Rejected</SelectItem>
                              <SelectItem value="sv_done">SV Done</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    )}

                    {/* ===== NEW FIELDS: Current Role, Assigned To, Assign To ===== */}
                    {/* 3x3 Grid Layout for Role Assignment Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Current Role - Visible field (auto-fetched from localStorage) */}
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Current Role</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {(() => {
                              const roleValue = Array.isArray(formData.currentRole) ? formData.currentRole[0]?.role : formData.currentRole;
                              return roleValue && typeof roleValue === 'string' ? roleValue.replace(/_/g, ' ') : roleValue || "-";
                            })()}
                          </div>
                        ) : (
                          <Input
                            value={formData.currentRole && typeof formData.currentRole === 'string' ? formData.currentRole.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : ""}
                            onChange={(e) => handleChange("currentRole", e.target.value)}
                            disabled
                            className="bg-gray-50/50"
                            placeholder="Current role (auto-fetched)"
                          />
                        )}
                      </div>

                      {/* Assigned To - Role Dropdown */}
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Assigned To (Role)</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                            {(() => {
                              const roleValue = Array.isArray(formData.assignedTo) ? formData.assignedTo[0]?.role : formData.assignedTo;
                              return roleValue ? (typeof roleValue === 'string' ? roleValue.replace(/_/g, ' ') : String(roleValue)) : "-";
                            })()}
                          </div>
                        ) : (
                          <Select value={formData.assignedTo} onValueChange={(v) => handleChange("assignedTo", v)}>
                            <SelectTrigger className="bg-gray-50/50">
                              <SelectValue placeholder="Select Role" />
                            </SelectTrigger>
                            <SelectContent className="bg-white z-50 shadow-lg">
                              {getFilteredStaticRoles().map((role) => {
                                const isSameRole = !canSelectRole(role)
                                return (
                                  <SelectItem
                                    key={role}
                                    value={role}
                                    disabled={isSameRole}
                                    className={isSameRole ? "opacity-50 cursor-not-allowed" : ""}
                                  >
                                    {isSameRole
                                      ? `${role && typeof role === 'string' ? role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown Role'} (Can't select - same role)`
                                      : role && typeof role === 'string' ? role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown Role'
                                    }
                                  </SelectItem>
                                )
                              })}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      {/* Assign To - User Dropdown based on selected role */}
                      {formData.assignedTo && (
                        <div className="space-y-2">
                          <Label className="text-gray-700 font-medium">Assign To (User)</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {(() => {
                                const assignToUserId = formData.assignToUser;
                                console.log('View mode - assignToUserId:', assignToUserId, 'type:', typeof assignToUserId);
                                if (!assignToUserId) return "-";

                                // If it's already a string ID, find the user
                                if (typeof assignToUserId === 'string') {
                                  const user = users.find(u => (u._id || u.user_id || u.id) === assignToUserId);
                                  console.log('Found user for ID:', user);
                                  return user ? user.name : assignToUserId;
                                }

                                // If it's an object, get the name
                                if (typeof assignToUserId === 'object') {
                                  console.log('assignToUserId is object, using name:', assignToUserId.name);
                                  return assignToUserId.name || String(assignToUserId._id || assignToUserId.user_id || assignToUserId.id || "-");
                                }

                                console.log('assignToUserId is unexpected type, converting to string');
                                return String(assignToUserId);
                              })()}
                            </div>
                          ) : (
                            <Select value={(() => {
                              const assignToUser = formData.assignToUser;
                              console.log('Select value calculation - assignToUser:', assignToUser, 'type:', typeof assignToUser);
                              if (!assignToUser) return "";

                              // If it's already a string, use it
                              if (typeof assignToUser === 'string') {
                                console.log('Using string value:', assignToUser);
                                return assignToUser;
                              }

                              // If it's an object, extract the ID
                              if (typeof assignToUser === 'object') {
                                const id = String(assignToUser._id || assignToUser.user_id || assignToUser.id || "");
                                console.log('Extracted ID from object:', id);
                                return id;
                              }

                              console.log('Unexpected type, converting to string:', String(assignToUser));
                              return String(assignToUser);
                            })()} onValueChange={(v) => handleChange("assignToUser", v)}>
                              <SelectTrigger className="bg-gray-50/50">
                                {usersLoading ? (
                                  <div className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <SelectValue placeholder="Loading users..." />
                                  </div>
                                ) : (
                                  <SelectValue placeholder="Select User" />
                                )}
                              </SelectTrigger>
                              <SelectContent className="bg-white z-50 shadow-lg">
                                {users
                                  .filter(user => user.role === formData.assignedTo).length > 0 ? (
                                  users
                                    .filter(user => user.role === formData.assignedTo)
                                    .map((user) => {
                                      const userId = user._id || user.user_id || user.id;
                                      return (
                                        <SelectItem key={userId} value={String(userId)}>
                                          {user.name} ({user.role ? (typeof user.role === 'string' ? user.role.replace(/_/g, ' ') : String(user.role)) : 'No role'})
                                        </SelectItem>
                                      );
                                    })
                                ) : (
                                  <div className="px-2 py-1 text-sm text-gray-500 italic">
                                    No users found for role: {typeof formData.assignedTo === 'string' ? formData.assignedTo : String(formData.assignedTo)}
                                  </div>
                                )}
                              </SelectContent>
                            </Select>
                          )}
                          {errors.assignToUser && !viewMode && (
                            <p className="text-red-500 text-sm flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors.assignToUser}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                  </CardContent>
                </Card>
                {/* test1  */}
                {/* Competitor Analysis - Hidden for specific roles */}
                {!["tele_caller", "land_executive", "feasibility_team", "l1_md", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                  <Card className="border-0  mt-4 shadow-md bg-white">
                    <CardHeader>
                      <CardTitle className="text-xl text-gray-800">Competitor Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Developer Name</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorDeveloperName || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorDeveloperName} onChange={(e) => handleChange("competitorDeveloperName", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Project Name</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorProjectName || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorProjectName} onChange={(e) => handleChange("competitorProjectName", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Product Type</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorProductType || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorProductType} onChange={(e) => handleChange("competitorProductType", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Location</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorLocation || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorLocation} onChange={(e) => handleChange("competitorLocation", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Plot / Unit Size</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorPlotSize || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorPlotSize} onChange={(e) => handleChange("competitorPlotSize", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Land Extent</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorLandExtent || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorLandExtent} onChange={(e) => handleChange("competitorLandExtent", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Price Range</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorPriceRange || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorPriceRange} onChange={(e) => handleChange("competitorPriceRange", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Approx Price</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorApproxPrice || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorApproxPrice} onChange={(e) => handleChange("competitorApproxPrice", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Approx Price Cent</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorApproxPriceCent || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorApproxPriceCent} onChange={(e) => handleChange("competitorApproxPriceCent", e.target.value)} />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Total Plots / Units</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorTotalUnits || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorTotalUnits} onChange={(e) => handleChange("competitorTotalUnits", e.target.value)} />
                        )}
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label>Key Amenities (comma separated)</Label>
                        {viewMode ? (
                          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                            {formData.competitorKeyAmenities || "-"}
                          </div>
                        ) : (
                          <Input value={formData.competitorKeyAmenities} onChange={(e) => handleChange("competitorKeyAmenities", e.target.value)} />
                        )}
                      </div>
                      <div className="md:col-span-3 space-y-2">
                        <Label>USP / Positioning</Label>
                        {viewMode ? (
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[80px]">
                            {formData.competitorUSP || "-"}
                          </div>
                        ) : (
                          <Textarea value={formData.competitorUSP} onChange={(e) => handleChange("competitorUSP", e.target.value)} rows={2} />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
                {/* Site Visit Checklist - Full Width */}
                <Card className="border-0 shadow-md bg-white mt-8">
                  <CardHeader className="pb-4 border-b">
                    <CardTitle className="flex items-center gap-2 text-xl text-gray-800">
                      <CheckCircle2 className="text-green-600" />
                      Site Visit Checklist
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-8 pt-6">
                    {/* Land Details Section - Hidden for specific roles */}
                    {!["finance", "legal", "tele_caller"].includes(getCurrentUserRole()) && (
                      <div>
                        <SectionHeader title="Land Details" icon={FileText} />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          <div className="space-y-2">
                            <Label>Land Location</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkLandLocation || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkLandLocation} onChange={(e) => handleChange("checkLandLocation", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Land Extent</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkLandExtent || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkLandExtent} onChange={(e) => handleChange("checkLandExtent", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Land Zone</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkLandZone || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkLandZone} onChange={(e) => handleChange("checkLandZone", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Classification of Land</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkLandClassification || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkLandClassification} onChange={(e) => handleChange("checkLandClassification", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Google Pin</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkGooglePin || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkGooglePin} onChange={(e) => handleChange("checkGooglePin", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Approach Road Width</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkApproachRoadWidth || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkApproachRoadWidth} onChange={(e) => handleChange("checkApproachRoadWidth", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Road Width</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkRoadWidth || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkRoadWidth} onChange={(e) => handleChange("checkRoadWidth", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Soil Type</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkSoilType || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkSoilType} onChange={(e) => handleChange("checkSoilType", e.target.value)} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Valuation & Pricing Section - Hidden for specific roles */}
                    {!["finance", "legal", "tele_caller"].includes(getCurrentUserRole()) && (
                      <div>
                        <SectionHeader title="Valuation & Pricing" icon={FileText} />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                          <div className="space-y-2">
                            <Label>Selling Price</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkSellingPrice || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkSellingPrice} onChange={(e) => handleChange("checkSellingPrice", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Guideline Value</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkGuidelineValue || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkGuidelineValue} onChange={(e) => handleChange("checkGuidelineValue", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Location Selling Price</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkLocationSellingPrice || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkLocationSellingPrice} onChange={(e) => handleChange("checkLocationSellingPrice", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Marketing Price</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkMarketingPrice || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkMarketingPrice} onChange={(e) => handleChange("checkMarketingPrice", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Total Saleable Area</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkTotalSaleableArea || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkTotalSaleableArea} onChange={(e) => handleChange("checkTotalSaleableArea", e.target.value)} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Features & Constraints Section - Hidden for specific roles */}
                    {!["tele_caller", "legal", "finance"].includes(getCurrentUserRole()) && (
                      <div>
                        <SectionHeader title="Features & Constraints" icon={CheckCircle2} />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <CheckboxTile label="EB Line" checked={formData.checkEBLine} onChange={(c) => handleCheckboxChange("checkEBLine", c)} />
                          <CheckboxTile label="Quarry / Crusher" checked={formData.checkQuarryCrusher} onChange={(c) => handleCheckboxChange("checkQuarryCrusher", c)} />
                          <CheckboxTile label="Govt. Land Acquisition" checked={formData.checkGovtLandAcquisition} onChange={(c) => handleCheckboxChange("checkGovtLandAcquisition", c)} />
                          <CheckboxTile label="Railway Track NOC" checked={formData.checkRailwayTrackNOC} onChange={(c) => handleCheckboxChange("checkRailwayTrackNOC", c)} />
                          <CheckboxTile label="Bank Issues" checked={formData.checkBankIssues} onChange={(c) => handleCheckboxChange("checkBankIssues", c)} />
                          <CheckboxTile label="Dumpyard / Quarry" checked={formData.checkDumpyardQuarry} onChange={(c) => handleCheckboxChange("checkDumpyardQuarry", c)} />
                          <CheckboxTile label="Waterbody Nearby" checked={formData.checkWaterbodyNearby} onChange={(c) => handleCheckboxChange("checkWaterbodyNearby", c)} />
                          <CheckboxTile label="Nearby HT Line" checked={formData.checkNearbyHTLine} onChange={(c) => handleCheckboxChange("checkNearbyHTLine", c)} />
                          <CheckboxTile label="Temple Land" checked={formData.checkTempleLand} onChange={(c) => handleCheckboxChange("checkTempleLand", c)} />
                          <CheckboxTile label="Future Govt Projects" checked={formData.checkFutureGovtProjects} onChange={(c) => handleCheckboxChange("checkFutureGovtProjects", c)} />
                          <CheckboxTile label="Farm Land" checked={formData.checkFarmLand} onChange={(c) => handleCheckboxChange("checkFarmLand", c)} />
                          <CheckboxTile label="Land Cleaning" checked={formData.checkLandCleaning} onChange={(c) => handleCheckboxChange("checkLandCleaning", c)} />
                          <CheckboxTile label="Sub Division" checked={formData.checkSubDivision} onChange={(c) => handleCheckboxChange("checkSubDivision", c)} />
                          <CheckboxTile label="Soil Test" checked={formData.checkSoilTest} onChange={(c) => handleCheckboxChange("checkSoilTest", c)} />
                          <CheckboxTile label="Water List" checked={formData.checkWaterList} onChange={(c) => handleCheckboxChange("checkWaterList", c)} />
                        </div>
                      </div>
                    )}

                    <div>
                      <SectionHeader title="Documents" icon={Upload} />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={`border-2 border-dashed rounded-xl p-6 transition-all ${formData.checkFMBSketch ? "border-indigo-400 bg-indigo-50/30" : "border-gray-200 bg-gray-50"}`}>
                          <div className="flex items-center gap-3 mb-3">
                            <input
                              type="checkbox"
                              checked={formData.checkFMBSketch}
                              onChange={(e) => handleCheckboxChange("checkFMBSketch", e.target.checked)}
                              className="w-5 h-5 text-indigo-600 rounded"
                              disabled={viewMode}
                            />
                            <span className="font-semibold text-gray-700">FMB Sketch Available</span>
                          </div>
                          {formData.checkFMBSketch && (
                            <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                              {viewMode && data?.checkListPage?.[0]?.fmbSketchPath ? (
                                <div className="space-y-2">
                                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">FMB Sketch Document</Label>
                                  <div className="p-3 bg-white border border-gray-200 rounded-md">
                                    <p className="text-sm text-gray-600 truncate">{data.checkListPage[0].fmbSketchPath}</p>
                                    <button
                                      className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 underline"
                                      onClick={() => window.open(`/${data.checkListPage[0].fmbSketchPath.replace(/\\/g, '/')}`, '_blank')}
                                    >
                                      View Document
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Upload File (JPG/PNG, ≤2MB)</Label>
                                  <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(e) => handleFileChange("fileFMBSketch", e.target.files?.[0])} className={`bg-white ${errors.fileFMBSketch ? "border-red-500 focus:border-red-500" : ""}`} />
                                  {errors.fileFMBSketch && (
                                    <p className="text-red-500 text-sm flex items-center gap-1 mt-2">
                                      <AlertCircle className="h-4 w-4" />
                                      {errors.fileFMBSketch}
                                    </p>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        <div className={`border-2 border-dashed rounded-xl p-6 transition-all ${formData.checkPattaChitta ? "border-indigo-400 bg-indigo-50/30" : "border-gray-200 bg-gray-50"}`}>
                          <div className="flex items-center gap-3 mb-3">
                            <input
                              type="checkbox"
                              checked={formData.checkPattaChitta}
                              onChange={(e) => handleCheckboxChange("checkPattaChitta", e.target.checked)}
                              className="w-5 h-5 text-indigo-600 rounded"
                              disabled={viewMode}
                            />
                            <span className="font-semibold text-gray-700">Patta / Chitta Available</span>
                          </div>
                          {formData.checkPattaChitta && (
                            <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                              {viewMode && data?.checkListPage?.[0]?.pattaChittaPath ? (
                                <div className="space-y-2">
                                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Patta / Chitta Document</Label>
                                  <div className="p-3 bg-white border border-gray-200 rounded-md">
                                    <p className="text-sm text-gray-600 truncate">{data.checkListPage[0].pattaChittaPath}</p>
                                    <button
                                      className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 underline"
                                      onClick={() => window.open(`/${data.checkListPage[0].pattaChittaPath.replace(/\\/g, '/')}`, '_blank')}
                                    >
                                      View Document
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Upload File (JPG/PNG, ≤2MB)</Label>
                                  <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(e) => handleFileChange("filePattaChitta", e.target.files?.[0])} className={`bg-white ${errors.filePattaChitta ? "border-red-500 focus:border-red-500" : ""}`} />
                                  {errors.filePattaChitta && (
                                    <p className="text-red-500 text-sm flex items-center gap-1 mt-2">
                                      <AlertCircle className="h-4 w-4" />
                                      {errors.filePattaChitta}
                                    </p>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Additional Details Section - Hidden for specific roles */}
                    {!["tele_caller", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                      <div>
                        <SectionHeader title="Additional Details" icon={FileText} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Owner Name</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkOwnerName || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkOwnerName} onChange={(e) => handleChange("checkOwnerName", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Consultant Name</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkConsultantName || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkConsultantName} onChange={(e) => handleChange("checkConsultantName", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Projects</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkProjects || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkProjects} onChange={(e) => handleChange("checkProjects", e.target.value)} />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Google Location</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.checkGoogleLocation || "-"}
                              </div>
                            ) : (
                              <Input value={formData.checkGoogleLocation} onChange={(e) => handleChange("checkGoogleLocation", e.target.value)} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
                {/* Notes & Calls - Full Width - Hidden for specific roles */}
                {!["feasibility_team", "l1_md", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                  <Card className="border-0 shadow-md bg-white mt-8 mb-8">
                    <CardHeader>
                      <CardTitle className="text-xl text-gray-800">Notes & Calls</CardTitle>
                      <CardDescription>Additional notes and call history</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Calls Section */}
                      <div className="space-y-4">
                        <Label className="text-gray-700 font-medium">Calls</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-gray-600">Call Date</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.callDate ? String(formData.callDate).slice(0, 10) : "-"}
                              </div>
                            ) : (
                              <Input
                                type="date"
                                value={formData.callDate ? String(formData.callDate).slice(0, 10) : ""}
                                onChange={(e) => handleChange("callDate", e.target.value)}
                                className="bg-gray-50/50"
                              />
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-gray-600">Call Time</Label>
                            {viewMode ? (
                              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                                {formData.callTime || "-"}
                              </div>
                            ) : (
                              <Input
                                type="time"
                                value={formData.callTime || ""}
                                onChange={(e) => handleChange("callTime", e.target.value)}
                                className="bg-gray-50/50"
                              />
                            )}
                          </div>
                        </div>
                        <div className="space-y-2 mt-4">
                          <Label className="text-gray-600">Call Notes</Label>
                          {viewMode ? (
                            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                              {formData.callNotes || "-"}
                            </div>
                          ) : (
                            <Input
                              type="text"
                              value={formData.callNotes || ""}
                              onChange={(e) => handleChange("callNotes", e.target.value)}
                              placeholder="Enter call notes..."
                              className="bg-gray-50/50"
                            />
                          )}
                        </div>
                      </div>

                      {/* Call History Display */}
                      {/* {calls?.length > 0 && (
          <div className="space-y-4">
            <Label className="text-gray-700 font-medium">Call History</Label>
            <div className="space-y-3">
              {calls.map((call, idx) => (
                <div key={idx} className="p-4 border rounded-lg bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {new Date(call.created_at || call.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(call.created_at || call.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {call.role || 'Call'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Name:</span> {call.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Notes:</span> {call.note || "No notes"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )} */}


                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Remark</Label>
                        {viewMode ? (
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[100px] whitespace-pre-wrap">
                            {formData.remark || "-"}
                          </div>
                        ) : (
                          <Textarea
                            value={formData.remark}
                            onChange={(e) => handleChange("remark", e.target.value)}
                            rows={4}
                            placeholder="Add any additional context here..."
                            className="bg-gray-50 resize-y"
                          />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              {/* RIGHT COLUMN – CALL HISTORY */}
              <div className="lg:col-span-4 space-y-6">
                {/* CALL HISTORY CARD */}
                <Card className="border-0 shadow-md bg-white sticky top-3 mb-4">
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-800">Call History</CardTitle>
                    {/* <CardDescription>Quick reference</CardDescription> */}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <div className="h-[25vh] overflow-y-auto border border-gray-200 rounded-lg bg-gray-50/50 p-3 mb-2">
                        {calls?.length > 0 ? (
                          <div className="space-y-3">
                            {calls.map((call, idx) => (
                              <div key={idx} className="p-3 border rounded-lg bg-white text-sm shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                  <p className="font-medium">
                                    {new Date(call.created_at || call.createdAt).toLocaleDateString()}
                                  </p>
                                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                                    {call.role || 'Call'}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(call.created_at || call.createdAt).toLocaleTimeString()}
                                </p>
                                {call.note && (
                                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-700">
                                    <span className="font-medium">Summary:</span> {call.note}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <div className="text-center">
                              <div className="text-lg font-medium mb-2">
                                {data ? "No call history available" : "New lead - No calls yet"}
                              </div>
                              <div className="text-sm">
                                {data ? "This lead has no recorded calls" : "Start making calls to see them here"}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* YIELD CARD */}
                <Card className="border-0 shadow-md bg-white sticky top-[350px] mt-2 mb-4 max-h-[50vh] flex flex-col">
                  {/* <CardHeader className="flex-shrink-0">
                    <CardTitle className="text-lg text-gray-800">Yield</CardTitle>
                    <CardDescription>Quick reference</CardDescription>
                  </CardHeader> */}
                  <CardContent className="flex-1 overflow-y-auto">
                    <div className="space-y-4">
                      {/* <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">Yield (%)</Label>
                        {viewMode ? (
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 min-h-[40px] flex items-center">
                            {formData.yield ? `${formData.yield}%` : "-"}
                          </div>
                        ) : (
                          <div className="relative">
                            <Input 
                              value={formData.yield} 
                              onChange={(e) => handleChange("yield", e.target.value)} 
                              className="bg-gray-50/50 pr-8" 
                              placeholder="Enter yield percentage"
                            />
                            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">%</span>
                          </div>
                        )}
                      </div> */}

                      {/* {formData.yield && (
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <p className="text-sm text-blue-700">
                              Current yield: <span className="font-semibold">{formData.yield}%</span>
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400 italic mt-2">No call history</p>
                      )} */}
                    </div>

                    {/* YIELD - Hidden for specific roles */}
                    {data && !["tele_caller", "land_executive", "feasibility_team", "l1_md", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Yield (%)</Label>
                        <div className="p-2 bg-gray-50 border rounded-md mt-1">
                          {yieldResult ?
                            `${(yieldResult.yieldPercentage).toFixed(2)}%` :
                            formData.yield || "-"
                          }
                        </div>
                      </div>
                    )}



                    {/* YIELD CALCULATION INPUTS - Hidden for specific roles */}
                    {!["tele_caller", "land_executive", "feasibility_team", "l1_md", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
                      <div className="space-y-6 border-t pt-6">
                        <Label className="text-sm font-medium text-gray-700">Yield Calculation Fields</Label>

                        {/* 1️⃣ Site Area */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> Site Area </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Value</Label>
                              <Input
                                type="number"
                                value={formData.areaValue || ""}
                                onChange={(e) => handleChange("areaValue", e.target.value)}
                                placeholder="Area value"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50 [appearance:textfield] [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Unit</Label>
                              <Select
                                value={formData.areaUnit || "hectare"}
                                onValueChange={(value) => handleChange("areaUnit", value)}
                                disabled={viewMode}
                              >
                                <SelectTrigger
                                  className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                                >
                                  <SelectValue />
                                </SelectTrigger>

                                <SelectContent className="bg-white">
                                  <SelectItem value="hectare">Hectare</SelectItem>
                                  <SelectItem value="acres">Acres</SelectItem>
                                  <SelectItem value="cents">Cents</SelectItem>
                                </SelectContent>
                              </Select>

                            </div>
                          </div>
                        </div>

                        {/* Area Calculation Indicator */}
                        {/* {formData.areaValue && formData.areaUnit && (
                          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                            <div className="flex items-center justify-between">
                              <div className="text-sm">
                                <span className="font-medium text-blue-800">Calculated Area:</span>
                                <span className="ml-2 text-blue-700">
                                  {calculateAreaInCents().toFixed(3)} cents
                                </span>
                              </div>
                              <div className="text-xs text-blue-600">
                                ✓ Auto-mapped to site areas
                              </div>
                            </div>
                          </div>
                        )} */}

                        {/* 2️⃣ Channel */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> Channel </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Width (meters)</Label>
                              <Input
                                type="number"
                                value={formData.channelWidth || ""}
                                onChange={(e) => handleChange("channelWidth", e.target.value)}
                                placeholder="Width in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Manual Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.channelLength || ""}
                                onChange={(e) => handleChange("channelLength", e.target.value)}
                                placeholder="Manual length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">In Between Site (meters)</Label>
                              <Input
                                type="number"
                                value={formData.channelInBetween || ""}
                                onChange={(e) => handleChange("channelInBetween", e.target.value)}
                                placeholder="In between site in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.channelNearBoundary || ""}
                                onChange={(e) => handleChange("channelNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3️⃣ Gas Line */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> Gas Line </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Width (meters)</Label>
                              <Input
                                type="number"
                                value={formData.gasLineWidth || ""}
                                onChange={(e) => handleChange("gasLineWidth", e.target.value)}
                                placeholder="Width in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.gasLineLength || ""}
                                onChange={(e) => handleChange("gasLineLength", e.target.value)}
                                placeholder="Length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">In Between Site (meters)</Label>
                              <Input
                                type="number"
                                value={formData.gasLineInBetween || ""}
                                onChange={(e) => handleChange("gasLineInBetween", e.target.value)}
                                placeholder="In between site in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.gasLineNearBoundary || ""}
                                onChange={(e) => handleChange("gasLineNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 4️⃣ HT Tower Line */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> HT Tower Line </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Width (meters)</Label>
                              <Input
                                type="number"
                                value={formData.htTowerLineWidth || ""}
                                onChange={(e) => handleChange("htTowerLineWidth", e.target.value)}
                                placeholder="Width in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Manual Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.htTowerLineLength || ""}
                                onChange={(e) => handleChange("htTowerLineLength", e.target.value)}
                                placeholder="Manual length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">In Between Site (meters)</Label>
                              <Input
                                type="number"
                                value={formData.htTowerLineInBetween || ""}
                                onChange={(e) => handleChange("htTowerLineInBetween", e.target.value)}
                                placeholder="In between site in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.htTowerLineNearBoundary || ""}
                                onChange={(e) => handleChange("htTowerLineNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 5️⃣ River */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> River </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.riverLength || ""}
                                onChange={(e) => handleChange("riverLength", e.target.value)}
                                placeholder="Length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.riverNearBoundary || ""}
                                onChange={(e) => handleChange("riverNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 6️⃣ Lake */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> Lake </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.lakeLength || ""}
                                onChange={(e) => handleChange("lakeLength", e.target.value)}
                                placeholder="Length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.lakeNearBoundary || ""}
                                onChange={(e) => handleChange("lakeNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 7️⃣ Railway Boundary */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> Railway Boundary </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.railwayBoundaryLength || ""}
                                onChange={(e) => handleChange("railwayBoundaryLength", e.target.value)}
                                placeholder="Length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.railwayBoundaryNearBoundary || ""}
                                onChange={(e) => handleChange("railwayBoundaryNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 8️⃣ Burial Ground */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> Burial Ground </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.burialGroundLength || ""}
                                onChange={(e) => handleChange("burialGroundLength", e.target.value)}
                                placeholder="Length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.burialGroundNearBoundary || ""}
                                onChange={(e) => handleChange("burialGroundNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 9️⃣ State / National Highway */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> State / National Highway </Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-gray-600">Length (meters)</Label>
                              <Input
                                type="number"
                                value={formData.highwayLength || ""}
                                onChange={(e) => handleChange("highwayLength", e.target.value)}
                                placeholder="Length in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
                              <Input
                                type="number"
                                value={formData.highwayNearBoundary || ""}
                                onChange={(e) => handleChange("highwayNearBoundary", e.target.value)}
                                placeholder="Nearby boundary in meters"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 🔟 Road Area */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700">Road Area </Label>
                          <div className="grid grid-cols-2 gap-2">
                            {data && (
                              <div>
                                <Label className="text-xs text-gray-600">Site Area (cents)</Label>
                                <Input
                                  type="number"
                                  value={formData.roadSiteArea || ""}
                                  onChange={(e) => handleChange("roadSiteArea", e.target.value)}
                                  placeholder="Site area in cents"
                                  disabled={true}
                                  className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                                />
                              </div>
                            )}
                            <div>
                              <Label className="text-xs text-gray-600">Manual Road Area (cents)</Label>
                              <Input
                                type="number"
                                value={formData.manualRoadArea || ""}
                                onChange={(e) => handleChange("manualRoadArea", e.target.value)}
                                placeholder="Manual road area in cents"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 1️⃣1️⃣ OSR */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> OSR</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {data && (
                              <div>
                                <Label className="text-xs text-gray-600">Site Area(cents)</Label>
                                <Input
                                  type="number"
                                  value={formData.osrSiteArea || ""}
                                  readOnly
                                  placeholder="Auto-calculated"
                                  className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-100 cursor-not-allowed"}
                                />
                              </div>
                            )}
                            <div>
                              <Label className="text-xs text-gray-600">Manual Road Area</Label>
                              <Input
                                type="number"
                                value={formData.osrManualRoadArea || ""}
                                onChange={(e) => handleChange("osrManualRoadArea", e.target.value)}
                                placeholder="Manual road area"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Percentage(%)</Label>
                              <Input
                                type="number"
                                value={formData.osrPercentage || "10"}
                                readOnly
                                placeholder="10"
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-100 cursor-not-allowed"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 1️⃣2️⃣ TNEB */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700"> TNEB </Label>
                          <div className="grid grid-cols-3 gap-2">
                            {data && (
                              <div>
                                <Label className="text-xs text-gray-600">Site Area(cents)</Label>
                                <Input
                                  type="number"
                                  value={formData.tnebSiteArea || ""}
                                  readOnly
                                  placeholder="Auto-calculated"
                                  className="bg-gray-100 cursor-not-allowed"
                                />
                              </div>
                            )}
                            <div>
                              <Label className="text-xs text-gray-600">Manual Road Area</Label>
                              <Input
                                type="number"
                                value={formData.tnebManualRoadArea || ""}
                                onChange={(e) => handleChange("tnebManualRoadArea", e.target.value)}
                                placeholder="Manual road area"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Percentage(%)</Label>
                              <Input
                                type="number"
                                value={formData.tnebPercentage || "0.5"}
                                readOnly
                                placeholder="0.5"
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-100 cursor-not-allowed"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 1️⃣3️⃣ Local Body Deduction */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700">Local Body Deduction </Label>
                          <div className="grid grid-cols-3 gap-2">
                            {data && (
                              <div>
                                <Label className="text-xs text-gray-600">Site Area</Label>
                                <Input
                                  type="number"
                                  value={formData.localBodySiteArea || ""}
                                  readOnly
                                  placeholder="Auto-calculated"
                                  className="bg-gray-100 cursor-not-allowed"
                                />
                              </div>
                            )}
                            <div>
                              <Label className="text-xs text-gray-600">Manual Road Area</Label>
                              <Input
                                type="number"
                                value={formData.localBodyManualRoadArea || ""}
                                onChange={(e) => handleChange("localBodyManualRoadArea", e.target.value)}
                                placeholder="Manual road area"
                                disabled={viewMode}
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-gray-600">Percentage(%)</Label>
                              <Input
                                type="number"
                                value={formData.localBodyPercentage || "0.5"}
                                readOnly
                                placeholder="0.5"
                                className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-100 cursor-not-allowed"}
                              />
                            </div>
                          </div>
                        </div>

                        {/* YIELD RESULTS - Visible only after calculation */}
                        {yieldResult && yieldResult.yieldArea !== undefined && (
                          <div className="space-y-3 p-4 bg-green-50 border border-green-200 rounded-md">
                            <Label className="text-sm font-medium text-green-800">Yield Calculation Results</Label>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-xs text-green-600">Yield Area (cents)</Label>
                                <div className="p-2 bg-white border border-green-300 rounded text-sm font-medium text-green-800">
                                  {yieldResult.yieldArea ? yieldResult.yieldArea.toFixed(2) : "0.00"}
                                </div>
                              </div>
                              <div>
                                <Label className="text-xs text-green-600">Yield Percentage (%)</Label>
                                <div className="p-2 bg-white border border-green-300 rounded text-sm font-medium text-green-800">
                                  {yieldResult.yieldPercentage ? (yieldResult.yieldPercentage * 100).toFixed(2) : "0.00"}%
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* CALCULATE YIELD BUTTON */}
                        {!viewMode && (
                          <div>
                            <Button
                              onClick={handleCalculateYield}
                              variant="outline"
                              size="sm"
                              className="w-full bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                            >
                              Calculate Yield
                            </Button>
                          </div>
                        )}
                      </div>
                    )}</CardContent>
                </Card>
              </div>
            </div>
            {/* ===== TWO COLUMN ROW END ===== */}
            {!viewMode && (
              <div className="flex justify-start gap-4 pb-8">
                <Button variant="outline" size="lg" onClick={onClose} className="bg-white border-gray-300" disabled={formLoading.submit}>
                  Cancel
                </Button>
                <Button size="lg" onClick={handleSubmit} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 shadow-lg" disabled={formLoading.submit}>
                  {formLoading.submit ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {data ? "Updating..." : "Submitting..."}
                    </div>
                  ) : (
                    <>{data ? "Update Lead" : "Submit Lead"}</>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div >
      )
      }
    </>
  );
}


// Export a component for rendering full-width cards separately
export function LeadsFullWidthCards({ data = null, viewMode = false, formData, handleChange, errors }) {
  return (
    <>
      {/* Competitor Analysis Card */}
      <Card className="border-0 shadow-md bg-white mt-2">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">Competitor Analysis</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Developer Name</Label>
            {viewMode ? (
              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                {formData.competitorDeveloperName || "-"}
              </div>
            ) : (
              <Input value={formData.competitorDeveloperName} onChange={(e) => handleChange("competitorDeveloperName", e.target.value)} />
            )}
          </div>
          {/* Add all other competitor fields here - this is a simplified version */}
          <div className="text-gray-500 text-center py-4 col-span-3">
            Additional competitor analysis fields would be implemented here
          </div>
        </CardContent>
      </Card>

      {/* Site Visit Checklist Card */}
      <Card className="border-0 shadow-md bg-white mt-8">
        <CardHeader className="pb-4 border-b">
          <CardTitle className="flex items-center gap-2 text-xl text-gray-800">
            <CheckCircle2 className="text-green-600" />
            Site Visit Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-gray-500 text-center py-8">
            Site Visit Checklist functionality would be implemented here
          </div>
        </CardContent>
      </Card>

      {/* Notes & Calls Card */}
      <Card className="border-0 shadow-md bg-white mt-8 mb-8">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">Notes & Calls</CardTitle>
          <CardDescription>Additional notes and call history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-gray-500 text-center py-8">
            Notes & Calls functionality would be implemented here
          </div>
        </CardContent>
      </Card>
    </>
  )
} 