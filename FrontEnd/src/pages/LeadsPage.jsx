// //Leads table
// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
//   Plus,
//   RefreshCw,
//   Eye,
//   Edit,
//   Trash2,
//   MoreVertical,
//   Search,
//   Check,
//   X,
//   AlertCircle,
//   AlertTriangle,
//   Download
// } from "lucide-react";
// // import LeadStepper from "@/components/ui/LeadStepper"
// import Leads from "./Leads"
// import { callsAPI, locationsAPI } from "../services/api"
// import { useLeads } from "../context/LeadsContext.jsx"
// import { getUserRole } from "../utils/authStorage"
// import toast from "react-hot-toast"
// import { formatDateWithFallback, formatCallDate } from "@/utils/dateUtils";

// export default function LeadsPage() {
//   const [open, setOpen] = useState(false);
//   const [selectedLead, setSelectedLead] = useState(null);
//   const [viewLead, setViewLead] = useState(null);
//   const [isViewMode, setIsViewMode] = useState(false);
//   const [calls, setCalls] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");
//   const [selectedLocation, setSelectedLocation] = useState("all");
//   const [locations, setLocations] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 10;//working correctly
  
//   // Simple delete modal state
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [leadToDelete, setLeadToDelete] = useState(null);
 
//   const { leads, loading, error, fetchLeads, createLead, updateLead, deleteLead, getLeadById } = useLeads()
 
//   const [currentStep, setCurrentStep] = useState(1)
//   const [isFetchingLead, setIsFetchingLead] = useState(false)
  
//   // Check if current user can create leads
//   const currentUserRole = getUserRole()
//   const canCreateLead = currentUserRole === 'admin' || currentUserRole === 'tele_caller'
  
//   const leadComments = [
//     selectedLead?.remark,
//     selectedLead?.comment,
//   ]
//     .map((v) => (typeof v === "string" ? v.trim() : ""))
//     .filter((text) => Boolean(text))

//   useEffect(() => {
//     const loadLeads = async () => {
//       // const loadingToast = toast.loading('Loading leads...');
//       try {
//         await fetchLeads();
//         // toast.success('Leads loaded', { 
//         //   id: loadingToast,
//         //   icon: <Check className="w-5 h-5 text-green-500" />,
//         //   duration: 2000
//         // });
//       } catch (err) {
//         console.error('Failed to load leads:', err);
//         const errorMessage = err.response?.data?.message || 'Could not load leads. Please try again.';
        
//         // toast.error(errorMessage, { 
//         //   id: loadingToast,
//         //   icon: <AlertCircle className="w-5 h-5 text-red-500" />,
//         //   duration: 5000
//         // });
//       }
//     };
    
//     loadLeads();
//   }, [])

//   // Fetch locations
//   useEffect(() => {
//     const fetchLocations = async () => {
//       try {
//         const locationsData = await locationsAPI.getAll();
//         setLocations(locationsData);
//       } catch (error) {
//         console.error('Failed to fetch locations:', error);
//       }
//     };
    
//     fetchLocations();
//   }, [])

//   // Update currentStep when selectedLead changes, based on assignedTo
//   useEffect(() => {
//     const getStepFromAssignedTo = (lead) => {
//       if (lead?.assignedTo) {
//         const roleToStepMap = {
//           'tele_caller': 1,
//           'land_executive': 2,
//           'analytics_team': 3,
//           'feasibility_team': 4,
//           'field_study_product_team': 5,
//           'management_md_1st_level': 6,
//           'l1_md': 7,
//           'cmo_cro': 8,
//           'legal': 9,
//           'liaison': 10,
//           'finance': 11,
//           'admin': 12
//         }
        
//         const stepNumber = roleToStepMap[lead.assignedTo]
//         if (stepNumber) {
//           return stepNumber
//         }
//       }
//       return 1 // Default to step 1
//     }

//     if (selectedLead) {
//       setCurrentStep(getStepFromAssignedTo(selectedLead))
//     } else if (viewLead) {
//       setCurrentStep(getStepFromAssignedTo(viewLead))
//     } else if (selectedLead === null) {
//       // Reset to step 1 when creating new lead
//       setCurrentStep(1)
//     }
//   }, [selectedLead, viewLead])

//   const handleCreate = () => {
//     setSelectedLead(null);
//     setViewLead(null);
//     setCalls([]); // Clear call history for new lead
//     setOpen(true);
//   };

//   const handleEdit = async (lead) => {
//     setIsFetchingLead(true);
//     try {
//       const loadingToast = toast.loading('Loading lead details...');
//       const fullLeadData = await getLeadById(lead._id || lead.id);
//       setSelectedLead(fullLeadData);
//       setOpen(true);
//       // Fetch calls for this lead
//       const allCalls = await callsAPI.getAll();
//       const filteredCalls = allCalls.filter(c => {
//         if (!c.leadId) return false;
//         if (typeof c.leadId === 'object') return c.leadId._id === (lead._id || lead.id);
//         return c.leadId === (lead._id || lead.id);
//       });
//       setCalls(filteredCalls);
//       toast.success('Lead loaded for editing', { 
//         id: loadingToast,
//         icon: '✏️',
//         duration: 2000
//       });
//     } catch (err) {
//       console.error('Failed to fetch lead details:', err);
//       const errorMessage = err.response?.data?.message || 'Failed to load lead details. Please try again.';
//       toast.error(errorMessage, { 
//         icon: <AlertCircle className="w-5 h-5 text-red-500" />,
//         duration: 5000
//       });
//     } finally {
//       setIsFetchingLead(false);
//     }
//   };

//   const handleLeadSubmit = async (leadPayload, files = {}) => {
//     const isUpdate = !!selectedLead;
//     // const loadingToast = toast.loading(isUpdate ? 'Updating lead...' : 'Creating lead...');
    
    
//     // Close the form and refresh leads
//     setOpen(false);
//     fetchLeads();
//   };

//   const handleDeleteLead = (lead) => {
//     setLeadToDelete(lead);
//     setDeleteModalOpen(true);
//   };

//   const handleConfirmDelete = async () => {
//     if (!leadToDelete) return;
  
//     try {
//       const loadingToast = toast.loading('Deleting lead...');
      
//       await deleteLead(leadToDelete._id || leadToDelete.id);
      
//       toast.success('Lead deleted successfully', { 
//         id: loadingToast,
//         icon: <Check className="w-5 h-5 text-green-500" />,
//         duration: 3000
//       });
      
//       setDeleteModalOpen(false);
//       setLeadToDelete(null);
//       fetchLeads();
//     } catch (err) {
//       console.error("Failed to delete lead:", err);
//       const errorMessage = err.response?.data?.message || 'Could not delete lead. Please try again.';
      
//       toast.error(errorMessage, { 
//         icon: <X className="w-5 h-5 text-red-500" />,
//         duration: 5000
//       });
//     }
//   };

//   const handleCancelDelete = () => {
//     setDeleteModalOpen(false);
//     setLeadToDelete(null);
//   };

//   // CSV Download Function
//   const handleDownloadCSV = () => {
//     try {
//       // Define comprehensive CSV headers - all possible fields
//       const headers = [
//         'ID',
//         'Lead Type',
//         'Mediator/Owner Name',
//         'Contact Number',
//         'Location',
//         'Zone',
//         'Area',
//         'Area Value',
//         'Area Unit',
//         'Land Name',
//         'Source Category',
//         'Source',
//         'Extent',
//         'Unit',
//         'Property Type',
//         'FSI',
//         'ASP',
//         'Revenue',
//         'Transaction Type',
//         'Rate',
//         'Builder Share',
//         'Refundable',
//         'Non-Refundable',
//         'Landmark',
//         'Frontage',
//         'Road Width',
//         'SSPDE',
//         'Lead Status',
//         'Lead Stage',
//         'Remark',
//         'Yield %',
//         'Assigned To',
//         'Assigned User',
//         'Inquired By',
//         'L1 Qualification',
//         'Director SV Status',
//         'Registered Date',
//         'Last Updated',
//         // Competitor Analysis
//         'Competitor Developer Name',
//         'Competitor Project Name',
//         'Competitor Product Type',
//         'Competitor Location',
//         'Competitor Plot Size',
//         'Competitor Land Extent',
//         'Competitor Price Range',
//         'Competitor Approx Price',
//         'Competitor Approx Price/Cent',
//         'Competitor Total Units',
//         'Competitor Key Amenities',
//         'Competitor USP',
//         // Site Visit Checklist
//         'Check Land Location',
//         'Check Land Extent',
//         'Check Land Zone',
//         'Check Land Classification',
//         'Check Google Pin',
//         'Check Approach Road Width',
//         'Check Soil Type',
//         'Check Selling Price',
//         'Check Guideline Value',
//         'Check Location Selling Price',
//         'Check Marketing Price',
//         'Check Road Width',
//         'Check Total Saleable Area',
//         'Check Owner Name',
//         'Check Consultant Name',
//         'Check Notes',
//         'Check Projects',
//         'Check Google Location',
//         // Checkboxes
//         'EB Line',
//         'Quarry/Crusher',
//         'Govt Land Acquisition',
//         'Railway Track NOC',
//         'Bank Issues',
//         'Dumpyard/Quarry',
//         'Waterbody Nearby',
//         'Nearby HT Line',
//         'Temple Land',
//         'Future Govt Projects',
//         'Farm Land',
//         'Land Cleaning',
//         'Sub Division',
//         'Soil Test',
//         'Water List',
//         'FMB Sketch',
//         'Patta/Chitta'
//       ];

//       // Convert leads data to CSV rows with all fields
//       const csvRows = filteredLeads.map(lead => {
//         // Handle area field - it might be an object with value and unit
//         let areaValue = '';
//         let areaValueOnly = '';
//         let areaUnitOnly = '';
        
//         if (lead.area) {
//           if (typeof lead.area === 'object') {
//             areaValueOnly = lead.area.value || lead.areaValue || '';
//             areaUnitOnly = lead.area.unit || lead.areaUnit || '';
//             areaValue = areaValueOnly && areaUnitOnly ? `${areaValueOnly} ${areaUnitOnly}` : areaValueOnly || '';
//           } else {
//             areaValue = String(lead.area);
//           }
//         } else {
//           areaValueOnly = lead.areaValue || '';
//           areaUnitOnly = lead.areaUnit || '';
//           areaValue = areaValueOnly && areaUnitOnly ? `${areaValueOnly} ${areaUnitOnly}` : areaValueOnly || '';
//         }

//         // Handle assignedTo - might be an array or string
//         let assignedToRole = '';
//         let assignedToUser = '';
//         if (Array.isArray(lead.assignedTo) && lead.assignedTo.length > 0) {
//           assignedToRole = lead.assignedTo[0].role || '';
//           assignedToUser = lead.assignedTo[0].user_id || lead.assignedTo[0].userName || '';
//         } else if (typeof lead.assignedTo === 'string') {
//           assignedToRole = lead.assignedTo;
//         }

//         // Get competitor analysis data
//         const competitor = Array.isArray(lead.competitorAnalysis) && lead.competitorAnalysis.length > 0 
//           ? lead.competitorAnalysis[0] 
//           : {};

//         // Get checklist data
//         const checklist = Array.isArray(lead.checkListPage) && lead.checkListPage.length > 0 
//           ? lead.checkListPage[0] 
//           : {};

//         // Helper function to convert Yes/No to readable format
//         const formatYesNo = (value) => {
//           if (!value) return '';
//           return String(value).toLowerCase() === 'yes' ? 'Yes' : 'No';
//         };

//         return [
//           lead.lead_id || lead.id || '',
//           lead.leadType || lead.lead_type || '',
//           lead.mediatorName || lead.landName || '',
//           lead.contactNumber || '',
//           lead.location || '',
//           lead.zone || '',
//           areaValue,
//           areaValueOnly,
//           areaUnitOnly,
//           lead.landName || '',
//           lead.sourceCategory || '',
//           lead.source || '',
//           lead.extent || '',
//           lead.unit || '',
//           lead.propertyType || '',
//           lead.fsi || '',
//           lead.asp || '',
//           lead.revenue || '',
//           lead.transactionType || '',
//           lead.rate || '',
//           lead.builderShare || '',
//           lead.refundable || '',
//           lead.nonRefundable || '',
//           lead.landmark || '',
//           lead.frontage || '',
//           lead.roadWidth || '',
//           lead.sspde || '',
//           lead.lead_status || lead.leadStatus || '',
//           lead.lead_stage || '',
//           lead.remark || lead.comment || '',
//           lead.yield || (lead.yieldCalculation?.yieldPercentage ? (lead.yieldCalculation.yieldPercentage * 100).toFixed(2) : ''),
//           assignedToRole,
//           assignedToUser,
//           lead.inquiredBy || '',
//           lead.L1_Qualification || '',
//           lead.directorSVStatus || '',
//           lead.registeredDate || formatDateWithFallback(lead.created_at || lead.createdAt),
//           formatDateWithFallback(lead.updated_at || lead.updatedAt),
//           // Competitor Analysis
//           competitor.developerName || '',
//           competitor.projectName || '',
//           competitor.productType || '',
//           competitor.location || '',
//           competitor.plotUnitSize || '',
//           competitor.landExtent || '',
//           competitor.priceRange || '',
//           competitor.approxPrice || '',
//           competitor.approxPriceCent || '',
//           competitor.totalPlotsUnits || '',
//           Array.isArray(competitor.keyAmenities) ? competitor.keyAmenities.join('; ') : (competitor.keyAmenities || ''),
//           competitor.uspPositioning || '',
//           // Site Visit Checklist
//           checklist.landLocation || '',
//           checklist.landExtent || '',
//           checklist.landZone || '',
//           checklist.classificationOfLand || '',
//           checklist.googlePin || '',
//           checklist.approachRoadWidth || '',
//           checklist.soilType || '',
//           checklist.sellingPrice || '',
//           checklist.guidelineValue || '',
//           checklist.locationSellingPrice || '',
//           checklist.marketingPrice || '',
//           checklist.roadWidth || '',
//           checklist.totalSaleableArea || '',
//           checklist.ownerName || '',
//           checklist.consultantName || '',
//           checklist.notes || '',
//           checklist.projects || '',
//           checklist.googleLocation || '',
//           // Checkboxes
//           formatYesNo(checklist.ebLine),
//           formatYesNo(checklist.quarryCrusher),
//           formatYesNo(checklist.govtLandAcquisition),
//           formatYesNo(checklist.railwayTrackNoc),
//           formatYesNo(checklist.bankIssues),
//           formatYesNo(checklist.dumpyardQuarryCheck),
//           formatYesNo(checklist.waterbodyNearby),
//           formatYesNo(checklist.nearbyHtLine),
//           formatYesNo(checklist.templeLand),
//           formatYesNo(checklist.futureGovtProjects),
//           formatYesNo(checklist.farmLand),
//           formatYesNo(checklist.landCleaning),
//           formatYesNo(checklist.subDivision),
//           formatYesNo(checklist.soilTest),
//           formatYesNo(checklist.waterList),
//           checklist.fmbSketchPath ? 'Yes' : '',
//           checklist.pattaChittaPath ? 'Yes' : ''
//         ];
//       });

//       // Combine headers and rows
//       const csvContent = [
//         headers.join(','),
//         ...csvRows.map(row => 
//           row.map(cell => {
//             // Escape cells containing commas, quotes, or newlines
//             const cellStr = String(cell).replace(/"/g, '""');
//             return cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n') 
//               ? `"${cellStr}"` 
//               : cellStr;
//           }).join(',')
//         )
//       ].join('\n');

//       // Create blob and download
//       const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//       const link = document.createElement('a');
//       const url = URL.createObjectURL(blob);
      
//       link.setAttribute('href', url);
//       link.setAttribute('download', `leads_${new Date().toISOString().split('T')[0]}.csv`);
//       link.style.visibility = 'hidden';
      
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
      
//       toast.success('CSV downloaded successfully', {
//         icon: <Download className="w-5 h-5 text-green-500" />,
//         duration: 2000
//       });
//     } catch (error) {
//       console.error('Failed to download CSV:', error);
//       toast.error('Failed to download CSV. Please try again.', {
//         icon: <AlertCircle className="w-5 h-5 text-red-500" />,
//         duration: 3000
//       });
//     }
//   };
 
//   const handleView = async (lead) => {
//     setIsFetchingLead(true);
//     try {
//       const loadingToast = toast.loading('Loading lead details...');
//       const fullLeadData = await getLeadById(lead._id || lead.id);
//       setViewLead(fullLeadData);
//       setIsViewMode(true);
//       // Fetch calls for this lead
//       const allCalls = await callsAPI.getAll();
//       const filteredCalls = allCalls.filter(c => {
//         if (!c.leadId) return false;
//         if (typeof c.leadId === 'object') return c.leadId._id === (lead._id || lead.id);
//         return c.leadId === (lead._id || lead.id);
//       });
//       setCalls(filteredCalls);
//       toast.success('Viewing lead details', { 
//         id: loadingToast,
//         icon: '👁️',
//         duration: 2000
//       });
//     } catch (err) {
//       console.error('Failed to fetch lead details:', err);
//       const errorMessage = err.response?.data?.message || 'Failed to load lead details. Please try again.';
//       toast.error(errorMessage, { 
//         icon: <AlertCircle className="w-5 h-5 text-red-500" />,
//         duration: 5000
//       });
//     } finally {
//       setIsFetchingLead(false);
//     }
//   };

//   const normalizedLeads = (Array.isArray(leads) ? leads : []).map((lead) => {
//     const registeredDate =
//       lead.created_at || lead.createdAt || lead.registeredDate
//         ? formatDateWithFallback(lead.created_at || lead.createdAt || lead.registeredDate)
//         : "N/A";

//     return {
//       ...lead,
//       // Map API fields to table fields
//       name: lead.mediatorName || lead.landName || "—",
//       phone: lead.contactNumber || "—",
//       property: lead.propertyType || "—",
//       registeredDate,
//     };
//   });

//   // Get unique locations from leads data
//   const uniqueLeadLocations = [...new Set(
//     normalizedLeads
//       .map(lead => lead.location)
//       .filter(location => location && location.trim() !== "")
//   )].sort();

//   // Filter and paginate leads
//   const filteredLeads = normalizedLeads.filter((lead) => {
//     const matchesSearch = !searchTerm || 
//       lead.mediatorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       lead.landName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       lead.contactNumber?.includes(searchTerm) ||
//       lead.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       lead.zone?.toLowerCase().includes(searchTerm.toLowerCase());

//     // Location filtering
//     const matchesLocation = selectedLocation === "all" || lead.location === selectedLocation;

//     // Enhanced date filtering with better error handling
//     let matchesDateFrom = true;
//     let matchesDateTo = true;
    
//     if (dateFrom || dateTo) {
//       const leadDateStr = lead.created_at || lead.createdAt || lead.registeredDate;
      
//       if (leadDateStr) {
//         try {
//           const leadDate = new Date(leadDateStr);
          
//           // Check if the date is valid
//           if (!isNaN(leadDate.getTime())) {
//             if (dateFrom) {
//               const fromDate = new Date(dateFrom);
//               fromDate.setHours(0, 0, 0, 0); // Start of From date
//               matchesDateFrom = leadDate >= fromDate;
//             }
            
//             if (dateTo) {
//               const toDate = new Date(dateTo);
//               toDate.setHours(23, 59, 59, 999); // End of To date
//               matchesDateTo = leadDate <= toDate;
//             }
//           } else {
//             // If lead date is invalid, exclude it from date-filtered results
//             matchesDateFrom = false;
//             matchesDateTo = false;
//           }
//         } catch (error) {
//           console.error('Date parsing error:', error);
//           // If there's an error parsing dates, exclude the lead
//           matchesDateFrom = false;
//           matchesDateTo = false;
//         }
//       } else {
//         // If lead has no date, exclude it from date-filtered results
//         matchesDateFrom = false;
//         matchesDateTo = false;
//       }
//     }

//     return matchesSearch && matchesLocation && matchesDateFrom && matchesDateTo;
//   });

//   const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = startIndex + itemsPerPage;
//   const paginatedLeads = filteredLeads.slice(startIndex, endIndex);

//   // Main component return
//   return (
//     <div>
//     {(open || isViewMode) ? (
//       <div className="min-h-screen bg-gray-50 p-4">
//         {/* Lead Stepper - Full Width Outside Grid - Shows for both new and existing leads */}
//         <div className="bg-white rounded-t-lg shadow-md px-6 py-4 mb-0">
//           <Leads
//             data={open ? selectedLead : viewLead}
//             currentStep={currentStep}
//             onStepChange={setCurrentStep}
//             stepperOnly={true}
//           />
//         </div>
//         <div className="w-full">
//           <div className="bg-white rounded-lg shadow-md p-6 rounded-t-none">
//             <Leads
//               data={open ? selectedLead : viewLead}
//               viewMode={!open}
//               onClose={open ? () => setOpen(false) : () => setIsViewMode(false)}
//               onSubmit={
//                 handleLeadSubmit}
//               currentStep={currentStep}
//               onStepChange={setCurrentStep}
//               hideStepper={true}
//               calls={calls}
//             />
//           </div>
//         </div>
//       </div>
//     ) : (
//         /* Main page content when not editing or viewing */
//         <div className="min-h-screen bg-gray-50">
//           <div className="bg-white border-b px-4 sm:px-6 lg:px-8 py-4">
//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 max-w-400 mx-auto">
//               <div className="min-w-0">
//                 <h1 className="text-xl sm:text-2xl font-semibold text-indigo-700 truncate">Leads</h1>
//                 <p className="text-xs sm:text-sm text-gray-500 mt-1">Leads list · Last updated today</p>
//               </div>
//               <div className="flex items-center gap-2 sm:gap-3">
//                 <Button 
//                   variant="ghost" 
//                   className="text-gray-700 text-sm flex-1 sm:flex-initial" 
//                   onClick={async () => {
//                     // const loadingToast = toast.loading('Refreshing leads...');
//                     try {
//                       await fetchLeads();
//                       // toast.success('Leads refreshed', { 
//                       //   id: loadingToast,
//                       //   icon: <Check className="w-5 h-5 text-green-500" />,
//                       //   duration: 2000
//                       // });
//                     } catch (err) {
//                       const errorMessage = err.response?.data?.message || 'Could not refresh leads. Please try again.';
                      
//                       // toast.error(errorMessage, { 
//                       //   id: loadingToast,
//                       //   icon: <AlertCircle className="w-5 h-5 text-red-500" />,
//                       //   duration: 5000
//                       // });
//                     }
//                   }} 
//                   disabled={loading}
//                 >
//                   {/* <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> */}
//                   Refresh
//                 </Button>
//                 {canCreateLead && (
//                   <Button 
//                     className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm flex-1 sm:flex-initial" 
//                     onClick={handleCreate}
//                     title="Create new lead"
//                   >
//                     <Plus className="h-4 w-4 mr-2" />
//                     Add
//                   </Button>
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="max-w-400 mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
//             <Card className="bg-white shadow-sm">
//               <div className="p-3 sm:p-4 lg:p-6 border-b flex flex-col gap-3 sm:gap-4">
//                 {/* Search Bar - Full Width */}
//                 <div className="relative w-full">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
//                   <Input
//                     placeholder="Search leads..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="pl-10 border-gray-300 text-sm h-9"
//                   />
//                 </div>

//                 {/* Filters Row - Responsive Grid */}
//                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
//                   {/* Location Filter */}
//                   <div className="space-y-1.5">
//                     <Label className="text-xs text-gray-600">Location</Label>
//                     <Select
//                       value={selectedLocation}
//                       onValueChange={(value) => {
//                         setSelectedLocation(value);
//                         setCurrentPage(1);
//                       }}
//                     >
//                       <SelectTrigger className="w-full border-gray-300 text-sm h-9">
//                         <SelectValue placeholder="All Locations" />
//                       </SelectTrigger>
//                       <SelectContent className="bg-white border border-gray-200 shadow-lg">
//                         <SelectItem value="all">All Locations</SelectItem>
//                         {uniqueLeadLocations.map((location, index) => (
//                           <SelectItem key={index} value={location}>
//                             {location}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </div>

//                   {/* From Date */}
//                   <div className="space-y-1.5">
//                     <Label className="text-xs text-gray-600">From Date</Label>
//                     <Input 
//                       type="date" 
//                       value={dateFrom} 
//                       onChange={(e) => {
//                         setDateFrom(e.target.value);
//                         setCurrentPage(1);
//                       }} 
//                       className="w-full border-gray-300 text-sm h-9" 
//                       max={dateTo || new Date().toISOString().split('T')[0]}
//                     />
//                   </div>

//                   {/* To Date */}
//                   <div className="space-y-1.5">
//                     <Label className="text-xs text-gray-600">To Date</Label>
//                     <Input 
//                       type="date" 
//                       value={dateTo} 
//                       onChange={(e) => {
//                         setDateTo(e.target.value);
//                         setCurrentPage(1);
//                       }} 
//                       className="w-full border-gray-300 text-sm h-9" 
//                       min={dateFrom}
//                       max={new Date().toISOString().split('T')[0]}
//                     />
//                   </div>

//                   {/* Action Buttons */}
//                   <div className="flex gap-2 sm:col-span-2 xl:col-span-1 xl:items-end xl:pb-0.5">
//                     <Button
//                       variant="outline"
//                       onClick={handleDownloadCSV}
//                       disabled={filteredLeads.length === 0}
//                       className="hover:bg-indigo-50 flex-1 text-xs h-9"
//                       title="Download leads as CSV"
//                     >
//                       <Download className="h-3.5 w-3.5 mr-1.5" />
//                       Download
//                     </Button>

//                     {(dateFrom || dateTo) && (
//                       <Button 
//                         variant="outline" 
//                         onClick={() => {
//                           setDateFrom("");
//                           setDateTo("");
//                           setCurrentPage(1);
//                         }}
//                         className="text-gray-600 border-gray-300 flex-1 text-xs h-9"
//                         title="Clear date filters"
//                       >
//                         <X className="h-3.5 w-3.5 mr-1.5" />
//                         Clear
//                       </Button>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               <div className="overflow-x-auto -mx-3 sm:mx-0">
//                 <div className="inline-block min-w-full align-middle">
//                   <Table className="min-w-full">
//                     <TableHeader>
//                       <TableRow className="border-b bg-gray-50">
//                         <TableHead className="px-3 sm:px-4 py-2.5 text-left text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">ID</TableHead>
//                         <TableHead className="px-3 sm:px-4 py-2.5 text-left text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]">Name</TableHead>
//                         <TableHead className="hidden sm:table-cell px-3 sm:px-4 py-2.5 text-left text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Phone</TableHead>
//                         <TableHead className="hidden md:table-cell px-3 sm:px-4 py-2.5 text-left text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Location</TableHead>
//                         <TableHead className="hidden lg:table-cell px-3 sm:px-4 py-2.5 text-left text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Zone</TableHead>
//                         <TableHead className="hidden xl:table-cell px-3 sm:px-4 py-2.5 text-left text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Property</TableHead>
//                         <TableHead className="px-3 sm:px-4 py-2.5 text-center text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Stage</TableHead>
//                         <TableHead className="px-3 sm:px-4 py-2.5 text-center text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Action</TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody className="bg-white divide-y divide-gray-200">
//                       {paginatedLeads.map((lead) => (
//                         <TableRow key={lead._id || lead.id || `lead-${Math.random()}`} className="hover:bg-gray-50 transition-colors">
//                           <TableCell className="px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-[11px] sm:text-sm text-gray-900 font-medium">{lead.lead_id || lead.id || "—"}</TableCell>
//                           <TableCell className="px-3 sm:px-4 py-2.5 sm:py-3 text-[11px] sm:text-sm text-gray-900">
//                             <div className="max-w-[120px] sm:max-w-[200px] truncate font-medium">{lead.name}</div>
//                             <div className="sm:hidden text-[10px] text-gray-500 mt-0.5">{lead.phone}</div>
//                           </TableCell>
//                           <TableCell className="hidden sm:table-cell px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-[11px] sm:text-sm text-gray-600">{lead.phone}</TableCell>
//                           <TableCell className="hidden md:table-cell px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-[11px] sm:text-sm text-gray-600">{lead.location || "—"}</TableCell>
//                           <TableCell className="hidden lg:table-cell px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-[11px] sm:text-sm text-gray-600">{lead.zone || "—"}</TableCell>
//                           <TableCell className="hidden xl:table-cell px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-[11px] sm:text-sm text-gray-600">{lead.property}</TableCell>
//                           <TableCell className="px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-center">
//                             <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap ${
//                               String(lead.lead_stage) == "Enquired" ? "bg-blue-100 text-blue-700" :
//                               String(lead.lead_stage) == "Lead allocated" ? "bg-purple-100 text-purple-700" :
//                               String(lead.lead_stage) == "First called" ? "bg-green-100 text-green-700" :
//                               String(lead.lead_stage) == "Site visit" ? "bg-emerald-100 text-emerald-700" :
//                               String(lead.lead_stage) == "lost" ? "bg-red-100 text-red-700" :
//                               String(lead.lead_stage) == "hold" ? "bg-amber-100 text-amber-700" :
//                               String(lead.lead_stage) == "pending" ? "bg-orange-100 text-orange-700" :
//                               "bg-gray-100 text-gray-700"
//                             }`}>
//                               {lead.lead_stage || "—"}
//                             </span>
//                           </TableCell>
//                           <TableCell className="px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap text-center">
//                             <DropdownMenu>
//                               <DropdownMenuTrigger asChild>
//                                 <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-gray-100">
//                                   <MoreVertical className="h-3.5 w-3.5" />
//                                 </Button>
//                               </DropdownMenuTrigger>
//                               <DropdownMenuContent align="end" className="bg-white border shadow-lg w-32">
//                                 <DropdownMenuItem 
//                                   onClick={() => handleView(lead)} 
//                                   className="cursor-pointer text-xs"
//                                   disabled={isFetchingLead}
//                                 >
//                                   <Eye className="h-3.5 w-3.5 mr-2" />
//                                   View
//                                 </DropdownMenuItem>
//                                 <DropdownMenuItem 
//                                   onClick={() => handleEdit(lead)} 
//                                   className="cursor-pointer text-xs"
//                                   disabled={isFetchingLead}
//                                 >
//                                   <Edit className="h-3.5 w-3.5 mr-2" />
//                                   Edit
//                                 </DropdownMenuItem>
//                                 <DropdownMenuItem
//                                   onClick={() => handleDeleteLead(lead)}
//                                   className="cursor-pointer text-red-600 hover:bg-red-50 text-xs"
//                                 >
//                                   <Trash2 className="h-3.5 w-3.5 mr-2" />
//                                   Delete
//                                 </DropdownMenuItem>
//                               </DropdownMenuContent>
//                             </DropdownMenu>
//                           </TableCell>
//                         </TableRow>
//                       ))}
//                     </TableBody>
//                   </Table>
//                 </div>
//               </div>

//               {/* {loading && <div className="text-center py-12 text-gray-500"><p>Loading leads...</p></div>} */}
//               {error && <div className="text-center py-8 sm:py-12 text-red-500 text-sm"><p>Error: {error}</p></div>}
//               {!loading && !error && filteredLeads.length === 0 && <div className="text-center py-8 sm:py-12 text-gray-500 text-sm"><p>No leads found matching your criteria.</p></div>}

//               <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
//                 <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
//                   Showing {startIndex + 1} to {Math.min(endIndex, filteredLeads.length)} of {filteredLeads.length} results
//                 </p>
//                 <div className="flex gap-2 w-full sm:w-auto justify-center">
//                   <Button 
//                     variant="outline" 
//                     size="sm" 
//                     disabled={currentPage === 1}
//                     onClick={() => setCurrentPage(currentPage - 1)}
//                     className="text-gray-700 flex-1 sm:flex-initial text-xs sm:text-sm"
//                   >
//                     Previous
//                   </Button>
//                   <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-600 flex items-center whitespace-nowrap">
//                     Page {currentPage} of {totalPages}
//                   </span>
//                   <Button 
//                     variant="outline" 
//                     size="sm" 
//                     disabled={currentPage === totalPages}
//                     onClick={() => setCurrentPage(currentPage + 1)}
//                     className="text-gray-700 flex-1 sm:flex-initial text-xs sm:text-sm"
//                   >
//                     Next
//                   </Button>
//                 </div>
//               </div>
//             </Card>
//           </div>
//         </div>
//       )}
      
//       {/* Simple Delete Confirmation Modal */}
//       {deleteModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//           <div className="relative w-full max-w-md bg-white rounded-lg shadow-xl">
//             <div className="p-4 sm:p-6">
//               <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-red-100">
//                 <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
//               </div>
//               <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-semibold text-center text-gray-900">
//                 Delete Lead
//               </h3>
//               <p className="mt-2 text-xs sm:text-sm text-center text-gray-600">
//                 Are you sure you want to delete "{leadToDelete?.mediatorName || 'this lead'}"? This action cannot be undone.
//               </p>
//               <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-3">
//                 <Button
//                   onClick={handleCancelDelete}
//                   variant="outline"
//                   className="flex-1 text-sm"
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   onClick={handleConfirmDelete}
//                   variant="destructive"
//                   className="flex-1 text-sm"
//                 >
//                   Delete
//                 </Button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


// --new

//Leads table
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Search,
  Check,
  X,
  AlertCircle,
  AlertTriangle,
  Download
} from "lucide-react";
// import LeadStepper from "@/components/ui/LeadStepper"
import Leads from "./Leads/index"
import { callsAPI, locationsAPI } from "../services/api"
import { useLeads } from "../context/LeadsContext.jsx"
import { getUserRole } from "../utils/authStorage"
import toast from "react-hot-toast"
import { formatDateWithFallback, formatCallDate } from "@/utils/dateUtils";
 
export default function LeadsPage() {
  const [open, setOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [viewLead, setViewLead] = useState(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [calls, setCalls] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [locations, setLocations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;//working correctly
 
  // Simple delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);
 
  const { leads, loading, error, fetchLeads, createLead, updateLead, deleteLead, getLeadById } = useLeads()
 
  const [currentStep, setCurrentStep] = useState(1)
  const [isFetchingLead, setIsFetchingLead] = useState(false)
 
  // Check if current user can create leads
  const currentUserRole = getUserRole()
  const canCreateLead = currentUserRole === 'admin' || currentUserRole === 'tele_caller'
 
  const leadComments = [
    selectedLead?.remark,
    selectedLead?.comment,
  ]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((text) => Boolean(text))
 
  useEffect(() => {
    const loadLeads = async () => {
      // const loadingToast = toast.loading('Loading leads...');
      try {
        await fetchLeads();
        // toast.success('Leads loaded', {
        //   id: loadingToast,
        //   icon: <Check className="w-5 h-5 text-green-500" />,
        //   duration: 2000
        // });
      } catch (err) {
        console.error('Failed to load leads:', err);
        const errorMessage = err.response?.data?.message || 'Could not load leads. Please try again.';
       
        // toast.error(errorMessage, {
        //   id: loadingToast,
        //   icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        //   duration: 5000
        // });
      }
    };
   
    loadLeads();
  }, [])
 
  // Fetch locations
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const locationsData = await locationsAPI.getAll();
        setLocations(locationsData);
      } catch (error) {
        console.error('Failed to fetch locations:', error);
      }
    };
   
    fetchLocations();
  }, [])
 
  // Update currentStep when selectedLead changes, based on assignedTo
  useEffect(() => {
    const getStepFromAssignedTo = (lead) => {
      if (lead?.assignedTo) {
        const roleToStepMap = {
          'tele_caller': 1,
          'land_executive': 2,
          'analytics_team': 3,
          'feasibility_team': 4,
          'field_study': 5,
          'management': 6,
          'l1_md': 7,
          'cmo_cro': 8,
          'legal': 9,
          'liaison': 10,
          'finance': 11,
          'admin': 12
        }
       
        const stepNumber = roleToStepMap[lead.assignedTo]
        if (stepNumber) {
          return stepNumber
        }
      }
      return 1 // Default to step 1
    }
 
    if (selectedLead) {
      setCurrentStep(getStepFromAssignedTo(selectedLead))
    } else if (viewLead) {
      setCurrentStep(getStepFromAssignedTo(viewLead))
    } else if (selectedLead === null) {
      // Reset to step 1 when creating new lead
      setCurrentStep(1)
    }
  }, [selectedLead, viewLead])
 
  const handleCreate = () => {
    setSelectedLead(null);
    setViewLead(null);
    setCalls([]); // Clear call history for new lead
    setOpen(true);
  };
 
  const handleEdit = async (lead) => {
    setIsFetchingLead(true);
    try {
      const loadingToast = toast.loading('Loading lead details...');
      const fullLeadData = await getLeadById(lead._id || lead.id);
      setSelectedLead(fullLeadData);
      setOpen(true);
      // Fetch calls for this lead
      const allCalls = await callsAPI.getAll();
      const filteredCalls = allCalls.filter(c => {
        if (!c.leadId) return false;
        if (typeof c.leadId === 'object') return c.leadId._id === (lead._id || lead.id);
        return c.leadId === (lead._id || lead.id);
      });
      setCalls(filteredCalls);
      toast.success('Lead loaded for editing', {
        id: loadingToast,
        icon: '✏️',
        duration: 2000
      });
    } catch (err) {
      console.error('Failed to fetch lead details:', err);
      const errorMessage = err.response?.data?.message || 'Failed to load lead details. Please try again.';
      toast.error(errorMessage, {
        icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        duration: 5000
      });
    } finally {
      setIsFetchingLead(false);
    }
  };
 
  const handleLeadSubmit = async (leadPayload, files = {}) => {
    const isUpdate = !!selectedLead;
    // const loadingToast = toast.loading(isUpdate ? 'Updating lead...' : 'Creating lead...');
   
   
    // Close the form and refresh leads
    setOpen(false);
    fetchLeads();
  };
 
  const handleDeleteLead = (lead) => {
    setLeadToDelete(lead);
    setDeleteModalOpen(true);
  };
 
  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;
 
    try {
      const loadingToast = toast.loading('Deleting lead...');
     
      await deleteLead(leadToDelete._id || leadToDelete.id);
     
      toast.success('Lead deleted successfully', {
        id: loadingToast,
        icon: <Check className="w-5 h-5 text-green-500" />,
        duration: 3000
      });
     
      setDeleteModalOpen(false);
      setLeadToDelete(null);
      fetchLeads();
    } catch (err) {
      console.error("Failed to delete lead:", err);
      const errorMessage = err.response?.data?.message || 'Could not delete lead. Please try again.';
     
      toast.error(errorMessage, {
        icon: <X className="w-5 h-5 text-red-500" />,
        duration: 5000
      });
    }
  };
 
  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setLeadToDelete(null);
  };
 
  // CSV Download Function
  const handleDownloadCSV = () => {
    try {
      // Define comprehensive CSV headers - all possible fields
      const headers = [
        'ID',
        'Lead Type',
        'Mediator/Owner Name',
        'Contact Number',
        'Location',
        'Zone',
        'Area',
        'Area Value',
        'Area Unit',
        'Land Name',
        'Source Category',
        'Source',
        'Extent',
        'Unit',
        'Property Type',
        'FSI',
        'ASP',
        'Revenue',
        'Transaction Type',
        'Rate',
        'Builder Share',
        'Refundable',
        'Non-Refundable',
        'Landmark',
        'Frontage',
        'Road Width',
        'SSPDE',
        'Lead Status',
        'Lead Stage',
        'Remark',
        'Yield %',
        'Assigned To',
        'Assigned User',
        'Inquired By',
        'L1 Qualification',
        'Director SV Status',
        'Registered Date',
        'Last Updated',
        // Competitor Analysis
        'Competitor Developer Name',
        'Competitor Project Name',
        'Competitor Product Type',
        'Competitor Location',
        'Competitor Plot Size',
        'Competitor Land Extent',
        'Competitor Price Range',
        'Competitor Approx Price',
        'Competitor Approx Price/Cent',
        'Competitor Total Units',
        'Competitor Key Amenities',
        'Competitor USP',
        // Site Visit Checklist
        'Check Land Location',
        'Check Land Extent',
        'Check Land Zone',
        'Check Land Classification',
        'Check Google Pin',
        'Check Approach Road Width',
        'Check Soil Type',
        'Check Selling Price',
        'Check Guideline Value',
        'Check Location Selling Price',
        'Check Marketing Price',
        'Check Road Width',
        'Check Total Saleable Area',
        'Check Owner Name',
        'Check Consultant Name',
        'Check Notes',
        'Check Projects',
        'Check Google Location',
        // Checkboxes
        'EB Line',
        'Quarry/Crusher',
        'Govt Land Acquisition',
        'Railway Track NOC',
        'Bank Issues',
        'Dumpyard/Quarry',
        'Waterbody Nearby',
        'Nearby HT Line',
        'Temple Land',
        'Future Govt Projects',
        'Farm Land',
        'Land Cleaning',
        'Sub Division',
        'Soil Test',
        'Water List',
        'FMB Sketch',
        'Patta/Chitta'
      ];
 
      // Convert leads data to CSV rows with all fields
      const csvRows = filteredLeads.map(lead => {
        // Handle area field - it might be an object with value and unit
        let areaValue = '';
        let areaValueOnly = '';
        let areaUnitOnly = '';
       
        if (lead.area) {
          if (typeof lead.area === 'object') {
            areaValueOnly = lead.area.value || lead.areaValue || '';
            areaUnitOnly = lead.area.unit || lead.areaUnit || '';
            areaValue = areaValueOnly && areaUnitOnly ? `${areaValueOnly} ${areaUnitOnly}` : areaValueOnly || '';
          } else {
            areaValue = String(lead.area);
          }
        } else {
          areaValueOnly = lead.areaValue || '';
          areaUnitOnly = lead.areaUnit || '';
          areaValue = areaValueOnly && areaUnitOnly ? `${areaValueOnly} ${areaUnitOnly}` : areaValueOnly || '';
        }
 
        // Handle assignedTo - might be an array or string
        let assignedToRole = '';
        let assignedToUser = '';
        if (Array.isArray(lead.assignedTo) && lead.assignedTo.length > 0) {
          assignedToRole = lead.assignedTo[0].role || '';
          assignedToUser = lead.assignedTo[0].user_id || lead.assignedTo[0].userName || '';
        } else if (typeof lead.assignedTo === 'string') {
          assignedToRole = lead.assignedTo;
        }
 
        // Get competitor analysis data
        const competitor = Array.isArray(lead.competitorAnalysis) && lead.competitorAnalysis.length > 0
          ? lead.competitorAnalysis[0]
          : {};
 
        // Get checklist data
        const checklist = Array.isArray(lead.checkListPage) && lead.checkListPage.length > 0
          ? lead.checkListPage[0]
          : {};
 
        // Helper function to convert Yes/No to readable format
        const formatYesNo = (value) => {
          if (!value) return '';
          return String(value).toLowerCase() === 'yes' ? 'Yes' : 'No';
        };
 
        return [
          lead.lead_id || lead.id || '',
          lead.leadType || lead.lead_type || '',
          lead.mediatorName || lead.landName || '',
          lead.contactNumber || '',
          lead.location || '',
          lead.zone || '',
          areaValue,
          areaValueOnly,
          areaUnitOnly,
          lead.landName || '',
          lead.sourceCategory || '',
          lead.source || '',
          lead.extent || '',
          lead.unit || '',
          lead.propertyType || '',
          lead.fsi || '',
          lead.asp || '',
          lead.revenue || '',
          lead.transactionType || '',
          lead.rate || '',
          lead.builderShare || '',
          lead.refundable || '',
          lead.nonRefundable || '',
          lead.landmark || '',
          lead.frontage || '',
          lead.roadWidth || '',
          lead.sspde || '',
          lead.lead_status || lead.leadStatus || '',
          lead.lead_stage || '',
          lead.remark || lead.comment || '',
          lead.yield || (lead.yieldCalculation?.yieldPercentage ? (lead.yieldCalculation.yieldPercentage * 100).toFixed(2) : ''),
          assignedToRole,
          assignedToUser,
          lead.inquiredBy || '',
          lead.L1_Qualification || '',
          lead.directorSVStatus || '',
          lead.registeredDate || formatDateWithFallback(lead.created_at || lead.createdAt),
          formatDateWithFallback(lead.updated_at || lead.updatedAt),
          // Competitor Analysis
          competitor.developerName || '',
          competitor.projectName || '',
          competitor.productType || '',
          competitor.location || '',
          competitor.plotUnitSize || '',
          competitor.landExtent || '',
          competitor.priceRange || '',
          competitor.approxPrice || '',
          competitor.approxPriceCent || '',
          competitor.totalPlotsUnits || '',
          Array.isArray(competitor.keyAmenities) ? competitor.keyAmenities.join('; ') : (competitor.keyAmenities || ''),
          competitor.uspPositioning || '',
          // Site Visit Checklist
          checklist.landLocation || '',
          checklist.landExtent || '',
          checklist.landZone || '',
          checklist.classificationOfLand || '',
          checklist.googlePin || '',
          checklist.approachRoadWidth || '',
          checklist.soilType || '',
          checklist.sellingPrice || '',
          checklist.guidelineValue || '',
          checklist.locationSellingPrice || '',
          checklist.marketingPrice || '',
          checklist.roadWidth || '',
          checklist.totalSaleableArea || '',
          checklist.ownerName || '',
          checklist.consultantName || '',
          checklist.notes || '',
          checklist.projects || '',
          checklist.googleLocation || '',
          // Checkboxes
          formatYesNo(checklist.ebLine),
          formatYesNo(checklist.quarryCrusher),
          formatYesNo(checklist.govtLandAcquisition),
          formatYesNo(checklist.railwayTrackNoc),
          formatYesNo(checklist.bankIssues),
          formatYesNo(checklist.dumpyardQuarryCheck),
          formatYesNo(checklist.waterbodyNearby),
          formatYesNo(checklist.nearbyHtLine),
          formatYesNo(checklist.templeLand),
          formatYesNo(checklist.futureGovtProjects),
          formatYesNo(checklist.farmLand),
          formatYesNo(checklist.landCleaning),
          formatYesNo(checklist.subDivision),
          formatYesNo(checklist.soilTest),
          formatYesNo(checklist.waterList),
          checklist.fmbSketchPath ? 'Yes' : '',
          checklist.pattaChittaPath ? 'Yes' : ''
        ];
      });
 
      // Combine headers and rows
      const csvContent = [
        headers.join(','),
        ...csvRows.map(row =>
          row.map(cell => {
            // Escape cells containing commas, quotes, or newlines
            const cellStr = String(cell).replace(/"/g, '""');
            return cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')
              ? `"${cellStr}"`
              : cellStr;
          }).join(',')
        )
      ].join('\n');
 
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
     
      link.setAttribute('href', url);
      link.setAttribute('download', `leads_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
     
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
     
      toast.success('CSV downloaded successfully', {
        icon: <Download className="w-5 h-5 text-green-500" />,
        duration: 2000
      });
    } catch (error) {
      console.error('Failed to download CSV:', error);
      toast.error('Failed to download CSV. Please try again.', {
        icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        duration: 3000
      });
    }
  };
 
  const handleView = async (lead) => {
    setIsFetchingLead(true);
    try {
      const loadingToast = toast.loading('Loading lead details...');
      const fullLeadData = await getLeadById(lead._id || lead.id);
      setViewLead(fullLeadData);
      setIsViewMode(true);
      // Fetch calls for this lead
      const allCalls = await callsAPI.getAll();
      const filteredCalls = allCalls.filter(c => {
        if (!c.leadId) return false;
        if (typeof c.leadId === 'object') return c.leadId._id === (lead._id || lead.id);
        return c.leadId === (lead._id || lead.id);
      });
      setCalls(filteredCalls);
      toast.success('Viewing lead details', {
        id: loadingToast,
        icon: '👁️',
        duration: 2000
      });
    } catch (err) {
      console.error('Failed to fetch lead details:', err);
      const errorMessage = err.response?.data?.message || 'Failed to load lead details. Please try again.';
      toast.error(errorMessage, {
        icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        duration: 5000
      });
    } finally {
      setIsFetchingLead(false);
    }
  };
 
  const normalizedLeads = (Array.isArray(leads) ? leads : []).map((lead) => {
    const registeredDate =
      lead.created_at || lead.createdAt || lead.registeredDate
        ? formatDateWithFallback(lead.created_at || lead.createdAt || lead.registeredDate)
        : "N/A";
 
    return {
      ...lead,
      // Map API fields to table fields
      name: lead.mediatorName || lead.landName || "—",
      phone: lead.contactNumber || "—",
      property: lead.propertyType || "—",
      registeredDate,
    };
  });
 
  // Get unique locations from leads data
  const uniqueLeadLocations = [...new Set(
    normalizedLeads
      .map(lead => lead.location)
      .filter(location => location && location.trim() !== "")
  )].sort();
 
  // Filter and paginate leads
  const filteredLeads = normalizedLeads.filter((lead) => {
    const matchesSearch = !searchTerm ||
      lead.mediatorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.landName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.contactNumber?.includes(searchTerm) ||
      lead.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.zone?.toLowerCase().includes(searchTerm.toLowerCase());
 
    // Location filtering
    const matchesLocation = selectedLocation === "all" || lead.location === selectedLocation;
 
    // Enhanced date filtering with better error handling
    let matchesDateFrom = true;
    let matchesDateTo = true;
   
    if (dateFrom || dateTo) {
      const leadDateStr = lead.created_at || lead.createdAt || lead.registeredDate;
     
      if (leadDateStr) {
        try {
          const leadDate = new Date(leadDateStr);
         
          // Check if the date is valid
          if (!isNaN(leadDate.getTime())) {
            if (dateFrom) {
              const fromDate = new Date(dateFrom);
              fromDate.setHours(0, 0, 0, 0); // Start of From date
              matchesDateFrom = leadDate >= fromDate;
            }
           
            if (dateTo) {
              const toDate = new Date(dateTo);
              toDate.setHours(23, 59, 59, 999); // End of To date
              matchesDateTo = leadDate <= toDate;
            }
          } else {
            // If lead date is invalid, exclude it from date-filtered results
            matchesDateFrom = false;
            matchesDateTo = false;
          }
        } catch (error) {
          console.error('Date parsing error:', error);
          // If there's an error parsing dates, exclude the lead
          matchesDateFrom = false;
          matchesDateTo = false;
        }
      } else {
        // If lead has no date, exclude it from date-filtered results
        matchesDateFrom = false;
        matchesDateTo = false;
      }
    }
 
    return matchesSearch && matchesLocation && matchesDateFrom && matchesDateTo;
  });
 
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);
 
  // Main component return
  return (
    <div>
    {(open || isViewMode) ? (
      <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
        {/* Lead Stepper - Full Width Outside Grid - Shows for both new and existing leads */}
        <div className="bg-white rounded-t-lg shadow-md px-3 sm:px-6 py-3 sm:py-4 mb-0">
          <Leads
            data={open ? selectedLead : viewLead}
            currentStep={currentStep}
            onStepChange={setCurrentStep}
            stepperOnly={true}
          />
        </div>
        <div className="w-full">
          <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 rounded-t-none">
            <Leads
              data={open ? selectedLead : viewLead}
              viewMode={!open}
              onClose={open ? () => setOpen(false) : () => setIsViewMode(false)}
              onSubmit={
                handleLeadSubmit}
              currentStep={currentStep}
              onStepChange={setCurrentStep}
              hideStepper={true}
              calls={calls}
            />
          </div>
        </div>
      </div>
    ) : (
        /* Main page content when not editing or viewing */
        <div className="min-h-screen bg-gray-50">
          <div className="bg-white border-b px-4 sm:px-8 py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between max-w-400 mx-auto gap-3 sm:gap-0">
              <div className="w-full sm:w-auto">
                <h1 className="text-xl sm:text-2xl font-semibold text-indigo-700">Leads</h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Leads list · Last updated today</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <Button 
                  variant="ghost" 
                  className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base" 
                  onClick={async () => {
                    // const loadingToast = toast.loading('Refreshing leads...');
                    try {
                      await fetchLeads();
                      // toast.success('Leads refreshed', {
                      //   id: loadingToast,
                      //   icon: <Check className="w-5 h-5 text-green-500" />,
                      //   duration: 2000
                      // });
                    } catch (err) {
                      const errorMessage = err.response?.data?.message || 'Could not refresh leads. Please try again.';
                     
                      // toast.error(errorMessage, {
                      //   id: loadingToast,
                      //   icon: <AlertCircle className="w-5 h-5 text-red-500" />,
                      //   duration: 5000
                      // });
                    }
                  }}
                  disabled={loading}
                >
                  {/* <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> */}
                  Refresh
                </Button>
                {canCreateLead && (
                  <Button 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white flex-1 sm:flex-initial text-sm sm:text-base" 
                    onClick={handleCreate}
                    title="Create new lead"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="max-w-400 mx-auto px-4 sm:px-8 py-4 sm:py-6">
            <Card className="bg-white shadow-sm">
              <div className="p-3 sm:p-6 border-b flex flex-wrap gap-3 sm:gap-4 items-center">
                <div className="relative flex-1 min-w-full sm:min-w-62.5">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search leads..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-300 text-sm sm:text-base"
                  />
                </div>
 
               
 
                {/* Location Filter */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Location:</Label>
                  <Select
                    value={selectedLocation}
                    onValueChange={(value) => {
                      setSelectedLocation(value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[150px] border-gray-300 text-sm sm:text-base">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-lg">
                      <SelectItem value="all">All Locations</SelectItem>
                      {uniqueLeadLocations.map((location, index) => (
                        <SelectItem key={index} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">From:</Label>
                  <Input 
                    type="date" 
                    value={dateFrom} 
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }} 
                    className="w-full sm:w-37.5 border-gray-300 text-sm sm:text-base" 
                    max={dateTo || new Date().toISOString().split('T')[0]} // Prevent future dates and ensure From <= To
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">To:</Label>
                  <Input 
                    type="date" 
                    value={dateTo} 
                    onChange={(e) => {
                      setDateTo(e.target.value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }} 
                    className="w-full sm:w-37.5 border-gray-300 text-sm sm:text-base" 
                    min={dateFrom} // Ensure To >= From
                    max={new Date().toISOString().split('T')[0]} // Prevent future dates
                  />
                </div>
                 {/* CSV Download Button */}
                 <Button
                  variant="outline"
                  onClick={handleDownloadCSV}
                  disabled={filteredLeads.length === 0}
                  className="hover:bg-indigo-50 w-full sm:w-auto text-sm sm:text-base"
                  title="Download leads as CSV"
                >
                  <Download className="h-4 w-4 mr-0 sm:mr-0" />
                  {/* <span className="sm:inline hidden">Download</span>x */}
                </Button>
 
                {/* Clear Date Filters Button */}
                {(dateFrom || dateTo) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDateFrom("");
                      setDateTo("");
                      setCurrentPage(1);
                    }}
                    className="text-gray-600 border-gray-300 w-full sm:w-auto text-xs sm:text-sm"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Clear Dates
                  </Button>
                )}
              </div>
 
              <div className="overflow-x-auto">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="border-b bg-gray-50">
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Zone</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Lead Stage</TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="bg-white divide-y divide-gray-200">
                    {console.log("paginatedLeads", paginatedLeads)}
                    {paginatedLeads.map((lead) => (
                      <TableRow key={lead._id || lead.id || `lead-${Math.random()}`} className="hover:bg-gray-50 transition-colors">
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{lead.lead_id || lead.id || "—"}</TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{lead.name}</TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{lead.phone}</TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{lead.location || "—"}</TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{lead.zone || "—"}</TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{lead.property}</TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-center">
                          <span className={`inline-flex px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                            String(lead.lead_stage) == "Enquired" ? "bg-blue-100 text-blue-700" :
                            String(lead.lead_stage) == "Lead allocated" ? "bg-purple-100 text-purple-700" :
                            String(lead.lead_stage) == "First called" ? "bg-green-100 text-green-700" :
                            String(lead.lead_stage) == "Site visit" ? "bg-emerald-100 text-emerald-700" :
                            String(lead.lead_stage) == "lost" ? "bg-red-100 text-red-700" :
                            String(lead.lead_stage) == "hold" ? "bg-amber-100 text-amber-700" :
                            String(lead.lead_stage) == "pending" ? "bg-orange-100 text-orange-700" :
                            "bg-gray-100 text-gray-700"
                          }`}>
                            {lead.lead_stage || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-white border shadow-lg">
                              <DropdownMenuItem
                                onClick={() => handleView(lead)}
                                className="cursor-pointer"
                                disabled={isFetchingLead}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(lead)}
                                className="cursor-pointer"
                                disabled={isFetchingLead}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteLead(lead)}
                                className="cursor-pointer text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
 
              {/* {loading && <div className="text-center py-12 text-gray-500"><p>Loading leads...</p></div>} */}
              {error && <div className="text-center py-12 text-red-500"><p>Error: {error}</p></div>}
              {!loading && !error && filteredLeads.length === 0 && <div className="text-center py-12 text-gray-500"><p>No leads found matching your criteria.</p></div>}

              <div className="px-4 sm:px-6 py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredLeads.length)} of {filteredLeads.length} results
                </p>
                <div className="flex gap-2 w-full sm:w-auto justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="text-gray-700 flex-1 sm:flex-initial text-xs sm:text-sm"
                  >
                    Previous
                  </Button>
                  <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-600 flex items-center whitespace-nowrap">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="text-gray-700 flex-1 sm:flex-initial text-xs sm:text-sm"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
     
      {/* Simple Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="relative w-full max-w-md mx-4 bg-white rounded-lg shadow-xl">
            <div className="p-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-center text-gray-900">
                Delete Lead
              </h3>
              <p className="mt-2 text-sm text-center text-gray-600">
                Are you sure you want to delete "{leadToDelete?.mediatorName || 'this lead'}"? This action cannot be undone.
              </p>
              <div className="mt-6 flex gap-3">
                <Button
                  onClick={handleCancelDelete}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmDelete}
                  variant="destructive"
                  className="flex-1"
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
 
 