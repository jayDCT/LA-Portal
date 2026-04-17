import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { Search, MoreVertical, RefreshCw, Eye, ChevronDown, AlertCircle, X ,Edit, Filter } from "lucide-react";
import { toast } from "react-hot-toast";
import { formatCallDate } from "@/utils/dateUtils";
import { useLeads } from "../context/LeadsContext";
import { callsAPI } from "../services/api";
import Modal from "@/components/ui/modal";
import Leads from "../pages/Leads";
import LeadStepper from "@/components/ui/LeadStepper";
// import { getToken } from "@/utils/authStorage";
import { getTheme } from "@/utils/authStorage";
const getStatusBadge = (status) => {
  switch (status?.toUpperCase()) {
    case 'APPROVED':
      return 'bg-green-100 text-green-800';
    
    default:
      return 'bg-gray-100 text-gray-800';
  }
};
 
export default function ApprovedLeads() {
  const { approvedLeads, loading, error, fetchApprovedLeads, fetchPurchasedLeads, updateLead , getCurrentUserRole } = useLeads();
  const [open, setOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [viewLead, setViewLead] = useState(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [selectedLeadStage, setSelectedLeadStage] = useState("all");
  const [currentStep, setCurrentStep] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [calls, setCalls] = useState([]);
  const itemsPerPage = 10;//checked

  const theme = getTheme();
  const leadComments = [
    selectedLead?.remark,
    selectedLead?.comment,
  ]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((text) => Boolean(text));
 
  const handleView = (lead) => {
    setSelectedLead(lead);
    setIsViewMode(true);
    // Fetch calls for this lead
    fetchCallsForLead(lead._id || lead.id);
  };

  const handleEdit = (lead) => {
    setSelectedLead(lead);
    setIsEditMode(true);
    setIsViewMode(false);
    // Fetch calls for this lead
    fetchCallsForLead(lead._id || lead.id);
  };

  const fetchCallsForLead = async (leadId) => {
    try {
      // Get user role and admin info
      const directRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
      const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
      let userRole = 'tele_caller';
      let adminId = null;
      
      if (directRole) {
        userRole = directRole;
      } else if (userData) {
        try {
          const parsed = JSON.parse(userData);
          userRole = parsed.role || 'tele_caller';
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      
      // Check if user is admin and set adminId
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
      
      const allCalls = await callsAPI.getAll(userRole, adminId);
      const filteredCalls = allCalls.filter(c => {
        if (!c.leadId) return false;
        if (typeof c.leadId === 'object') return c.leadId._id === leadId;
        return c.leadId === leadId;
      });
      setCalls(filteredCalls);
    } catch (err) {
      console.error('Failed to fetch calls:', err);
      setCalls([]);
    }
  };

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFrom, dateTo, statusFilter, locationFilter, selectedLeadStage]);

  const handleEditSubmit = async (leadPayload, files) => {
    const editToast = toast.loading('Updating lead...');
    try {
      await updateLead(selectedLead._id, leadPayload, files);
      
      // Check if lead stage was changed to "Purchased"
      const wasMovedToPurchased = leadPayload.lead_stage === "Purchased";
      
      if (wasMovedToPurchased) {
        toast.success('Lead moved to Purchased successfully!', { id: editToast });
        // Refresh both approved and purchased leads lists
        await Promise.all([
          fetchApprovedLeads(),
          fetchPurchasedLeads()
        ]);
      } else {
        toast.success('Lead updated successfully!', { id: editToast });
        fetchApprovedLeads(); // Refresh the list
      }
      
      setIsEditMode(false);
      setSelectedLead(null);
      // Explicitly close the edit form
      setTimeout(() => {
        setIsEditMode(false);
      }, 100);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update lead. Please try again.';
      toast.error(errorMessage, { id: editToast });
    }
  };


  useEffect(() => {
    fetchApprovedLeads();
  }, []);

  // Extract unique locations from approved leads for dropdown
  const uniqueLocations = [...new Set(approvedLeads
    .filter(lead => lead.location && lead.location.trim() !== '')
    .map(lead => lead.location.trim())
    )].sort();

  // Extract unique lead stages from approved leads for dropdown
  const uniqueLeadStages = [...new Set(approvedLeads
    .filter(lead => lead.lead_stage && lead.lead_stage.trim() !== '')
    .map(lead => lead.lead_stage.trim())
    )].sort();

  const filteredLeads = approvedLeads.filter((lead) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = searchTerm === "" ||
      (lead.mediatorName && lead.mediatorName.toLowerCase().includes(searchLower)) ||
      (lead.contactNumber && lead.contactNumber.includes(searchTerm)) ||
    
      (lead.lead_id?.toString().includes(searchTerm) )||
      (lead.location && lead.location.toLowerCase().includes(searchLower));
     
      let matchesDateFrom = true;
      let matchesDateTo = true;
      
      if (dateFrom || dateTo) {
        const leadDateStr = lead.date || lead.created_at || lead.updated_at || lead.createdAt;
        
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
      
   
    const matchesStatus = statusFilter === "all" ||
      (lead.lead_status && lead.lead_status.toLowerCase() === statusFilter.toLowerCase()) ||
      (lead.lead_stage && lead.lead_stage.toLowerCase() === statusFilter.toLowerCase());

    const matchesLocation = locationFilter === "all" ||
      (lead.location && lead.location.toLowerCase() === locationFilter.toLowerCase());

    const matchesStage = selectedLeadStage === "all" ||
      (lead.lead_stage && lead.lead_stage.toLowerCase() === selectedLeadStage.toLowerCase());

    return matchesSearch && matchesDateFrom && matchesDateTo && matchesStatus && matchesLocation && matchesStage;
  });
 
  // Calculate pagination
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);

  return (
    <div className="flex-1 space-y-6 p-0">
      {isViewMode ? (
        /* VIEW MODE - Use the Leads component with viewMode */
        <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
          {/* Lead Stepper - Full Width Outside Grid */}
          <div className="bg-white rounded-t-lg shadow-md px-3 sm:px-6 py-3 sm:py-4 mb-0">
            <Leads
              data={selectedLead}
              currentStep={currentStep}
              onStepChange={setCurrentStep}
              stepperOnly={true}
            />
          </div>
          <div className="w-full">
            <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 rounded-t-none">
              <Leads
                data={selectedLead}
                viewMode={true}
                onClose={() => {
                  setIsViewMode(false);
                  setCalls([]);
                }}
                currentStep={currentStep}
                onStepChange={setCurrentStep}
                hideStepper={true}
                calls={calls}
              />
            </div>
          </div>
        </div>
      ) : isEditMode ? (
        /* EDIT MODE - Use the Leads component with editMode */
        <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
          {/* Lead Stepper - Full Width Outside Grid */}
          <div className="bg-white rounded-t-lg shadow-md px-3 sm:px-6 py-3 sm:py-4 mb-0">
            <Leads
              data={selectedLead}
              currentStep={currentStep}
              onStepChange={setCurrentStep}
              stepperOnly={true}
            />
          </div>
          <div className="w-full">
            <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 rounded-t-none">
              <Leads
                data={selectedLead}
                editMode={true}
                editableFields={["lead_stage"]}
                onClose={() => {
                  setIsEditMode(false);
                  setCalls([]);
                }}
                onSubmit={handleEditSubmit}
                currentStep={currentStep}
                onStepChange={setCurrentStep}
                hideStepper={true}
                calls={calls}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Main page content when not viewing */
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <div className="bg-white border-b px-4 sm:px-8 py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between max-w-[1600px] mx-auto gap-3 sm:gap-0">
              <div className="w-full sm:w-auto">
                <h1 className="text-xl sm:text-2xl font-semibold "  style={{ color: theme }} >Approval Leads</h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Approval leads list · Last updated today</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <Button
                  variant="ghost"
                  className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base"
                  onClick={fetchApprovedLeads}
                  disabled={loading}
                >
                  Refresh
                </Button>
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
                    placeholder="Search leads..."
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
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Stage:</Label>
                  <select
                    value={selectedLeadStage}
                    onChange={(e) => setSelectedLeadStage(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="all">All Stages</option>
                    {uniqueLeadStages.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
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
                    // className="w-full sm:w-auto text-xs sm:text-sm" 
                  
                    className="text-gray-600 border-gray-300"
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
                        Lead ID
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mediator
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stage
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
                            <span>Loading leads...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : error ? (
                      <TableRow>
                        <TableCell colSpan="8" className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-red-500 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <AlertCircle className="h-4 w-4" />
                            <span>{error}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredLeads.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan="8" className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                          No approval leads found
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedLeads.map((lead) => (
                        <TableRow key={lead._id} className="hover:bg-gray-50">
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            #{lead.lead_id || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.mediatorName || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.contactNumber || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.location || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.propertyType || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.date ? format(new Date(lead.date), 'MMM dd, yyyy') : "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(lead.lead_stage)}`}>
                              {lead.lead_stage || "—"}
                            </span>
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
                                className="bg-white shadow-md border border-gray-200"
                              >
                                <DropdownMenuItem onClick={() => handleView(lead)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  <span>View</span>
                                </DropdownMenuItem>
                                {getCurrentUserRole() !== 'management' && (
                                <DropdownMenuItem onClick={() => handleEdit(lead)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  <span>Edit</span>
                                </DropdownMenuItem>
                                )}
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
              {filteredLeads.length > 0 && (
                <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between border-t border-gray-200 gap-3 sm:gap-0">
                  <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                    Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(endIndex, filteredLeads.length)}</span> of{' '}
                    <span className="font-medium">{filteredLeads.length}</span> results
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
              )}
            </Card>
          </div>
        </div>
      )}
 
      {/* Modal - Only show when not in view mode */}
      {!isViewMode && open && (
        <Modal open={open} onClose={() => setOpen(false)} size="7xl">
          <div className="max-h-[100vh] overflow-auto">
            <div className="p-6">
              <LeadStepper
                onClose={() => setOpen(false)}
                initialData={selectedLead}
              />
            </div>
            <div className="px-6 pb-6">
              <Leads
                data={selectedLead}
                viewMode={true}
                onSubmit={() => {}}
                onClose={() => setOpen(false)}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
 