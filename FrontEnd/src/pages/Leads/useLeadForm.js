// Custom hook for lead form state and logic
import { useState, useEffect, useCallback } from "react"

export function useLeadForm(data, calls, viewMode, editableFields, validateLeadForm) {
  const [formData, setFormData] = useState({
    leadType: "mediator",
    isApprovedLead: false,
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
    transactionType: "",
    rate: "",
    rateUnit: "per sq.ft",
    builderShare: "",
    refundable: "",
    nonRefundable: "",
    landmark: "",
    frontage: "",
    frontageUnit: "feet",
    roadWidth: "",
    roadWidthUnit: "feet",
    sspde: "No",
    leadStatus: "Warm",
    remark: "",
    lead_stage: "Enquired",
    yield: "",
    competitorAnalysis: [],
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
    checkAirportExpansion: false,
    checkRoadExpansion: false,
    checkSchool: false,
    checkMalls: false,
    checkITParks: false,
    checkHospitals: false,
    checkFarmLand: false,
    checkLandCleaning: false,
    checkSubDivision: false,
    checkSoilTest: false,
    checkWaterList: false,
    checkFMBSketch: false,
    fileFMBSketch: null,
    checkPattaChitta: false,
    filePattaChitta: null,
    otherDocumentation: [],
    currentRole: "",
    assignedTo: "tele_caller",
    assignToUser: "",
    inquiredBy: "",
    L1_Qualification: "",
    directorSVStatus: "",
    callDate: "",
    callTime: "",
    callNotes: "",
    leadCategory: "",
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
    // Add lision stage fields
    lision_stage: "",
    lision_message: ""
  })

  const [originalData, setOriginalData] = useState(null)
  const [originalLeadStage, setOriginalLeadStage] = useState("")
  const [errors, setErrors] = useState({})
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isHydrating, setIsHydrating] = useState(false)

  // Reset form when no data (new lead)
  useEffect(() => {
    if (!data) {
      setFormData({
        leadType: "mediator",
        isApprovedLead: false,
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
        transactionType: "",
        rate: "",
        rateUnit: "per sq.ft",
        builderShare: "",
        refundable: "",
        nonRefundable: "",
        landmark: "",
        frontage: "",
        frontageUnit: "feet",
        roadWidth: "",
        roadWidthUnit: "feet",
        sspde: "No",
        leadStatus: "Warm",
        remark: "",
        lead_stage: "Enquired",
        yield: "",
        competitorAnalysis: [],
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
        checkAirportExpansion: false,
        checkRoadExpansion: false,
        checkSchool: false,
        checkMalls: false,
        checkITParks: false,
        checkHospitals: false,
        checkFarmLand: false,
        checkLandCleaning: false,
        checkSubDivision: false,
        checkSoilTest: false,
        checkWaterList: false,
        checkFMBSketch: false,
        fileFMBSketch: null,
        checkPattaChitta: false,
        filePattaChitta: null,
        currentRole: "",
        assignedTo: "",
        assignToUser: "",
        inquiredBy: "",
        L1_Qualification: "",
        directorSVStatus: "",
        callDate: "",
        callTime: "",
        callNotes: "",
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
        // Add lision stage fields
        lision_stage: "",
        lision_message: ""
      })
      setOriginalData(null)
      setOriginalLeadStage("")
      setHasUnsavedChanges(false)
    }
  }, [data])

  const isFieldEditable = (fieldName) => {
    if (viewMode) return false;
    if (editableFields === null) return true;
    return editableFields.includes(fieldName);
  };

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
  }, [formData.areaValue, formData.areaUnit]);

  const isOSREligible = useCallback((areaValue, areaUnit) => {
    if (!areaValue || !areaUnit) return false;

    const value = parseFloat(areaValue);
    if (isNaN(value) || value <= 0) return false;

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

    return areaInCents > 247.11;
  }, []);

  const populateSiteAreas = useCallback(() => {
    const areaInCents = calculateAreaInCents();

    if (areaInCents > 0) {
      const siteAreaUpdates = {
        roadSiteArea: areaInCents.toString(),
        osrSiteArea: areaInCents.toString(),
        tnebSiteArea: areaInCents.toString(),
        localBodySiteArea: areaInCents.toString()
      };

      setFormData(prev => ({ ...prev, ...siteAreaUpdates }));
      return siteAreaUpdates;
    }
    return {};
  }, [calculateAreaInCents]);

  const handleChange = useCallback((key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }))

    // Clear error for this field if it exists
    setErrors(prev => {
      if (prev[key]) {
        const newErrors = { ...prev }
        delete newErrors[key]
        return newErrors
      }
      return prev
    })

    // Handle area-related fields to populate site areas
    if (key === 'areaValue' || key === 'areaUnit') {
      const areaInCents = calculateAreaInCents();
      if (areaInCents > 0) {
        const siteAreaUpdates = {
          roadSiteArea: areaInCents.toString(),
          osrSiteArea: areaInCents.toString(),
          tnebSiteArea: areaInCents.toString(),
          localBodySiteArea: areaInCents.toString()
        };
        setFormData(prev => ({ ...prev, ...siteAreaUpdates }));
      }
    }
  }, [calculateAreaInCents])

  const handleMultipleChanges = (changes) => {
    const newFormData = { ...formData, ...changes };
    setFormData(newFormData);
    if (!isHydrating) {
      setHasUnsavedChanges(true);
    }

    // Auto-save draft (debounced) - commented out until saveFormDraft is implemented
    // if (!viewMode && !data) {
    //   clearTimeout(window.formDraftTimeout);
    //   window.formDraftTimeout = setTimeout(() => {
    //     setHasUnsavedChanges(true);
    //     // saveFormDraft(newFormData);
    //   }, 1000);
    // }
  };

  const handleCheckboxChange = (key, checked) => {
    // Special handling for document checkboxes - don't clear files when unchecking
    if (key === 'checkFMBSketch' && !checked) {
      // When unchecking FMB Sketch, also clear the file
      const newFormData = { ...formData, [key]: checked, fileFMBSketch: null };
      setFormData(newFormData);
      if (!isHydrating) {
        setHasUnsavedChanges(true);
      }
    } else if (key === 'checkPattaChitta' && !checked) {
      // When unchecking Patta/Chitta, also clear the file
      const newFormData = { ...formData, [key]: checked, filePattaChitta: null };
      setFormData(newFormData);
      if (!isHydrating) {
        setHasUnsavedChanges(true);
      }
    } else {
      // Normal checkbox handling
      const newFormData = { ...formData, [key]: checked };
      setFormData(newFormData);
      if (!isHydrating) {
        setHasUnsavedChanges(true);
      }
    }
  };

  const handleCallChange = (field, value) => {
    setFormData(prev => {
      const updatedCalls = prev.calls ? [...prev.calls] : [];

      if (updatedCalls.length > 0) {
        updatedCalls[0] = { ...updatedCalls[0], [field]: value };
      } else {
        updatedCalls.push({ [field]: value });
      }

      const updatedFormData = {
        ...prev,
        calls: updatedCalls,
        callNotes: field === 'note' ? value : prev.callNotes,
        callDate: field === 'callDate' ? value : prev.callDate,
        callTime: field === 'callTime' ? value : prev.callTime
      };

      // Validate call-related fields
      if (field === 'note' || field === 'callDate' || field === 'callTime') {
        const validationErrors = validateLeadForm(updatedFormData);
        setErrors(validationErrors);
      }

      return updatedFormData;
    });
    
    if (!isHydrating) {
      setHasUnsavedChanges(true);
    }
  };

  const handleFileChange = (key, file) => {
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf']
      if (!validTypes.includes(file.type)) {
        // Import toast at the top of the file if not already imported
        // toast.error('Invalid file type. Please upload a JPG, PNG, or PDF file.')
        return
      }

      const maxSize = 2 * 1024 * 1024 // Match backend limit of 2MB
      if (file.size > maxSize) {
        // toast.error('File size too large. Maximum size is 2MB.')
        return
      }

      // Automatically check the corresponding checkbox when a file is selected
      if (key === 'fileFMBSketch') {
        setFormData((prev) => ({ ...prev, [key]: file, checkFMBSketch: true }))
      } else if (key === 'filePattaChitta') {
        setFormData((prev) => ({ ...prev, [key]: file, checkPattaChitta: true }))
      } else {
        setFormData((prev) => ({ ...prev, [key]: file || null }))
      }

      // toast.success(`${key === 'fileFMBSketch' ? 'FMB Sketch' : 'Patta/Chitta'} file selected: ${file.name}`, {
      //   duration: 2000
      // })
    } else {
      // If file is cleared, uncheck the corresponding checkbox
      if (key === 'fileFMBSketch') {
        setFormData((prev) => ({ ...prev, [key]: null, checkFMBSketch: false }))
      } else if (key === 'filePattaChitta') {
        setFormData((prev) => ({ ...prev, [key]: null, checkPattaChitta: false }))
      } else {
        setFormData((prev) => ({ ...prev, [key]: null }))
      }
    }
  }

  const handleMultipleFileChange = (key, files) => {
    if (files && files.length > 0) {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf']
      const maxSize = 2 * 1024 * 1024 // Match backend limit of 2MB

      // Validate all files
      const validFiles = Array.from(files).filter(file => {
        if (!validTypes.includes(file.type)) {
          // toast.error(`Invalid file type: ${file.name}. Please upload JPG, PNG, or PDF files.`)
          return false
        }
        if (file.size > maxSize) {
          // toast.error(`File too large: ${file.name}. Maximum size is 2MB.`)
          return false
        }
        return true
      })

      if (validFiles.length === 0) return

      // Append new files to existing array
      setFormData((prev) => {
        const existingFiles = prev[key] || []
        return { ...prev, [key]: [...existingFiles, ...validFiles] }
      })
    }
  }

  const handleRemoveFile = (key, index, isExistingFile = false, filePath = null) => {
    if (isExistingFile && filePath) {
      // For existing files from backend, store the file path to remove
      setFormData((prev) => {
        const filesToRemove = prev[`${key}ToRemove`] || []
        return { ...prev, [`${key}ToRemove`]: [...filesToRemove, filePath] }
      })
    } else {
      // For newly uploaded files in formData
      setFormData((prev) => {
        const existingFiles = prev[key] || []
        const newFiles = existingFiles.filter((_, i) => i !== index)
        return { ...prev, [key]: newFiles }
      })
    }
  }

  const calculateSiteAreasForPayload = useCallback(() => {
    const currentAreaValue = formData.areaValue;
    const currentAreaUnit = formData.areaUnit;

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

    if (areaInCents > 0) {
      const siteAreaUpdates = {
        roadSiteArea: areaInCents.toString(),
        osrSiteArea: areaInCents.toString(),
        tnebSiteArea: areaInCents.toString(),
        localBodySiteArea: areaInCents.toString()
      };

      const updatedFormData = { ...formData, ...siteAreaUpdates };
      return updatedFormData;
    }

    return formData;
  }, [formData]);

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

    ;["extent", "fsi", "asp", "revenue", "rate", "builderShare"].forEach((k) => {
      const v = dataToValidate[k]
      if (v && isNaN(parseFloat(v))) nextErrors[k] = `${k} must be a number`
    })

    const validateFile = (fileKey, file) => {
      if (!file) return ""
      const maxSize = 2 * 1024 * 1024 // Match backend limit of 2MB
      const allowed = ["image/jpeg", "image/jpg", "image/png"]
      if (file.size > maxSize) return "File size must be less than 2MB"
      if (!allowed.includes(file.type)) return "Invalid file type. Only JPG/PNG images are allowed"
      return ""
    }

    // Check if it's an edit operation (has existing data)
    const isEdit = Boolean(dataToValidate._id || originalData);
    
    // For FMB Sketch validation
    if (dataToValidate.checkFMBSketch) {
      const hasNewFile = Boolean(dataToValidate.fileFMBSketch);
      const hasExistingFile = Boolean(dataToValidate.checkListPage?.[0]?.fmbSketchPath || originalData?.checkListPage?.[0]?.fmbSketchPath);
      
      if (!hasNewFile && !hasExistingFile) {
        nextErrors.fileFMBSketch = "FMB Sketch file is required when checkbox is checked";
      } else if (hasNewFile) {
        const msg = validateFile("fileFMBSketch", dataToValidate.fileFMBSketch);
        if (msg) nextErrors.fileFMBSketch = msg;
      }
    }

    // For Patta/Chitta validation
    if (dataToValidate.checkPattaChitta) {
      const hasNewFile = Boolean(dataToValidate.filePattaChitta);
      const hasExistingFile = Boolean(dataToValidate.checkListPage?.[0]?.pattaChittaPath || originalData?.checkListPage?.[0]?.pattaChittaPath);
      
      if (!hasNewFile && !hasExistingFile) {
        nextErrors.filePattaChitta = "Patta/Chitta file is required when checkbox is checked";
      } else if (hasNewFile) {
        const msg = validateFile("filePattaChitta", dataToValidate.filePattaChitta);
        if (msg) nextErrors.filePattaChitta = msg;
      }
    }

    // const callNotesValue = dataToValidate.callNotes || (dataToValidate.calls?.[0]?.note) || "";
    // if (callNotesValue.trim()) {
    //   const callDateValue = dataToValidate.callDate || (dataToValidate.calls?.[0]?.callDate) || "";
    //   const callTimeValue = dataToValidate.callTime || (dataToValidate.calls?.[0]?.callTime) || "";
      
    //   if (!callDateValue) {
    //     nextErrors.callDate = "Call date is required when call notes are entered";
    //   }
    //   if (!callTimeValue) {
    //     nextErrors.callTime = "Call time is required when call notes are entered";
    //   }
    // }

    return nextErrors
  }

  useEffect(() => {
    if (!data) return

    setIsHydrating(true); // Start hydration

    const firstCompetitor = Array.isArray(data.competitorAnalysis) ? data.competitorAnalysis[0] : null
    const firstChecklist = Array.isArray(data.checkListPage) ? data.checkListPage[0] : null

    // Logic to find latest call - preserve original calls array reference to prevent false change detection
    const propCalls = calls && calls.length > 0 ? calls : (data.calls || []);

    // Only update calls if they're actually different, not just during re-render
    let safeCalls;
    if (formData.calls && formData.calls.length === propCalls.length) {
      // Check if calls are actually the same content-wise
      const callsEqual = formData.calls.every((call, index) => {
        const propCall = propCalls[index];
        return call._id === propCall._id && 
               call.note === propCall.note && 
               call.created_at === propCall.created_at;
      });
      safeCalls = callsEqual ? formData.calls : propCalls;
    } else {
      safeCalls = propCalls;
    }
    
    const latestCall = safeCalls.length > 0 ? safeCalls[0] : null;

    const hydratedData = {
      ...data,
      Area: data.area || "",
      leadType: data.leadType || data.lead_type || "mediator",
      leadStatus: data.lead_status || "",
      lead_stage: data.lead_stage || "Enquired",
      mediatorId: data.mediatorId || "",
      inquiredBy: data.inquiredBy || "",
      L1_Qualification: data.L1_Qualification || "",
      directorSVStatus: data.directorSVStatus || "",
      leadCategory: data.leadCategory || "",
      // callDate: latestCall ? new Date(latestCall.created_at || latestCall.createdAt).toISOString().slice(0, 10) : (data.callDate || ""),
      // callTime: latestCall ? new Date(latestCall.created_at || latestCall.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : (data.callTime || ""),
      // callNotes: latestCall ? latestCall.note : (data.callNotes || ""),
      calls: safeCalls,
      areaValue: (data.yieldCalculation?.area?.value ?? data.areaValue)?.toString() ?? "",
      areaUnit: data.yieldCalculation?.area?.unit ?? data.areaUnit ?? "hectare",
      propertyType: data.propertyType || "",
      fsi: data.fsi || "",
      asp: data.asp || "",
      revenue: data.revenue || "",
      transactionType: data.transactionType || "",
      rate: data.rate?.split(' ')[0] || data.rate || "",
      rateUnit: data.rateUnit || data.rate?.split(' ')[1] || "per sq.ft",
      builderShare: data.builderShare || "",
      refundable: data.refundable || "",
      nonRefundable: data.nonRefundable || "",
      landmark: data.landmark || "",
      frontage: data.frontage?.split(' ')[0] || data.frontage || "",
      frontageUnit: data.frontageUnit || data.frontage?.split(' ')[1] || "feet",
      roadWidth: data.roadWidth?.split(' ')[0] || data.roadWidth || "",
      roadWidthUnit: data.roadWidthUnit || data.roadWidth?.split(' ')[1] || "feet",
      sspde: data.sspde || "No",
      competitorAnalysis: Array.isArray(data.competitorAnalysis) ? data.competitorAnalysis : [],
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
      checkAirportExpansion: (firstChecklist?.airportExpansion || "").toLowerCase() === "yes",
      checkRoadExpansion: (firstChecklist?.roadExpansion || "").toLowerCase() === "yes",
      checkSchool: (firstChecklist?.school || "").toLowerCase() === "yes",
      checkMalls: (firstChecklist?.malls || "").toLowerCase() === "yes",
      checkITParks: (firstChecklist?.itParks || "").toLowerCase() === "yes",
      checkHospitals: (firstChecklist?.hospitals || "").toLowerCase() === "yes",
      checkFarmLand: (firstChecklist?.farmLand || "").toLowerCase() === "yes",
      checkLandCleaning: (firstChecklist?.landCleaning || "").toLowerCase() === "yes",
      checkSubDivision: (firstChecklist?.subDivision || "").toLowerCase() === "yes",
      checkSoilTest: (firstChecklist?.soilTest || "").toLowerCase() === "yes",
      checkWaterList: (firstChecklist?.waterList || "").toLowerCase() === "yes",
      checkFMBSketch: !!(firstChecklist?.fmbSketchPath),
      checkPattaChitta: !!(firstChecklist?.pattaChittaPath),
      otherDocumentation: firstChecklist?.otherDocumentation || [],
      channelWidth: (data.yieldCalculation?.inputs?.channel?.width ?? 0).toString(),
      channelLength: (data.yieldCalculation?.inputs?.channel?.mannualLength ?? data.yieldCalculation?.inputs?.channel?.length ?? 0).toString(),
      channelInBetween: (data.yieldCalculation?.inputs?.channel?.inBetweenSite ?? data.yieldCalculation?.inputs?.channel?.inBetween ?? 0).toString(),
      channelNearBoundary: (data.yieldCalculation?.inputs?.channel?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.channel?.nearBoundary ?? 0).toString(),
      gasLineWidth: (data.yieldCalculation?.inputs?.gasLine?.width ?? 0).toString(),
      gasLineLength: (data.yieldCalculation?.inputs?.gasLine?.length ?? 0).toString(),
      gasLineInBetween: (data.yieldCalculation?.inputs?.gasLine?.inBetweenSite ?? data.yieldCalculation?.inputs?.gasLine?.inBetween ?? 0).toString(),
      gasLineNearBoundary: (data.yieldCalculation?.inputs?.gasLine?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.gasLine?.nearBoundary ?? 0).toString(),
      htTowerLineWidth: (data.yieldCalculation?.inputs?.htTowerLine?.width ?? 0).toString(),
      htTowerLineLength: (data.yieldCalculation?.inputs?.htTowerLine?.manualLength ?? data.yieldCalculation?.inputs?.htTowerLine?.length ?? 0).toString(),
      htTowerLineInBetween: (data.yieldCalculation?.inputs?.htTowerLine?.inBetweenSite ?? data.yieldCalculation?.inputs?.htTowerLine?.inBetween ?? 0).toString(),
      htTowerLineNearBoundary: (data.yieldCalculation?.inputs?.htTowerLine?.nearBySiteBoundary ?? data.yieldCalculation?.inputs?.htTowerLine?.nearBoundary ?? 0).toString(),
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
      // Add lision stage fields
      lision_stage: data.lision_stage || "",
      lision_message: data.lision_message || "",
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
      yield: data.yieldCalculation?.yieldPercentage ? (data.yieldCalculation.yieldPercentage * 100).toFixed(2) : "",
      assignedTo: (() => {
        if (Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
          return data.assignedTo[0].role || "";
        }
        return "";
      })(),
      // assignToUser: (() => {
      //   if (Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
      //     return data.assignedTo[0].user_id || "";
      //   }
      //   return "";
      // })(),
      currentRole: (() => {
        if (data.assignedTo && Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
          const leadCurrentRole = data.assignedTo[0].role;
          return leadCurrentRole || "";
        }
        return data.currentRole || "";
      })(),
    }

    setFormData((prev) => ({ ...prev, ...hydratedData }))
    setOriginalData(JSON.parse(JSON.stringify(hydratedData)))
    setOriginalLeadStage(data.lead_stage || "Enquired")

    setIsHydrating(false); // End hydration

  }, [data?._id, calls?.length, calls?.[0]?._id, calls?.[0]?.updatedAt])

  useEffect(() => {

    if (isHydrating) return
    if (!data) return

    const locked = originalLeadStage === "Approved" || originalLeadStage === "Purchased"

    if (formData.isApprovedLead !== locked) {
      setFormData((prev) => ({ ...prev, isApprovedLead: locked }))
    }

    if (locked && formData.lead_stage !== "Purchased") {
      setFormData((prev) => ({ ...prev, lead_stage: "Purchased", isApprovedLead: true }))
    }
  }, [data, isHydrating, originalLeadStage])

  return {
    formData,
    setFormData,
    originalData,
    setOriginalData,
    originalLeadStage,
    errors,
    setErrors,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    isSubmitting,
    setIsSubmitting,
    isHydrating,
    handleChange,
    handleMultipleChanges,
    handleCheckboxChange,
    handleCallChange,
    handleFileChange,
    handleMultipleFileChange,
    handleRemoveFile,
    validateForm,
    isFieldEditable,
    calculateAreaInCents,
    populateSiteAreas,
    calculateSiteAreasForPayload,
    isOSREligible
  }
}
