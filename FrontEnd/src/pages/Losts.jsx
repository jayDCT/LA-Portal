import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  Search,
  MoreVertical,
  RefreshCw,
  Eye,
  ChevronDown,
  AlertCircle,
  X,
  Edit,
  Check,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { formatCallDate } from "@/utils/dateUtils";
import { leadsAPI, callsAPI } from "../services/api";
import Leads from "./Leads/index";
import Modal from "@/components/ui/modal";
import { getTheme } from "@/utils/authStorage";
import { useLeads } from "../context/LeadsContext";

const getStatusBadge = (status) => {
  switch (status?.toUpperCase()) {
    case "LOST":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const Losts = () => {
  const { getCurrentUserRole } = useLeads();
  const [searchParams] = useSearchParams();
  const stageFilter = searchParams.get("stage") || "";
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [selectedLeadStage, setSelectedLeadStage] = useState("all");
  const [selectedLead, setSelectedLead] = useState(null);
  const [open, setOpen] = useState(false);
  const [viewLead, setViewLead] = useState(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [calls, setCalls] = useState([]);
  const itemsPerPage = 10;
  const theme = getTheme();
const navigate = useNavigate()
  const currentUserRole = getCurrentUserRole();

  const leadComments = [selectedLead?.remark, selectedLead?.comment]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((text) => Boolean(text));

  const handleView = (lead) => {
    setSelectedLead(lead);
    setIsViewMode(true);
    setIsEditMode(false);
    fetchCallsForLead(lead._id || lead.id);
  };

  const handleEdit = (lead) => {
    setSelectedLead(lead);
    setIsEditMode(true);
    setIsViewMode(false);
    fetchCallsForLead(lead._id || lead.id);
  };

  const handleEditSubmit = async (leadPayload, files) => {
    const editToast = toast.loading("Updating lead...");
    try {
      await leadsAPI.update(
        selectedLead._id || selectedLead.id,
        leadPayload,
        files,
      );
      toast.success("Lead updated successfully!", { id: editToast });
      setIsEditMode(false);
      setSelectedLead(null);
      fetchLostLeads();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to update lead. Please try again.";
      toast.error(errorMessage, { id: editToast });
    }
  };

  const handleResendBack = async (lead) => {
    // Show confirmation popup
    const confirmed = window.confirm(
      "Are you sure you want to resend this lead back? This will change the lead stage to ReOpen.",
    );

    if (!confirmed) {
      return; // User cancelled, do nothing
    }

    const resendToast = toast.loading("Restoring lead...");
    try {
      // Use the lead's own assignedTo field directly
      const updatePayload = {
        lead_stage: "ReOpen",
        assignedTo: lead.assignedTo || [],
        currentRole: lead.currentRole || [],
      };

      await leadsAPI.update(lead._id || lead.id, updatePayload);
      toast.success("Lead restored successfully!", { id: resendToast });
      fetchLostLeads();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to restore lead. Please try again.";
      toast.error(errorMessage, { id: resendToast });
    }
  };

  const handleApprove = async (lead) => {
    // Show confirmation popup
    const confirmed = window.confirm(
      "Are you sure you want to approve this Lost lead?",
    );

    if (!confirmed) {
      return; // User cancelled, do nothing
    }

    const approveToast = toast.loading("Approving lead...");
    try {
      // Update the lead with lostleads_initial flag set to true
      const updatePayload = {
        lostleads_initial: true,
      };

      await leadsAPI.update(lead._id || lead.id, updatePayload);
      toast.success("Lead Lost approved successfully!", { id: approveToast });
      fetchLostLeads();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to approve lead. Please try again.";
      toast.error(errorMessage, { id: approveToast });
    }
  };

  const fetchLostLeads = async () => {
    try {
      setLoading(true);
      // Get user role and admin info
      const directRole =
        localStorage.getItem("userRole") || sessionStorage.getItem("userRole");
      const userData =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      let userRole = "tele_caller";
      let adminId = null;

      if (directRole) {
        userRole = directRole;
      } else if (userData) {
        try {
          const parsed = JSON.parse(userData);
          userRole = parsed.role || "tele_caller";
        } catch (e) {
          console.error("Error parsing user data:", e);
        }
      }

      if (userRole === "admin" || userRole === "super_admin") {
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            adminId = parsed._id || parsed.id || parsed.user_id;
          } catch (e) {
            console.error("Error parsing user data for adminId:", e);
          }
        }
      }

      const data = await leadsAPI.getLostLeads(
        null,
        userRole,
        adminId,
        locationFilter === "all" ? null : locationFilter,
      );
      setLeads(data);
    } catch (error) {
      console.error("Error fetching lost leads:", error);
      toast.error("Failed to fetch lost leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLostLeads();
  }, [locationFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    dateFrom,
    dateTo,
    statusFilter,
    locationFilter,
    selectedLeadStage,
  ]);

  // Extract unique locations from losts leads for dropdown
  const uniqueLocations = [
    ...new Set(
      leads
        .filter((lead) => lead.location && lead.location.trim() !== "")
        .map((lead) => lead.location.trim()),
    ),
  ].sort();

  // Extract unique lead stages from losts leads for dropdown
  const uniqueLeadStages = [
    ...new Set(
      leads
        .filter((lead) => lead.lead_stage && lead.lead_stage.trim() !== "")
        .map((lead) => lead.lead_stage.trim()),
    ),
  ].sort();

  const fetchCallsForLead = async (leadId) => {
    try {
      // Get user role and admin info
      const directRole =
        localStorage.getItem("userRole") || sessionStorage.getItem("userRole");
      const userData =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      let userRole = "tele_caller";
      let adminId = null;

      if (directRole) {
        userRole = directRole;
      } else if (userData) {
        try {
          const parsed = JSON.parse(userData);
          userRole = parsed.role || "tele_caller";
        } catch (e) {
          console.error("Error parsing user data:", e);
        }
      }

      if (userRole === "admin" || userRole === "super_admin") {
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            adminId = parsed._id || parsed.id || parsed.user_id;
          } catch (e) {
            console.error("Error parsing user data for adminId:", e);
          }
        }
      }

      const response = await callsAPI.getCallsByLead(leadId, userRole, adminId);
      if (response && response.data) {
        setCalls(response.data);
      } else if (response) {
        setCalls(response);
      }
    } catch (error) {
      console.error("Error fetching calls for lead:", error);
    }
  };

  // Filter losts leads based on search and filters
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      (lead.name &&
        lead.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (lead.phone && lead.phone.includes(searchTerm)) ||
      (lead.email &&
        lead.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (lead.location &&
        lead.location.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesLocation =
      locationFilter === "all" || lead.location === locationFilter;
    const matchesStage =
      selectedLeadStage === "all" || lead.lead_stage === selectedLeadStage;

    // Stage filtering from URL parameter
    const matchesUrlStage = !stageFilter || (lead.lead_stage === stageFilter && lead.lostleads_initial === false);
    const matchesStatus =
      statusFilter === "all" || lead.status === statusFilter;

    const matchesDateRange = () => {
      if (!dateFrom && !dateTo) return true;
      const leadDate = new Date(lead.created_at || lead.createdAt);
      const fromDate = dateFrom ? new Date(dateFrom) : null;
      const toDate = dateTo ? new Date(dateTo) : null;

      if (fromDate && leadDate < fromDate) return false;
      if (toDate && leadDate > toDate) return false;
      return true;
    };

    return (
      matchesSearch &&
      matchesLocation &&
      matchesStage &&
      matchesUrlStage &&
      matchesStatus &&
      matchesDateRange()
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);

  const handleRefresh = () => {
    fetchLostLeads();
    toast.success("Leads refreshed successfully");
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setLocationFilter("all");
    setSelectedLeadStage("all");
    setStatusFilter("all");
    setDateFrom("");
    setDateTo("");
  };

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
                editableFields={
                  currentUserRole === "management"
                    ? []
                    : ["lead_stage", "assignedTo", "assignToUser"]
                }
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
                <h1
                  className="text-xl sm:text-2xl font-semibold "
                  style={{ color: theme }}
                >
                  Lost Leads
                </h1>
                 {stageFilter && (
                    <div className="flex items-center gap-1">
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                        {stageFilter}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/pages/losts")}
                        className="h-5 w-5 p-0 text-red-600 hover:bg-red-100"
                        title="Clear stage filter"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Lost leads list · Last updated today
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <Button
                  variant="ghost"
                  className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base"
                  onClick={fetchLostLeads}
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
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                    Location:
                  </Label>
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
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                    Stage:
                  </Label>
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
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                    From:
                  </Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                    }}
                    className="w-full sm:w-[150px] border-gray-300 text-sm sm:text-base"
                    max={dateTo || new Date().toISOString().split("T")[0]}
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                    To:
                  </Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value);
                    }}
                    className="w-full sm:w-[150px] border-gray-300 text-sm sm:text-base"
                    min={dateFrom}
                    max={new Date().toISOString().split("T")[0]}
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
                        <TableCell
                          colSpan="8"
                          className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center"
                        >
                          <div className="flex items-center justify-center space-x-2">
                            <span>Loading leads...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredLeads.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan="8"
                          className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center"
                        >
                          No lost leads found
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedLeads.map((lead) => (
                        <TableRow key={lead._id} className="hover:bg-gray-50">
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            #{lead.lead_id || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.mediatorName || lead.name || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.contactNumber || lead.phone || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.location || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.propertyType || "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {lead.date
                              ? format(new Date(lead.date), "MMM dd, yyyy")
                              : lead.created_at || lead.createdAt
                                ? format(
                                    new Date(lead.created_at || lead.createdAt),
                                    "MMM dd, yyyy",
                                  )
                                : "—"}
                          </TableCell>
                          <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium ${lead.lostleads_initial ? "bg-green-100 text-green-800" : getStatusBadge(lead.lead_stage)}`}
                            >
                              {lead.lostleads_initial
                                ? "Lost - Approved"
                                : lead.lead_stage || "—"}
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
                                <DropdownMenuItem
                                  onClick={() => handleView(lead)}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  <span>View</span>
                                </DropdownMenuItem>
                                {currentUserRole !== "admin" &&
                                  currentUserRole !== "super_admin" && (
                                    <>
                                      {currentUserRole === "management" &&
                                        !lead.lostleads_initial && (
                                          <>
                                            <DropdownMenuItem
                                              onClick={() => handleEdit(lead)}
                                            >
                                              <Edit className="mr-2 h-4 w-4" />
                                              <span>Edit</span>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                              onClick={() =>
                                                handleResendBack(lead)
                                              }
                                            >
                                              <RefreshCw className="mr-2 h-4 w-4" />
                                              <span>Resend Back</span>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                              onClick={() =>
                                                handleApprove(lead)
                                              }
                                            >
                                              <Check className="mr-2 h-4 w-4" />
                                              <span>Approve</span>
                                            </DropdownMenuItem>
                                          </>
                                        )}
                                    </>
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
                    Showing{" "}
                    <span className="font-medium">{startIndex + 1}</span> to{" "}
                    <span className="font-medium">
                      {Math.min(endIndex, filteredLeads.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium">{filteredLeads.length}</span>{" "}
                    results
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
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
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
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
      {!isViewMode && !isEditMode && open && (
        <Modal open={open} onClose={() => setOpen(false)} size="7xl">
          <div className="max-h-[100vh] overflow-auto">
            <div className="p-6">
              <Leads
                data={selectedLead}
                currentStep={currentStep}
                onStepChange={setCurrentStep}
                stepperOnly={true}
              />
            </div>
            <div className="px-6 pb-6">
              <Leads
                data={selectedLead}
                viewMode={true}
                onSubmit={() => {}}
                onClose={() => setOpen(false)}
                currentStep={currentStep}
                onStepChange={setCurrentStep}
                hideStepper={true}
                calls={calls}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Losts;
