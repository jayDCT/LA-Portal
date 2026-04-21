import React, { useState, useEffect } from "react";
import { useMediators } from "../context/MediatorsContext.jsx";
import { useMaster } from "../context/Mastercontext.jsx";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLeads } from "../context/LeadsContext.jsx";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { useEntityAction } from "@/hooks/useEntityAction";
import { leadsAPI } from "../services/api";
   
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
  ChevronDown,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  User,
  Calendar,
  FileText,
  Building2,
  Search,
  X,
} from "lucide-react";
import { formatDisplayDate } from "@/utils/dateUtils";
import PhoneInput from "@/components/ui/PhoneInput";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getTheme } from "@/utils/authStorage";

function Mediators() {
  const { mediators, loading, error, fetchMediators, refetchMediators, createMediator, updateMediator, deleteMediator } = useMediators();
  const { masters, fetchTypes, fetchLocations } = useMaster();
  const { leads, fetchLeads } = useLeads();
  const [open, setOpen] = useState(false);
  const [selectedMediator, setSelectedMediator] = useState(null);
  const [viewMediator, setViewMediator] = useState(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExecutive, setSelectedExecutive] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;//checked

  const { handleDelete, canPerformAction, confirmModal } = useEntityAction('mediator');
  const [loadingLeads, setLoadingLeads] = useState(false); // Added state for loading leads
  const [showLeadsModal, setShowLeadsModal] = useState(false); // Added state for popup modal
  const [selectedMediatorLeads, setSelectedMediatorLeads] = useState([]); // Added state for selected mediator leads
  const [allLeads, setAllLeads] = useState([]); // Separate state for all leads without filtering

   useEffect(() => {
    fetchMediators();
    fetchTypes();
    fetchLocations();
    fetchLeads(); // Fetch leads data
    fetchAllLeadsForCounting(); // Fetch all leads for accurate counting
  }, []);

  // Fetch all leads without role-based filtering for accurate lead count
  const fetchAllLeadsForCounting = async () => {
    try {
      const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
      const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
      let adminId = null;

      if (userRole === 'admin' || userRole === 'super_admin') {
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            adminId = parsed._id || parsed.id || parsed.user_id;
          } catch (e) {
            console.error('Error parsing user data for adminId:', e);
          }
        }
      }

      const allLeadsData = await leadsAPI.getAllLeads(null, userRole, adminId);
      setAllLeads(allLeadsData);
    } catch (error) {
      console.error('Failed to fetch all leads for counting:', error);
    }
  };

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedExecutive, locationFilter, dateFrom, dateTo]);

  // Extract unique locations from mediators for dropdown
  const uniqueLocations = [...new Set(mediators
    .filter(mediator => mediator.location && mediator.location.trim() !== '')
    .map(mediator => mediator.location.trim())
  )].sort();

  const [formData, setFormData] = useState({
    mediatorName: "",
    email: "",
    phonePrimary: "+91",
    phoneSecondary: "",
    type: "",
    panNumber: "",
    aadhaarNumber: "",
    location: "",
    linkedExecutive: "",
    officeIndividual: "",
    address: "",
    userType: "mediator", // New field to track mediator or owner
  });

  const [files, setFiles] = useState({
    pan_upload: null,
    aadhar_upload: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const filteredMediators = mediators.filter((mediator) => {
    const matchesSearch =
      searchTerm === "" ||
      mediator.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mediator.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mediator.phone_primary?.includes(searchTerm) ||
      mediator._id?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesExecutive =
      selectedExecutive === "" || mediator.linked_executive === selectedExecutive;

    const matchesLocation = locationFilter === "all" ||
      (mediator.location && mediator.location.toLowerCase() === locationFilter.toLowerCase());

    // Enhanced date filtering with better error handling
    let matchesDateFrom = true;
    let matchesDateTo = true;
    
    if (dateFrom || dateTo) {
      const mediatorDateStr = mediator.created_at || mediator.createdAt;
      
      if (mediatorDateStr) {
        try {
          const mediatorDate = new Date(mediatorDateStr);
          
          // Check if the date is valid
          if (!isNaN(mediatorDate.getTime())) {
            if (dateFrom) {
              const fromDate = new Date(dateFrom);
              fromDate.setHours(0, 0, 0, 0); // Start of From date
              matchesDateFrom = mediatorDate >= fromDate;
            }
            
            if (dateTo) {
              const toDate = new Date(dateTo);
              toDate.setHours(23, 59, 59, 999); // End of To date
              matchesDateTo = mediatorDate <= toDate;
            }
          } else {
            // If mediator date is invalid, exclude it from date-filtered results
            matchesDateFrom = false;
            matchesDateTo = false;
          }
        } catch (error) {
          console.error('Date parsing error:', error);
          // If there's an error parsing dates, exclude the mediator
          matchesDateFrom = false;
          matchesDateTo = false;
        }
      } else {
        // If mediator has no date, exclude it from date-filtered results
        matchesDateFrom = false;
        matchesDateTo = false;
      }
    }

    return matchesSearch && matchesExecutive && matchesLocation && matchesDateFrom && matchesDateTo;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredMediators.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMediators = filteredMediators.slice(startIndex, endIndex);
 const theme = getTheme();
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleFileChange = (field, file) => {
    setFiles((prev) => ({
      ...prev,
      [field]: file,
    }));
  };

  const handleCreate = () => {
    setSelectedMediator(null);
    setOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.mediatorName.trim()) {
      newErrors.mediatorName = "Name is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    }
    if (!formData.phonePrimary.trim()) {
      newErrors.phonePrimary = "Phone Primary is required";
    }
    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    }
    
    // Additional validations for mediators only
    if (formData.userType === "mediator") {
      if (!formData.type.trim()) {
        newErrors.type = "Type is required";
      }
      if (!formData.panNumber.trim()) {
        newErrors.panNumber = "PAN Number is required";
      }
      if (!formData.aadhaarNumber.trim()) {
        newErrors.aadhaarNumber = "Aadhaar Number is required";
      }
      if (!formData.linkedExecutive.trim()) {
        newErrors.linkedExecutive = "Executive is required";
      }
      if (!formData.officeIndividual.trim()) {
        newErrors.officeIndividual = "Office Individual is required";
      }
     
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      const apiData = {
        name: formData.mediatorName,
        email: formData.email,
        phone_primary: formData.phonePrimary,
        phone_secondary: formData.phoneSecondary,
        location: formData.location,
        user_type: formData.userType, // Send user type to backend
        // Include mediator-specific fields only if mediator
        ...(formData.userType === "mediator" && {
          category: formData.type,
          pan_number: formData.panNumber,
          aadhar_number: formData.aadhaarNumber,
          linked_executive: formData.linkedExecutive,
          mediator_type: formData.officeIndividual,
          address: formData.address,
        }),
      };

      if (selectedMediator) {
        await updateMediator(selectedMediator._id, apiData);
      } else {
        await createMediator(apiData, files);
      }

      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error saving mediator:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefresh = () => {
    setSearchTerm("");
    setSelectedExecutive("");
    setLocationFilter("all");
    setDateFrom("");
    setDateTo("");
    refetchMediators();
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedExecutive("");
    setLocationFilter("all");
    setDateFrom("");
    setDateTo("");
  };

  const resetForm = () => {
    setFormData({
      mediatorName: "",
      email: "",
      phonePrimary: "",
      phoneSecondary: "",
      type: "",
      panNumber: "",
      aadhaarNumber: "",
      location: "",
      linkedExecutive: "",
      officeIndividual: "",
      address: "",
      userType: "mediator",
    });
    setFiles({ pan_upload: null, aadhar_upload: null });
    setErrors({});
    setSelectedMediator(null);
  };

  const handleEdit = (mediator) => {
    setSelectedMediator(mediator);
    setOpen(true);

    let addressDisplay = "";
    if (mediator.address) {
      if (typeof mediator.address === 'object') {
        const addr = mediator.address;
        const parts = [];
        if (addr.street) parts.push(addr.street);
        if (addr.city) parts.push(addr.city);
        if (addr.state) parts.push(addr.state);
        if (addr.pincode) parts.push(addr.pincode);
        addressDisplay = parts.join(", ");
      } else {
        addressDisplay = mediator.address;
      }
    }

    setFormData({
      mediatorName: mediator.name || "",
      email: mediator.email || "",
      phonePrimary: mediator.phone_primary || "",
      phoneSecondary: mediator.phone_secondary || "",
      type: mediator.category || "",
      panNumber: mediator.pan_number || "",
      aadhaarNumber: mediator.aadhar_number || "",
      location: mediator.location || "",
      linkedExecutive: mediator.linked_executive || "",
      officeIndividual: mediator.mediator_type || "",
      address: addressDisplay,
      userType: mediator.user_type || "mediator",
    });
  };

  const handleView = (mediator) => {
    setViewMediator(mediator);
    setIsViewMode(true);
  };

  const handleDeleteMediator = (mediator) => {
    const deleteState = canPerformAction(mediator, 'delete');
    if (!deleteState.enabled) {
      return;
    }

    handleDelete(mediator, async () => {
      await deleteMediator(mediator._id);
    }, mediator.name);
  };

  const getLeadCountForMediator = (mediatorPhone) => {
    if (!mediatorPhone || !allLeads) return 0;
  let phoneVariations = [mediatorPhone];
  
  // If mediatorPhone starts with +91, add variation without +91
  if (mediatorPhone.startsWith('+91')) {
    const withoutPrefix = mediatorPhone.substring(3);
    phoneVariations.push(withoutPrefix);
  }
  
  // If mediatorPhone doesn't start with +91, add variation with +91
  if (!mediatorPhone.startsWith('+91')) {
    phoneVariations.push(`+91${mediatorPhone}`);
  }
  
  const matchingLeads = allLeads.filter(lead => {
    const leadContactNumber = lead.contactNumber || lead.contact_number;
    
    // Check if lead contact number matches any variation
    return phoneVariations.some(variation => leadContactNumber === variation);
  });
  
  return matchingLeads.length;
};

const handleShowLeads = async (mediator) => {
  setLoadingLeads(true);
  setShowLeadsModal(true);

  try {
    // Prepare phone number variations for matching (same logic as getLeadCountForMediator)
    let phoneVariations = [mediator.phone_primary];

    // If mediatorPhone starts with +91, add variation without +91
    if (mediator.phone_primary && mediator.phone_primary.startsWith('+91')) {
      const withoutPrefix = mediator.phone_primary.substring(3);
      phoneVariations.push(withoutPrefix);
    }

    // If mediatorPhone doesn't start with +91, add variation with +91
    if (mediator.phone_primary && !mediator.phone_primary.startsWith('+91')) {
      phoneVariations.push(`+91${mediator.phone_primary}`);
    }

    // Filter leads that match the mediator's primary phone number
    const matchingLeads = allLeads.filter(lead => {
      const leadContactNumber = lead.contactNumber || lead.contact_number;

      // Check if lead contact number matches any variation
      return phoneVariations.some(variation => leadContactNumber === variation);
    });

    setSelectedMediatorLeads(matchingLeads);
  } catch (error) {
    console.error('Error fetching leads:', error);
  } finally {
    setLoadingLeads(false);
  }
};

const handleCloseLeadsModal = () => {
  setShowLeadsModal(false);
  setSelectedMediatorLeads([]);
};

return (
  <div className="min-h-screen bg-gray-50">
    {/* FORM VIEW */}
    {open && (
      <div className="p-2 sm:p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
          {/* Enhanced Header */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-0">
            <div className="flex items-start gap-3 sm:gap-4 w-full sm:w-auto">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
                className="bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white hover:shadow-md transition-all duration-200 border-slate-200 shrink-0"
              >
                <ChevronLeft className="h-5 w-5 text-slate-700" />
              </Button>
              <div className="flex-1 sm:flex-initial">
                <div className="flex items-center gap-2 sm:gap-3">
                  <h1   style={{ color: theme }} className="text-lg sm:text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                    {selectedMediator ? "Edit Mediator" : "Add New Mediator"}
                  </h1>
                </div>
                <p className="text-slate-600 text-xs sm:text-sm mt-2 flex items-center gap-2">
                  <User className="h-3 w-3 sm:h-4 sm:w-4" />
                  {selectedMediator ? "Update the mediator details below" : "Fill in the details to create a new mediator"}
                </p>
              </div>
            </div>
          </div>

            {/* Enhanced Form Card */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm overflow-hidden">
              <div  style={{ backgroundColor: theme }} className="h-1.5 bg-indigo-500" />
              <CardHeader className="bg-gradient-to-br from-slate-50 to-blue-50/30 border-b border-slate-100 p-2 sm:p-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 bg-indigo-100 rounded-lg">
                    <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base sm:text-xl text-slate-800">Mediator Information</CardTitle>
                    <CardDescription className="text-xs sm:text-sm text-slate-600">Personal and contact details</CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-8">
                {/* User Type Selection Checkboxes */}
                <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                  <Label className="text-slate-700 font-semibold text-sm mb-3 block flex items-center gap-2">
                    <User className="h-4 w-4 text-blue-600" />
                    Select User Type
                  </Label>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="mediatorCheckbox"
                        checked={formData.userType === "mediator"}
                        onChange={() => handleInputChange("userType", "mediator")}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="mediatorCheckbox" className="text-sm font-medium text-slate-700 cursor-pointer">
                        Mediator
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="ownerCheckbox"
                        checked={formData.userType === "owner"}
                        onChange={() => handleInputChange("userType", "owner")}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="ownerCheckbox" className="text-sm font-medium text-slate-700 cursor-pointer">
                        Owner
                      </label>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    {formData.userType === "mediator" 
                      ? "All mediator fields will be displayed" 
                      : "Only basic contact information will be displayed for owners"}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {/* Form Fields with Icons */}
                <div className="space-y-2">
                  <Label htmlFor="mediatorName" className="text-slate-700 font-medium flex items-center gap-2">
                    <User className="h-4 w-4 text-slate-500" />
                    Mediator Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="mediatorName"
                    value={formData.mediatorName}
                    onChange={(e) => handleInputChange("mediatorName", e.target.value)}
                    placeholder="Enter mediator name"
                    className={`bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all ${
                      errors.mediatorName ? "border-red-500" : ""
                    }`}
                  />
                  {errors.mediatorName && (
                    <p className="text-red-500 text-sm">{errors.mediatorName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-700 font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-500" />
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Enter email address"
                    className={`bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all ${
                      errors.email ? "border-red-500" : ""
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <PhoneInput
                    label={
                      <span className="text-slate-700 font-medium flex items-center gap-2">
                        <Phone className="h-4 w-4 text-slate-500" />
                        Primary Phone Number: <span className="text-red-500">*</span>
                      </span>
                    }
                    value={formData.phonePrimary}
                    onChange={(value) => handleInputChange("phonePrimary", value)}
                    placeholder="Enter primary phone"
                    required={true}
                    showValidation={true}
                    width="565px"
                    className={`bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all ${
                      errors.phonePrimary ? "border-red-500" : ""
                    }`}
                  />
                  {errors.phonePrimary && (
                    <p className="text-red-500 text-sm">{errors.phonePrimary}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <PhoneInput
                    label={
                      <span className="text-slate-700 font-medium flex items-center gap-2">
                        <Phone className="h-4 w-4 text-slate-500" />
                        Secondary Phone Number:
                      </span>
                    }
                    value={formData.phoneSecondary}
                    onChange={(value) => handleInputChange("phoneSecondary", value)}
                    placeholder="Enter secondary phone"
                    required={false}
                    showValidation={true}
                    className="bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all"
                  />
                </div>

                {/* Mediator-specific fields - only show when mediator is selected */}
                {formData.userType === "mediator" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="type" className="text-slate-700 font-medium flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-500" />
                        Type <span className="text-red-500">*</span>
                      </Label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            className={`w-full justify-between bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-all h-10 ${
                              errors.type ? "border-red-500" : ""
                            }`}
                          >
                            <span className="text-slate-700 truncate">{formData.type || "Select type"}</span>
                            <ChevronDown className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent 
                          align="end"
                          className="w-[--radix-dropdown-menu-trigger-width] bg-white border-slate-200 shadow-lg"
                        >
                          {masters.types && masters.types.length > 0 ? (
                            masters.types.map((type) => (
                              <DropdownMenuItem
                                key={type.id}
                                onClick={() => handleInputChange("type", type.name)}
                                className="cursor-pointer hover:bg-indigo-50 focus:bg-indigo-50 transition-colors"
                              >
                                {type.name}
                              </DropdownMenuItem>
                            ))
                          ) : (
                            <DropdownMenuItem disabled>No types available</DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {errors.type && (
                        <p className="text-red-500 text-sm">{errors.type}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="panNumber" className="text-slate-700 font-medium flex items-center gap-2">
                        <FileText className="h-4 w-4 text-slate-500" />
                        PAN Number <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="panNumber"
                        value={formData.panNumber}
                        onChange={(e) => handleInputChange("panNumber", e.target.value)}
                        placeholder="Enter PAN number"
                        className={`bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all ${
                          errors.panNumber ? "border-red-500" : ""
                        }`}
                      />
                      {errors.panNumber && (
                        <p className="text-red-500 text-sm">{errors.panNumber}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="aadhaarNumber" className="text-slate-700 font-medium flex items-center gap-2">
                        <FileText className="h-4 w-4 text-slate-500" />
                        Aadhaar Number <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="aadhaarNumber"
                        type="number"
                        value={formData.aadhaarNumber}
                        onChange={(e) => handleInputChange("aadhaarNumber", e.target.value)}
                        placeholder="Enter Aadhaar number"
                        className={`bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all ${
                          errors.aadhaarNumber ? "border-red-500" : ""
                        }`}
                      />
                      {errors.aadhaarNumber && (
                        <p className="text-red-500 text-sm">{errors.aadhaarNumber}</p>
                      )}
                    </div>
                      <div className="space-y-2">
                  <Label htmlFor="linkedExecutive" className="text-slate-700 font-medium flex items-center gap-2">
                    <User className="h-4 w-4 text-slate-500" />
                    Link an Executive <span className="text-red-500">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-between bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-all h-10 ${
                          errors.linkedExecutive ? "border-red-500" : ""
                        }`}
                      >
                        <span className="text-slate-700 truncate">{formData.linkedExecutive || "Select executive"}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="end"
                      className="w-[--radix-dropdown-menu-trigger-width] bg-white border-slate-200 shadow-lg"
                    >
                      {["Executive 1", "Executive 2", "Executive 3"].map((exec) => (
                        <DropdownMenuItem
                          key={exec}
                          onClick={() => handleInputChange("linkedExecutive", exec)}
                          className="cursor-pointer hover:bg-indigo-50 focus:bg-indigo-50 transition-colors"
                        >
                          {exec}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {errors.linkedExecutive && (
                    <p className="text-red-500 text-sm">{errors.linkedExecutive}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="officeIndividual" className="text-slate-700 font-medium flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-500" />
                    Office / Individual <span className="text-red-500">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-between bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-all h-10 ${
                          errors.officeIndividual ? "border-red-500" : ""
                        }`}
                      >
                        <span className="text-slate-700 truncate">{formData.officeIndividual || "Select type"}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="end"
                      className="w-[--radix-dropdown-menu-trigger-width] bg-white border-slate-200 shadow-lg"
                    >
                      {["Office", "Individual"].map((type) => (
                        <DropdownMenuItem
                          key={type}
                          onClick={() => handleInputChange("officeIndividual", type)}
                          className="cursor-pointer hover:bg-indigo-50 focus:bg-indigo-50 transition-colors"
                        >
                          {type}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {errors.officeIndividual && (
                    <p className="text-red-500 text-sm">{errors.officeIndividual}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="panUpload" className="text-slate-700 font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    PAN Upload 
                  </Label>
                  <div className="relative">
                    <Input
                      id="panUpload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange("pan_upload", e.target.files[0])}
                      className="hidden"
                    />
                    <label
                      htmlFor="panUpload"
                      className={`flex items-center justify-center w-full h-10 px-4 bg-white border-2 border-dashed rounded-lg hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer group ${
                        errors.panUpload ? "border-red-500" : "border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-100 rounded group-hover:bg-indigo-200 transition-colors">
                          <FileText className="h-4 w-4 text-indigo-600" />
                        </div>
                        <span className="text-sm text-slate-600 group-hover:text-indigo-700 transition-colors">
                          {files.pan_upload ? "Change file" : "Choose file"}
                        </span>
                      </div>
                    </label>
                  </div>
                  {errors.panUpload && (
                    <p className="text-red-500 text-sm">{errors.panUpload}</p>
                  )}
                  {files.pan_upload && (
                    <div className="flex items-center gap-2 p-2 bg-indigo-50 border border-indigo-200 rounded-lg">
                      <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
                      <p className="text-xs text-indigo-700 font-medium truncate flex-1">
                        {files.pan_upload.name}
                      </p>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleFileChange("pan_upload", null);
                        }}
                        className="p-1 hover:bg-indigo-200 rounded transition-colors"
                      >
                        <X className="h-3 w-3 text-indigo-600" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aadharUpload" className="text-slate-700 font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    Aadhaar Upload
                  </Label>
                  <div className="relative">
                    <Input
                      id="aadharUpload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange("aadhar_upload", e.target.files[0])}
                      className="hidden"
                    />
                    <label
                      htmlFor="aadharUpload"
                      className={`flex items-center justify-center w-full h-10 px-4 bg-white border-2 border-dashed rounded-lg hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer group ${
                        errors.aadharUpload ? "border-red-500" : "border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-100 rounded group-hover:bg-indigo-200 transition-colors">
                          <FileText className="h-4 w-4 text-indigo-600" />
                        </div>
                        <span className="text-sm text-slate-600 group-hover:text-indigo-700 transition-colors">
                          {files.aadhar_upload ? "Change file" : "Choose file"}
                        </span>
                      </div>
                    </label>
                  </div>
                  {errors.aadharUpload && (
                    <p className="text-red-500 text-sm">{errors.aadharUpload}</p>
                  )}
                  {files.aadhar_upload && (
                    <div className="flex items-center gap-2 p-2 bg-indigo-50 border border-indigo-200 rounded-lg">
                      <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
                      <p className="text-xs text-indigo-700 font-medium truncate flex-1">
                        {files.aadhar_upload.name}
                      </p>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleFileChange("aadhar_upload", null);
                        }}
                        className="p-1 hover:bg-indigo-200 rounded transition-colors"
                      >
                        <X className="h-3 w-3 text-indigo-600" />
                      </button>
                    </div>
                  )}
                </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="location" className="text-slate-700 font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-500" />
                    Location <span className="text-red-500">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-between bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-all h-10 ${
                          errors.location ? "border-red-500" : ""
                        }`}
                      >
                        <span className="text-slate-700 truncate">{formData.location || "Select location"}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="end"
                      className="w-[--radix-dropdown-menu-trigger-width] bg-white border-slate-200 shadow-lg"
                    >
                      {masters.locations && masters.locations.length > 0 ? (
                        masters.locations.map((loc) => (
                          <DropdownMenuItem
                            key={loc.id}
                            onSelect={() => handleInputChange("location", loc.name)}
                            className="cursor-pointer hover:bg-indigo-50 focus:bg-indigo-50 transition-colors"
                          >
                            {loc.name}
                          </DropdownMenuItem>
                        ))
                      ) : (
                        <DropdownMenuItem disabled>No locations available</DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {errors.location && (
                    <p className="text-red-500 text-sm">{errors.location}</p>
                  )}
                </div>

              

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="address" className="text-slate-700 font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-500" />
                    Address
                  </Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    placeholder="Enter complete address"
                    rows={3}
                    className="bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all resize-none"
                  />
                </div>
                </div>
              </CardContent>
              
              <div className="border-t border-slate-100 px-8 py-4 bg-slate-50/50 flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    resetForm();
                  }}
                  className="border-slate-300 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </Button>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={handleSave}
                      disabled={isSubmitting}
                      loading={isSubmitting}
                    >
                      {isSubmitting 
                        ? (selectedMediator ? "Updating..." : "Adding...") 
                        : (selectedMediator ? "Update Mediator" : "Add Mediator")
                      }
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {selectedMediator 
                      ? "Save changes to this mediator" 
                      : "Create the new mediator"
                    }
                  </TooltipContent>
                </Tooltip>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* VIEW MODE */}
      {isViewMode && (
        <div className="p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setIsViewMode(false)}
                  className="bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white hover:shadow-md transition-all duration-200 border-slate-200"
                >
                  <ChevronLeft className="h-5 w-5 text-slate-700" />
                </Button>
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                      View Mediator
                    </h1>
                  </div>
                  <p className="text-slate-600 text-sm mt-2 flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    View the mediator details below
                  </p>
                </div>
              </div>
            </div>

            {viewMediator && (
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-blue-500 to-purple-500" />
                <CardHeader className="bg-gradient-to-br from-slate-50 to-blue-50/30 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <User className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div>
                        <CardTitle className="text-xl text-slate-800">Mediator Information</CardTitle>
                        <CardDescription className="text-slate-600">Personal and contact details</CardDescription>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                      Active
                    </span>
                  </div>
                </CardHeader>
                
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8">
                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <User className="h-3.5 w-3.5" />
                      Mediator Name
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium">
                      {viewMediator.name || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.email || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5" />
                      Phone Primary
                    </Label>
                    
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.phone_primary || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5" />
                      Phone Secondary
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.phone_secondary || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5" />
                      Type
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 border border-indigo-200">
                        {viewMediator.category || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5" />
                      PAN Number
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-mono text-sm">
                      {viewMediator.pan_number || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5" />
                      Aadhaar Number
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-mono text-sm">
                      {viewMediator.aadhar_number || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" />
                      Location
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.location || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <User className="h-3.5 w-3.5" />
                      Linked Executive
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.linked_executive || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5" />
                      Office / Individual
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.mediator_type || '-'}
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" />
                      Address
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800 min-h-[60px]">
                      {viewMediator.address || '-'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      Created Date
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800">
                      {viewMediator.created_at ? new Date(viewMediator.created_at).toLocaleDateString() : '-'}
                    </div>
                  </div>

                  {/* <div className="space-y-2">
                    <Label className="text-slate-600 font-medium text-sm flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5" />
                      Mediator ID
                    </Label>
                    <div className="p-3 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-mono text-xs">
                      {viewMediator._id || '-'}
                    </div>
                  </div> */}
                </CardContent>
                
                <div className="border-t border-slate-100 px-8 py-4 bg-slate-50/50 flex justify-end gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsViewMode(false)}
                    className="border-slate-300 hover:bg-slate-100 transition-colors"
                  >
                    Back to List
                  </Button>
                  <Button
                    onClick={() => {
                      handleEdit(viewMediator);
                      setIsViewMode(false);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Mediator
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {!open && !isViewMode && (
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <div className="bg-white border-b px-4 sm:px-8 py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between max-w-[1600px] mx-auto gap-3 sm:gap-0">
              <div className="w-full sm:w-auto">
                <h1 className="text-xl sm:text-2xl font-semibold" style={{ color: theme }}>Mediators</h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Mediator list · Last updated today</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base"
                      onClick={refetchMediators}
                      disabled={loading}
                    >
                      {/* <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> */}
                      Refresh
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Refresh the mediators list to get the latest data
                  </TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                     style={{ backgroundColor: theme }}
                      onClick={handleCreate}
                      className="flex-1 sm:flex-initial text-sm sm:text-base"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Create a new mediator
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-4 sm:py-6">
            <Card className="bg-white shadow-sm">
              {/* Filters */}
              <div className="p-3 sm:p-6 border-b flex flex-wrap gap-3 sm:gap-4 items-center">
                <div className="relative flex-1 min-w-full sm:min-w-[250px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search mediators..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-300 text-sm sm:text-base"
                  />
                </div>

                 <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Location:</Label>
                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="all">All Locations</option>
                    {uniqueLocations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">From:</Label>
                  <Input 
                    type="date" 
                    value={dateFrom} 
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                    }} 
                    className="w-full sm:w-[150px] border-gray-300 text-sm sm:text-base" 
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
                    }} 
                    className="w-full sm:w-[150px] border-gray-300 text-sm sm:text-base" 
                    min={dateFrom} // Ensure To >= From
                    max={new Date().toISOString().split('T')[0]} // Prevent future dates
                  />
                </div>
 
                {(dateFrom || dateTo) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDateFrom("");
                      setDateTo("");
                    }}
                    className="w-full sm:w-auto text-xs sm:text-sm"
                    // className="text-gray-600 border-gray-300"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Clear Dates
                  </Button>
                )}
 
               
              </div>
 
              {/* Table */}
              <div className="overflow-x-auto">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="border-b bg-gray-50">
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ID
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </TableHead>
                     
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Registered Date
                      </TableHead>
                       <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lead Count
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan="8" className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            <span>Loading mediators...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                    //  : error ? (
                    //   <TableRow>
                    //     <TableCell colSpan="8" className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-red-500 text-center">
                    //       <div className="flex items-center justify-center space-x-2">
                    //         <X className="h-4 w-4" />
                    //         <span>Error: {error}</span>
                    //       </div>
                    //     </TableCell>
                    //   </TableRow>
                    // )
                     : filteredMediators.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan="8" className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                          No mediators found
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedMediators.map((mediator) => (
                        <TableRow key={mediator._id} className="hover:bg-gray-50">
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {mediator.mediator_id || 'N/A'}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {mediator.name || 'N/A'}
                          </TableCell>
                          {/* <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap">
                            <span className="px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {mediator.category || 'N/A'}
                            </span>
                          </TableCell> */}
                           <TableCell>
                                    <span className={`px-2 py-1 rounded-full text-xs ${mediator.user_type === 'owner' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {mediator.user_type || 'Mediator'}
                                    </span>
                                </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {mediator.phone_primary || 'N/A'}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {mediator.email || 'N/A'}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {mediator.location || 'N/A'}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {mediator.created_at ? new Date(mediator.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: '2-digit',
                              year: 'numeric'
                            }) : 'N/A'}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                            <button
                              onClick={() => handleShowLeads(mediator)}
                              className="text-blue-600 hover:text-blue-800 font-medium hover:underline cursor-pointer"
                              disabled={!mediator.phone_primary}
                            >
                              {getLeadCountForMediator(mediator.phone_primary)}
                            </button>
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open menu</span>
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="bg-white text-gray-900 border border-gray-200 shadow-md"
                              >
                                <DropdownMenuItem onClick={() => handleView(mediator)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  <span>View</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleEdit(mediator)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  <span>Edit</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteMediator(mediator)}
                                  disabled={!canPerformAction(mediator, 'delete').enabled}
                                  className="text-red-600 focus:bg-red-50"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  <span>Delete</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
 
              {/* Pagination */}
              <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between border-t border-gray-200 gap-3 sm:gap-0">
                <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                  Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(endIndex, filteredMediators.length)}</span> of{' '}
                  <span className="font-medium">{filteredMediators.length}</span> results
                </div>
                <div className="flex gap-2 w-full sm:w-auto justify-center">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="flex-1 sm:flex-initial text-xs sm:text-sm"
                  >
                    Previous
                  </Button>
                  <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-600 flex items-center whitespace-nowrap">
                    Page {currentPage} of {totalPages || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="flex-1 sm:flex-initial text-xs sm:text-sm"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </Card>
          </div>
 
        </div>
      )}

        {/* Leads Popup Modal */}
            {showLeadsModal && (
<div className="fixed inset-0 bg-indigo-600/20 backdrop-blur-sm flex items-center justify-center z-50">                <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800">
                      Leads Details ({selectedMediatorLeads.length} leads found)
                    </h2>
                    <button
                      onClick={handleCloseLeadsModal}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {loadingLeads ? (
                      <div className="flex items-center justify-center py-8">
                        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                        <span>Loading leads...</span>
                      </div>
                    ) : selectedMediatorLeads.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        No leads found for this mediator
                      </div>
                    ) : (
                      <Table className="w-full">
                        <TableHeader>
                          <TableRow className="border-b bg-gray-50">
                            <TableHead className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Lead ID</TableHead>
                            <TableHead className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</TableHead>
                            <TableHead className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Contact Number</TableHead>
                            <TableHead className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</TableHead>
                            <TableHead className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Stage</TableHead>
                            <TableHead className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Created Date</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody className="bg-white divide-y divide-gray-200">
                          {selectedMediatorLeads.map((lead) => (
                            <TableRow key={lead._id} className="hover:bg-gray-50">
                              <TableCell className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                #{lead.lead_id|| 'N/A'}
                              </TableCell>
                              <TableCell className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                {lead.mediatorName || lead.name || 'N/A'}
                              </TableCell>
                              <TableCell className="px-3 py-2 whitespace-nowrap text-sm text-gray-600">
                                {lead.contactNumber || lead.contact_number || 'N/A'}
                              </TableCell>
                              <TableCell className="px-3 py-2 whitespace-nowrap">
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  {lead.leadStatus || lead.lead_status || 'Active'}
                                </span>
                              </TableCell>
                              <TableCell className="px-3 py-2 whitespace-nowrap text-sm text-gray-600">
                                {lead.lead_stage || lead.stage || 'N/A'}
                              </TableCell>
                              <TableCell className="px-3 py-2 whitespace-nowrap text-sm text-gray-600">
                                {lead.created_at ? new Date(lead.created_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: '2-digit',
                                  year: 'numeric'
                                }) : 'N/A'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </div>
                  
                  <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
                    <Button
                      onClick={handleCloseLeadsModal}
                      className="bg-gray-600 hover:bg-gray-700 text-white"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            )}
      

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={confirmModal.onClose}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmText={confirmModal.confirmText}
        cancelText="Cancel"
        variant={confirmModal.variant}
        loading={confirmModal.loading}
      />
    </div>
  );
}

export default Mediators;