// Main Leads component - orchestrates all sub-components
import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useMediators } from "../../context/MediatorsContext.jsx"
import { useUsers } from "../../context/UsersContext.jsx"
import { useMaster } from "../../context/Mastercontext.jsx"
import { useLeads } from "../../context/LeadsContext.jsx"
import { useYield } from "../../context/YieldContext.jsx"
import { ChevronLeft, AlertCircle } from "lucide-react"
import LeadStepper from "@/components/ui/LeadStepper"
import toast from "react-hot-toast"
import { BasicInformationCard } from "./BasicInformationCard"
import { CompetitorAnalysisCard } from "./CompetitorAnalysisCard"
import { SiteVisitChecklistCard } from "./SiteVisitChecklistCard"
import { NotesAndCallsCard } from "./NotesAndCallsCard"
import { YieldCalculationCard } from "./YieldCalculationCard"
import { CallHistoryCard } from "./CallHistoryCard"
import { useLeadForm } from "./useLeadForm"
import { useLeadRoles } from "./useLeadRoles"
import { getTheme } from "@/utils/authStorage";
export default function Leads({ data = null, onSubmit, onClose, viewMode = false, currentStep, onStepChange, editableFields = null, stepperOnly = false, hideStepper = false, calls = [], refreshCalls }) {
  const { mediators, loading: mediatorsLoading, fetched: mediatorsFetched, fetchMediators, getMediatorByPhone } = useMediators()
  const [mediatorFetchLoading, setMediatorFetchLoading] = useState(false)
  const { users, loading: usersLoading, fetchUsers } = useUsers()
  const { masters, loading: stagesLoading, fetchStages, fetchPropertyTypes, fetchSourceCategories, fetchSources, fetchTransactionTypes, fetchNotesCategories, fetchLocations } = useMaster()
  const { formError, formLoading, clearFormError, getCurrentUserRole, getCurrentUserInfo, setFormError, transformLeadPayload, submitLeadForm, validateLeadForm } = useLeads()
  const { yieldResult, calculateYieldPercentage, updateYieldData, updateNestedYieldData } = useYield()

  const {
    formData,
    setFormData,
    originalData,
    setOriginalData,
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
  } = useLeadForm(data, calls, viewMode, editableFields, validateLeadForm)

  const {
    STATIC_ROLES,
    roleHierarchy,
    getFilteredStaticRoles,
    canSelectRole,
    canViewSection,
    canViewField
  } = useLeadRoles()

  const [currentStage, setCurrentStage] = useState("tele_caller");
  const [stepperStageName, setStepperStageName] = useState(() => getCurrentUserRole() || 'tele_caller');
 const theme = getTheme();
  const stepperStageNameRef = useRef(stepperStageName);

  useEffect(() => {
    stepperStageNameRef.current = stepperStageName;
  }, [stepperStageName]);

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

  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([fetchStages(), fetchPropertyTypes(), fetchSourceCategories(), fetchSources(), fetchTransactionTypes(), fetchNotesCategories(), fetchLocations()])

        if (!mediatorsFetched && !mediatorsLoading && !mediators.length) {
          try {
            await fetchMediators()
          } catch (err) {
            console.error('Failed to load mediators:', err)
            toast.error('Failed to load mediators. Some features may be limited.')
          }
        }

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
      }
    };

    loadData()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (data && data.assignedTo) {
        const assignedRole = Array.isArray(data.assignedTo) && data.assignedTo.length > 0 
          ? data.assignedTo[0].role 
          : data.assignedTo || "tele_caller";
        setCurrentStage(assignedRole);
        setStepperStageName(assignedRole);
      } else {
        const currentUserRole = getCurrentUserRole();
        const initialRole = formData.assignedTo || currentUserRole;
        setCurrentStage(initialRole);
        setStepperStageName(initialRole);
        
        if (onStepChange) {
          const roleToStepMap = {
            'tele_caller': 1,
            'land_executive': 2,
            'analytics_team': 3,
            'feasibility_team': 4,
            'field_study': 5,
            'l1_md': 6,
            'cmo_cro': 7,
            'legal': 8,
            'liaison': 9,
            'finance': 10,
            'management': 11,
            'admin': 12
          };
          const stepNumber = roleToStepMap[initialRole];
          if (stepNumber) {
            onStepChange(stepNumber);
          }
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [data, formData.assignedTo, onStepChange]);

  useEffect(() => {
    if (formData.assignedTo && onStepChange) {
      const roleToStepMap = {
        'tele_caller': 1,
        'land_executive': 2,
        'feasibility_team': 3,
        'field_study': 4,
        'l1_md': 5,
        'cmo_cro': 6,
        'legal': 7,
        'liaison': 8,
        'finance': 9,
        'management': 10
      }

      const stepNumber = roleToStepMap[formData.assignedTo]
      if (stepNumber) {
        setCurrentStage(formData.assignedTo);
        setStepperStageName(formData.assignedTo);
        
        setTimeout(() => {
          onStepChange(stepNumber);
        }, 10);
      }
    }
  }, [formData.assignedTo, onStepChange]);

  const handleLocationChange = (value) => {
    setFormData((prev) => ({ ...prev, location: value, zone: "", area: "" }))
    // Clear location error when value is selected
    if (errors.location) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.location
        return newErrors
      })
    }
  }

  const handleZoneChange = (value) => {
    setFormData((prev) => ({ ...prev, zone: value, area: "" }))
    // Clear zone error when value is selected
    if (errors.zone) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.zone
        return newErrors
      })
    }
  }

  const handleContactNumberChange = async (key, value) => {
    handleChange(key, value);
    
    const currentLeadType = formData.leadType;
    
    // Clear mediator not found error whenever user changes the contact number
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.mediatorNotFound;
      return newErrors;
    });
    
    if (key === 'contactNumber' && currentLeadType === 'mediator') {
      // Use the value directly since we're now working with 10-digit numbers only
      let phoneNumberForSearch = value;
      
      // Only search if we have exactly 10 digits
      if (phoneNumberForSearch.length === 10) {
        try {
          setMediatorFetchLoading(true);
          const mediator = await getMediatorByPhone(phoneNumberForSearch);
          
          if (mediator && mediator.data) {
            // Preserve contact number while updating mediator info
            handleMultipleChanges({
              mediatorName: mediator.data.name,
              mediatorId: mediator.data._id || mediator.data.id,
              contactNumber: value // Ensure contact number is preserved
            });
          } else {
            // Clear mediator fields and show error message
            handleMultipleChanges({
              mediatorName: '',
              mediatorId: ''
            });
            setErrors(prev => ({
              ...prev,
              mediatorNotFound: 'Mediator not found with this phone number'
            }));
          }
        } catch (error) {
          if (error.message.includes('not found') || error.statusCode === 404) {
            handleMultipleChanges({
              mediatorName: '',
              mediatorId: ''
            });
            setErrors(prev => ({
              ...prev,
              mediatorNotFound: 'Mediator not found with this phone number'
            }));
          }
          // Don't show error toast for 404 as it's expected behavior
          if (error.statusCode !== 404) {
            console.error('Error fetching mediator:', error);
          }
        } finally {
          setMediatorFetchLoading(false);
        }
      }
    }
  }

  // Clear mediator not found error when lead type changes
  useEffect(() => {
    if (formData.leadType) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.mediatorNotFound;
        return newErrors;
      });
    }
  }, [formData.leadType]);

  const handleCalculateYield = useCallback(() => {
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

    const result = calculateYieldPercentage(yieldData);

  }, [
    formData,
    isOSREligible,
    updateYieldData,
    updateNestedYieldData,
    calculateYieldPercentage,
    yieldResult
  ]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Validation: If role is selected, user must also be selected
      // if (formData.assignedTo && !formData.assignToUser) {
      //   toast.error('Please select a user for the assigned role before submitting', {
      //     icon: '⚠️',
      //     duration: 4000
      //   });
      //   setErrors(prev => ({ ...prev, assignToUser: 'Please select a user for this role' }));
      //   setIsSubmitting(false);
      //   return;
      // }

      const updatedFormData = calculateSiteAreasForPayload();

      const leadPayload = transformLeadPayload(updatedFormData, data, users);
      
      const files = {};

      // Handle file uploads for edit mode
      if (data) {
        // Edit mode: Only send new files if they are selected
        if (updatedFormData.checkFMBSketch && updatedFormData.fileFMBSketch) {
          files.fmb_sketch = updatedFormData.fileFMBSketch;
        }

        if (updatedFormData.checkPattaChitta && updatedFormData.filePattaChitta) {
          files.patta_chitta = updatedFormData.filePattaChitta;
        }

        // Handle other documentation files (multiple files)
        if (updatedFormData.otherDocumentation && updatedFormData.otherDocumentation.length > 0) {
          files.other_documentation = updatedFormData.otherDocumentation;
          console.log('EDIT MODE: Sending other_documentation files:', files.other_documentation);
        }

        // Handle removal of existing other documentation files
        if (updatedFormData.otherDocumentationToRemove && updatedFormData.otherDocumentationToRemove.length > 0) {
          files.other_documentation_to_remove = updatedFormData.otherDocumentationToRemove;
          console.log('EDIT MODE: Removing other_documentation files:', files.other_documentation_to_remove);
        }
      } else {
        // New lead mode: Send files if checkboxes are checked and files exist
        if (updatedFormData.checkFMBSketch && updatedFormData.fileFMBSketch) {
          files.fmb_sketch = updatedFormData.fileFMBSketch;
        }

        if (updatedFormData.checkPattaChitta && updatedFormData.filePattaChitta) {
          files.patta_chitta = updatedFormData.filePattaChitta;
        }

        // Handle other documentation files (multiple files)
        if (updatedFormData.otherDocumentation && updatedFormData.otherDocumentation.length > 0) {
          files.other_documentation = updatedFormData.otherDocumentation;
          console.log('NEW LEAD MODE: Sending other_documentation files:', files.other_documentation);
        }
      }

      const result = await submitLeadForm(formData, data, files, users);

      // Clear removal tracking after successful submission
      if (updatedFormData.otherDocumentationToRemove) {
        handleMultipleChanges({ otherDocumentationToRemove: [] });
      }

      if (onSubmit) {
        try {
          await onSubmit(leadPayload, files);

          // if (Object.keys(files).length > 0) {
          //   toast.success('Files uploaded successfully', { duration: 2000 })
          // }
        } catch (onSubmitError) {
          throw onSubmitError
        }
      }

      // Don't clear otherDocumentation from formData - keep it visible in view mode
      // The data prop will be refreshed when the component re-renders with updated data from parent
    } catch (error) {
      if (error.validationErrors) {
        setErrors(error.validationErrors)
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const getOptions = useCallback(
    (type) => {
      if (type === "location") return masters.locations?.map((l) => ({ value: l.name, label: l.name })) || []
      if (type === "region") {
        if (!formData.location) return []
        return masters.regions?.filter((r) => r.location === formData.location).map((r) => ({ value: r.region, label: r.region })) || []
      }
      if (type === "zone") {
        if (!formData.location || !formData.zone) return []
        return masters.zones
          ?.filter((z) => z.location === formData.location && z.region === formData.zone)
          .map((z) => ({ value: z.zone, label: z.zone })) || []
      }
    },
    [masters.locations, masters.regions, masters.zones, formData.location, formData.zone],
  )

  const getFormWrapperClass = () => {
    if (editableFields && editableFields.length > 0 && !editableFields.includes('*')) {
      return 'restricted-edit-mode'
    }
    return ''
  }

  const isYieldVisible = () => {
    const role = getCurrentUserRole()
    const currentUser = getCurrentUserInfo()
    const roleBasedVisible = !["tele_caller", "land_executive", "cmo_cro", "legal", "liaison"].includes(role)

    if (!roleBasedVisible) return false

    // Backend now returns the admin's calculation flag for non-admin users
    if (currentUser && currentUser.calculation === "no") {
      return false
    }

    return true
  }

  const showRightColumn = isYieldVisible() || canViewSection("call_history")

  if (stepperOnly) {
    return (
      <div className="w-full">
        <LeadStepper
          key={`stepper-${formData.assignedTo || getCurrentUserRole() || 'tele_caller'}`}
          stageName={(() => {
            const assignedTo = formData.assignedTo;
            const stepperStage = stepperStageName;
            const currentUserRole = getCurrentUserRole();
            const stageName = stepperStage || assignedTo || currentUserRole || 'tele_caller';
            return stageName;
          })()}
          currentStep={currentStep}
          className="w-full"
          isNewLead={!data}
        />
      </div>
    )
  }

  return (
    <>
      <style>{`
      .restricted-edit-mode input:not([data-editable="true"]):not([type="checkbox"]):not([type="file"]),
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

      <div className={`min-h-screen bg-slate-50/50 p-2 md:p-2 ${getFormWrapperClass()}`}>
        {!hideStepper && (
          <div className="w-full">
            <LeadStepper
              key={`stepper-${formData.assignedTo || getCurrentUserRole() || 'tele_caller'}`}
              stageName={formData.assignedTo || getCurrentUserRole() || 'tele_caller'}
              currentStep={currentStep}
              className="w-full"
              isNewLead={!data}
            />
          </div>
        )}

        <div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              {onClose && (
                <Button variant="outline" size="icon" onClick={onClose} className="bg-white shadow-sm hover:bg-gray-100 shrink-0">
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </Button>
              )}
              <div className="flex-1 sm:flex-initial">
                <h1  style={{ color: theme }} className="text-xl sm:text-2xl font-bold text-indigo-600 tracking-tight">
                  {viewMode ? "View Lead" : data ? "Edit Lead" : "New Lead"}
                </h1>
                <p className="text-gray-500 text-xs sm:text-sm mt-1">
                  {viewMode ? "View the lead details below." : "Fill in the details below to create a new property lead"}
                </p>
              </div>
            </div>
          </div>

          {formError && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-start sm:items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5 sm:mt-0" />
              <div className="flex-1 min-w-0">
                <p className="text-red-800 font-medium text-sm sm:text-base">Error</p>
                <p className="text-red-600 text-xs sm:text-sm break-words">{formError}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={clearFormError} className="text-red-600 hover:text-red-800 hover:bg-red-100 shrink-0">
                ×
              </Button>
            </div>
          )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={showRightColumn ? "lg:col-span-8" : "lg:col-span-12"}>
            <BasicInformationCard
              formData={formData}
              viewMode={viewMode}
              errors={errors}
              handleChange={handleChange}
              handleMultipleChanges={handleMultipleChanges}
              handleLocationChange={handleLocationChange}
              handleZoneChange={handleZoneChange}
              currentLeadStage={formData.lead_stage}
              handleContactNumberChange={handleContactNumberChange}
              mediatorFetchLoading={mediatorFetchLoading}
              isFieldEditable={isFieldEditable}
              getCurrentUserRole={getCurrentUserRole}
              canViewField={canViewField}
              mediators={mediators}
              mediatorsLoading={mediatorsLoading}
              users={users}
              usersLoading={usersLoading}
              masters={masters}
              formLoading={formLoading}
              getOptions={getOptions}
              getFilteredStaticRoles={getFilteredStaticRoles}
              canSelectRole={canSelectRole}
              canEditBasicInfo={['admin', 'tele_caller', 'management'].includes(getCurrentUserRole())}
              canEditLiaison={getCurrentUserRole() === 'liaison'}
            />

            {!["tele_caller", "land_executive", "feasibility_team", "l1_md", "legal", "liaison"].includes(getCurrentUserRole()) && (
              <CompetitorAnalysisCard
                formData={formData}
                viewMode={viewMode || getCurrentUserRole() === 'finance'}
                handleChange={handleChange}
                leadId={data?._id}
              />
            )}

            <SiteVisitChecklistCard
              formData={formData}
              viewMode={viewMode}
              errors={errors}
              data={data}
              handleChange={handleChange}
              handleCheckboxChange={handleCheckboxChange}
              handleFileChange={handleFileChange}
              handleMultipleFileChange={handleMultipleFileChange}
              handleRemoveFile={handleRemoveFile}
              getCurrentUserRole={getCurrentUserRole}
              isFieldEditable={isFieldEditable}
              canEditLiaison={getCurrentUserRole() === 'liaison'|| 'cmo_cro'}
            />

            {canViewSection("notes_calls") && (
              <NotesAndCallsCard
                formData={formData}
                viewMode={viewMode}
                errors={errors}
                calls={calls}
                handleChange={handleChange}
                handleCallChange={handleCallChange}
                leadId={data?._id}
                onNoteInsert={(newNote) => {
                  // Refresh calls when note is inserted
                  if (refreshCalls) {
                    refreshCalls();
                  }
                }}
              />
            )}
          </div>

          {showRightColumn && (
            <div className="lg:col-span-4 space-y-3">
              <div className="sticky top-[80px] space-y-3 z-40">
                {isYieldVisible() && (
                  <YieldCalculationCard
                    formData={formData}
                    viewMode={viewMode}
                    data={data}
                    yieldResult={yieldResult}
                    handleChange={handleChange}
                    handleCalculateYield={handleCalculateYield}
                    getCurrentUserRole={getCurrentUserRole}
                  />
                )}

                {canViewSection("call_history") && (
                  <CallHistoryCard
                    calls={calls}
                    getCurrentUserInfo={getCurrentUserInfo}
                    data={data}
                  />
                )}
              </div>
            </div>
          )}
        </div>

          {!viewMode && (
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 pb-2 mt-3">
              <Button
                variant="outline"
                size="lg"
                onClick={onClose}
                className="bg-white border-gray-300 w-full sm:w-auto"
                disabled={formLoading.submit}
              >
                Cancel
              </Button>
              <Button
                size="lg"
                onClick={handleSubmit}
                style={{background:theme}}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 xshadow-lg"
                disabled={formLoading.submit}
              >
                {formLoading.submit ? (
                  <div className="flex items-center gap-2 justify-center">
                    {data ? "Updating..." : "Submitting..."}
                  </div>
                ) : (
                  <>{data ? "Update Lead" : "Submit Lead"}</>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function LeadsFullWidthCards({ data = null, viewMode = false, formData, handleChange, errors }) {
  return (
    <>
      <Card className="border-0 shadow-md bg-white mt-2">
        <div className="text-gray-500 text-center py-4">
          Additional competitor analysis fields would be implemented here
        </div>
      </Card>

      <Card className="border-0 shadow-md bg-white mt-8">
        <div className="text-gray-500 text-center py-8">
          Site Visit Checklist functionality would be implemented here
        </div>
      </Card>

      <Card className="border-0 shadow-md bg-white mt-8 mb-8">
        <div className="text-gray-500 text-center py-8">
          Notes & Calls functionality would be implemented here
        </div>
      </Card>
    </>
  )
}
