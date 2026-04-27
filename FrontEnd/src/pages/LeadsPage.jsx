//Leads table
import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUsers } from "./../context/UsersContext";
import { useLeadRoles } from "./Leads/useLeadRoles.js"; // Fix: Added .js extension
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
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
  Download,
  Loader2,
  Filter,
} from "lucide-react";
// import LeadStepper from "@/components/ui/LeadStepper"
import Leads from "./Leads/index";
import { callsAPI, locationsAPI, leadsAPI } from "../services/api";
import { useLeads } from "../context/LeadsContext.jsx";
import { getUserRole } from "../utils/authStorage";
import toast from "react-hot-toast";
import { formatDateWithFallback, formatCallDate } from "@/utils/dateUtils";
import { getTheme } from "@/utils/authStorage";
import { getLeadStageBadge } from "@/utils/leadStageUtils";
export default function LeadsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const stageFilter = searchParams.get("stage") || "";

  const {
    STATIC_ROLES,
    roleHierarchy,
    getFilteredStaticRoles,
    canSelectRole,
    canViewSection,
    canViewField,
  } = useLeadRoles();
  const { users, loading: usersLoading, fetchUsers } = useUsers();
  const [open, setOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [viewLead, setViewLead] = useState(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [calls, setCalls] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedLeadStatus, setSelectedLeadStatus] = useState("all");
  const [selectedLeadStage, setSelectedLeadStage] = useState("all");
  const [selectedAssignedTo, setSelectedAssignedTo] = useState("all");
  const [locations, setLocations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; //working correctly
  const theme = getTheme();
  // Simple delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const {
    leads,
    loading,
    error,
    fetchLeads,
    createLead,
    getCurrentUserRole,
    updateLead,
    deleteLead,
    getLeadById,
  } = useLeads();

  const [assignRole, setAssignRole] = useState("");
  const [assignUser, setAssignUser] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [isFetchingLead, setIsFetchingLead] = useState(false);

  // Check if current user can create leads
  const currentUserRole = getUserRole();
  const canCreateLead =
    currentUserRole === "admin" || currentUserRole === "tele_caller";

  const leadComments = [selectedLead?.remark, selectedLead?.comment]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((text) => Boolean(text));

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
        console.error("Failed to load leads:", err);
        const errorMessage =
          err.response?.data?.message ||
          "Could not load leads. Please try again.";

        // toast.error(errorMessage, {
        //   id: loadingToast,
        //   icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        //   duration: 5000
        // });
      }
    };

    loadLeads();
  }, []);

  // Fetch locations
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        // Get user role and admin info
        const directRole =
          localStorage.getItem("userRole") ||
          sessionStorage.getItem("userRole");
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

        // Check if user is admin and set adminId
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

        const locationsData = await locationsAPI.getAll(userRole, adminId);
        setLocations(locationsData);
      } catch (error) {
        console.error("Failed to fetch locations:", error);
      }
    };

    fetchLocations();
  }, []);

  // Fetch users
  useEffect(() => {
    const loadUsers = async () => {
      if (!usersLoading && (!users || users.length === 0)) {
        try {
          await fetchUsers();
        } catch (err) {
          console.error("Failed to load users:", err);
        }
      }
    };

    loadUsers();
  }, []);

  // Update currentStep when selectedLead changes, based on assignedTo
  useEffect(() => {
    const getStepFromAssignedTo = (lead) => {
      if (lead?.assignedTo) {
        const roleToStepMap = {
          tele_caller: 1,
          land_executive: 2,
          feasibility_team: 3,
          field_study: 4,
          l1_md: 5,
          cmo_cro: 6,
          legal: 7,
          liaison: 8,
          finance: 9,
          management: 10,
        };

        const stepNumber = roleToStepMap[lead.assignedTo];
        if (stepNumber) {
          return stepNumber;
        }
      }
      return 1; // Default to step 1
    };

    if (selectedLead) {
      setCurrentStep(getStepFromAssignedTo(selectedLead));
    } else if (viewLead) {
      setCurrentStep(getStepFromAssignedTo(viewLead));
    } else if (selectedLead === null) {
      // Reset to step 1 when creating new lead
      setCurrentStep(1);
    }
  }, [selectedLead, viewLead]);

  const handleCreate = () => {
    setSelectedLead(null);
    setViewLead(null);
    setCalls([]); // Clear call history for new lead
    setOpen(true);
  };

  // Function to refresh calls for the current lead
  const refreshCalls = async () => {
    if (!selectedLead && !viewLead) return;

    const lead = open ? selectedLead : viewLead;
    if (!lead) return;

    try {
      const userRole = getUserRole();
      const userData = sessionStorage.getItem("userData");
      let adminId = null;

      // Check if user is admin and set adminId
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

      const allCalls = await callsAPI.getAll(userRole, adminId);
      const filteredCalls = allCalls.filter((c) => {
        if (!c.leadId) return false;
        if (typeof c.leadId === "object")
          return c.leadId._id === (lead._id || lead.id);
        return c.leadId === (lead._id || lead.id);
      });
      setCalls(filteredCalls);
    } catch (error) {
      console.error("Failed to refresh calls:", error);
    }
  };

  const handleEdit = async (lead) => {
    setIsFetchingLead(true);
    try {
      const loadingToast = toast.loading("Loading lead details...");
      const fullLeadData = await getLeadById(lead._id || lead.id);
      setSelectedLead(fullLeadData);
      setOpen(true);
      // Fetch calls for this lead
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

      // Check if user is admin and set adminId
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

      const allCalls = await callsAPI.getAll(userRole, adminId);
      const filteredCalls = allCalls.filter((c) => {
        if (!c.leadId) return false;
        if (typeof c.leadId === "object")
          return c.leadId._id === (lead._id || lead.id);
        return c.leadId === (lead._id || lead.id);
      });
      setCalls(filteredCalls);
      toast.success("Lead loaded for editing", {
        id: loadingToast,
        icon: "✏️",
        duration: 2000,
      });
    } catch (err) {
      console.error("Failed to fetch lead details:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to load lead details. Please try again.";
      toast.error(errorMessage, {
        icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        duration: 5000,
      });
    } finally {
      setIsFetchingLead(false);
    }
  };

  const handleView = async (lead) => {
    setIsFetchingLead(true);
    try {
      const loadingToast = toast.loading("Loading lead details...");
      const fullLeadData = await getLeadById(lead._id || lead.id);
      setViewLead(fullLeadData);
      setIsViewMode(true);
      setOpen(false);
      // Fetch calls for this lead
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

      // Check if user is admin and set adminId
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

      const allCalls = await callsAPI.getAll(userRole, adminId);
      const filteredCalls = allCalls.filter((c) => {
        if (!c.leadId) return false;
        if (typeof c.leadId === "object")
          return c.leadId._id === (lead._id || lead.id);
        return c.leadId === (lead._id || lead.id);
      });
      setCalls(filteredCalls);
      toast.success("Lead loaded for viewing", {
        id: loadingToast,
        icon: "👁️",
        duration: 2000,
      });
    } catch (err) {
      console.error("Failed to fetch lead details for viewing:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to load lead details for viewing. Please try again.";
      toast.error(errorMessage, {
        icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        duration: 5000,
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

  const handleBulkAssign = async () => {
    try {
      // Get current user information
      const userData =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      let currentUser = { user_id: "", name: "", role: "" };

      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          currentUser = {
            user_id: parsed._id || parsed.id || parsed.user_id || "",
            name: parsed.name || "",
            role: parsed.role || "",
          };
        } catch (e) {
          console.error("Error parsing current user data:", e);
        }
      }

      // Find the assigned user details
      const assignedUserDetails = users.find(
        (u) =>
          u._id === assignUser ||
          u.user_id === assignUser ||
          u.id === assignUser,
      );

      if (!assignedUserDetails) {
        toast.error("Selected user not found");
        return;
      }

      const payload = {
        leadIds: selectedLeads,
        currentRole: [
          {
            user_id: currentUser.user_id,
            name: currentUser.name,
            role: currentUser.role,
          },
        ],
        assignedTo: [
          {
            user_id:
              assignedUserDetails._id ||
              assignedUserDetails.user_id ||
              assignedUserDetails.id,
            name: assignedUserDetails.name,
            role: assignRole,
          },
        ],
      };

      await leadsAPI.updateSetOfLeads(
        selectedLeads,
        payload.currentRole,
        payload.assignedTo,
      );

      toast.success("Leads assigned successfully");

      setSelectedLeads([]);
      setIsAssignModalOpen(false);
      fetchLeads();
    } catch (err) {
      console.error("Bulk assign error:", err);
      const errorMessage =
        err.response?.data?.message || err.message || "Failed to assign leads";
      toast.error(errorMessage);
    }
  };
  const handleDeleteLead = (lead) => {
    setLeadToDelete(lead);
    setDeleteModalOpen(true);
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedLeads(paginatedLeads.map((l) => l._id || l.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedLeads((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };
  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;

    try {
      const loadingToast = toast.loading("Deleting lead...");

      await deleteLead(leadToDelete._id || leadToDelete.id);

      toast.success("Lead deleted successfully", {
        id: loadingToast,
        icon: <Check className="w-5 h-5 text-green-500" />,
        duration: 3000,
      });

      setDeleteModalOpen(false);
      setLeadToDelete(null);
      fetchLeads();
    } catch (err) {
      console.error("Failed to delete lead:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Could not delete lead. Please try again.";

      toast.error(errorMessage, {
        icon: <X className="w-5 h-5 text-red-500" />,
        duration: 5000,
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
        "ID",
        "Lead Type",
        "Mediator/Owner Name",
        "Contact Number",
        "Location",
        "Zone",
        "Area",
        "Area Value",
        "Area Unit",
        "Land Name",
        "Source Category",
        "Source",
        "Extent",
        "Unit",
        "Property Type",
        "FSI",
        "ASP",
        "Revenue",
        "Transaction Type",
        "Rate",
        "Builder Share",
        "Refundable",
        "Non-Refundable",
        "Landmark",
        "Frontage",
        "Road Width",
        "SSPDE",
        "Lead Status",
        "Lead Stage",
        "Remark",
        "Yield %",
        "Assigned To",
        "Assigned User",
        "Inquired By",
        "L1 Qualification",
        "Director SV Status",
        "Registered Date",
        "Last Updated",
        // Competitor Analysis
        "Competitor Developer Name",
        "Competitor Project Name",
        "Competitor Product Type",
        "Competitor Location",
        "Competitor Plot Size",
        "Competitor Land Extent",
        "Competitor Price Range",
        "Competitor Approx Price",
        "Competitor Approx Price/Cent",
        "Competitor Total Units",
        "Competitor Key Amenities",
        "Competitor USP",
        // Site Visit Checklist
        "Check Land Location",
        "Check Land Extent",
        "Check Land Zone",
        "Check Land Classification",
        "Check Google Pin",
        "Check Approach Road Width",
        "Check Soil Type",
        "Check Selling Price",
        "Check Guideline Value",
        "Check Location Selling Price",
        "Check Marketing Price",
        "Check Road Width",
        "Check Total Saleable Area",
        "Check Owner Name",
        "Check Consultant Name",
        "Check Notes",
        "Check Projects",
        "Check Google Location",
        // Checkboxes
        "EB Line",
        "Quarry/Crusher",
        "Govt Land Acquisition",
        "Railway Track NOC",
        "Bank Issues",
        "Dumpyard/Quarry",
        "Waterbody Nearby",
        "Nearby HT Line",
        "Temple Land",
        "Future Govt Projects",
        "Farm Land",
        "Land Cleaning",
        "Sub Division",
        "Soil Test",
        "Water List",
        "FMB Sketch",
        "Patta/Chitta",
      ];

      // Convert leads data to CSV rows with all fields
      const csvRows = filteredLeads.map((lead) => {
        // Handle area field - it might be an object with value and unit
        let areaValue = "";
        let areaValueOnly = "";
        let areaUnitOnly = "";

        if (lead.area) {
          if (typeof lead.area === "object") {
            areaValueOnly = lead.area.value || lead.areaValue || "";
            areaUnitOnly = lead.area.unit || lead.areaUnit || "";
            areaValue =
              areaValueOnly && areaUnitOnly
                ? `${areaValueOnly} ${areaUnitOnly}`
                : areaValueOnly || "";
          } else {
            areaValue = String(lead.area);
          }
        } else {
          areaValueOnly = lead.areaValue || "";
          areaUnitOnly = lead.areaUnit || "";
          areaValue =
            areaValueOnly && areaUnitOnly
              ? `${areaValueOnly} ${areaUnitOnly}`
              : areaValueOnly || "";
        }

        // Handle assignedTo - might be an array or string
        let assignedToRole = "";
        let assignedToUser = "";
        if (Array.isArray(lead.assignedTo) && lead.assignedTo.length > 0) {
          assignedToRole = lead.assignedTo[0].role || "";
          assignedToUser =
            lead.assignedTo[0].user_id || lead.assignedTo[0].userName || "";
        } else if (typeof lead.assignedTo === "string") {
          assignedToRole = lead.assignedTo;
        }

        // Get competitor analysis data
        const competitor =
          Array.isArray(lead.competitorAnalysis) &&
          lead.competitorAnalysis.length > 0
            ? lead.competitorAnalysis[0]
            : {};

        // Get checklist data
        const checklist =
          Array.isArray(lead.checkListPage) && lead.checkListPage.length > 0
            ? lead.checkListPage[0]
            : {};

        // Helper function to convert Yes/No to readable format
        const formatYesNo = (value) => {
          if (!value) return "";
          return String(value).toLowerCase() === "yes" ? "Yes" : "No";
        };

        return [
          lead.lead_id || lead.id || "",
          lead.leadType || lead.lead_type || "",
          lead.mediatorName || lead.landName || "",
          lead.contactNumber || "",
          lead.location || "",
          lead.zone || "",
          areaValue,
          areaValueOnly,
          areaUnitOnly,
          lead.landName || "",
          lead.sourceCategory || "",
          lead.source || "",
          lead.extent || "",
          lead.unit || "",
          lead.propertyType || "",
          lead.fsi || "",
          lead.asp || "",
          lead.revenue || "",
          lead.transactionType || "",
          lead.rate || "",
          lead.builderShare || "",
          lead.refundable || "",
          lead.nonRefundable || "",
          lead.landmark || "",
          lead.frontage || "",
          lead.roadWidth || "",
          lead.sspde || "",
          lead.lead_status || lead.leadStatus || "",
          lead.lead_stage || "",
          lead.remark || lead.comment || "",
          lead.yield ||
            (lead.yieldCalculation?.yieldPercentage
              ? (lead.yieldCalculation.yieldPercentage * 100).toFixed(2)
              : ""),
          assignedToRole,
          assignedToUser,
          lead.inquiredBy || "",
          lead.L1_Qualification || "",
          lead.directorSVStatus || "",
          lead.registeredDate ||
            formatDateWithFallback(lead.created_at || lead.createdAt),
          formatDateWithFallback(lead.updated_at || lead.updatedAt),
          // Competitor Analysis
          competitor.developerName || "",
          competitor.projectName || "",
          competitor.productType || "",
          competitor.location || "",
          competitor.plotUnitSize || "",
          competitor.landExtent || "",
          competitor.priceRange || "",
          competitor.approxPrice || "",
          competitor.approxPriceCent || "",
          competitor.totalPlotsUnits || "",
          Array.isArray(competitor.keyAmenities)
            ? competitor.keyAmenities.join("; ")
            : competitor.keyAmenities || "",
          competitor.uspPositioning || "",
          // Site Visit Checklist
          checklist.landLocation || "",
          checklist.landExtent || "",
          checklist.landZone || "",
          checklist.classificationOfLand || "",
          checklist.googlePin || "",
          checklist.approachRoadWidth || "",
          checklist.soilType || "",
          checklist.sellingPrice || "",
          checklist.guidelineValue || "",
          checklist.locationSellingPrice || "",
          checklist.marketingPrice || "",
          checklist.roadWidth || "",
          checklist.totalSaleableArea || "",
          checklist.ownerName || "",
          checklist.consultantName || "",
          checklist.notes || "",
          checklist.projects || "",
          checklist.googleLocation || "",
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
          checklist.fmbSketchPath ? "Yes" : "",
          checklist.pattaChittaPath ? "Yes" : "",
        ];
      });

      // Combine headers and rows
      const csvContent = [
        headers.join(","),
        ...csvRows.map((row) =>
          row
            .map((cell) => {
              // Escape cells containing commas, quotes, or newlines
              const cellStr = String(cell).replace(/"/g, '""');
              return cellStr.includes(",") ||
                cellStr.includes('"') ||
                cellStr.includes("\n")
                ? `"${cellStr}"`
                : cellStr;
            })
            .join(","),
        ),
      ].join("\n");

      // Create blob and download
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `leads_${new Date().toISOString().split("T")[0]}.csv`,
      );
      link.style.visibility = "hidden";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("CSV downloaded successfully", {
        icon: <Download className="w-5 h-5 text-green-500" />,
        duration: 2000,
      });
    } catch (error) {
      console.error("Failed to download CSV:", error);
      toast.error("Failed to download CSV. Please try again.", {
        icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        duration: 3000,
      });
    }
  };

  const normalizedLeads = (Array.isArray(leads) ? leads : []).map((lead) => {
    const registeredDate =
      lead.created_at || lead.createdAt || lead.registeredDate
        ? formatDateWithFallback(
            lead.created_at || lead.createdAt || lead.registeredDate,
          )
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
  const uniqueLeadLocations = [
    ...new Set(
      normalizedLeads
        .map((lead) => lead.location)
        .filter((location) => location && location.trim() !== ""),
    ),
  ].sort();
  const uniqueLeadStages = [
    ...new Set(
      normalizedLeads
        .map((lead) => lead.lead_stage)
        .filter((lead_stage) => lead_stage && lead_stage.trim() !== ""),
    ),
  ].sort();

  // Get unique lead statuses from leads data
  const uniqueLeadStatuses = [
    ...new Set(
      normalizedLeads
        .map((lead) => lead.lead_status)
        .filter((lead_status) => lead_status && lead_status.trim() !== ""),
    ),
  ].sort();

  // Get unique assignedTo roles from leads data
  const uniqueAssignedToRoles = [
    ...new Set(
      normalizedLeads
        .map((lead) => {
          if (Array.isArray(lead.assignedTo) && lead.assignedTo.length > 0) {
            return lead.assignedTo[0].role;
          } else if (typeof lead.assignedTo === "string") {
            return lead.assignedTo;
          }
          return null;
        })
        .filter((role) => role && role.trim() !== ""),
    ),
  ].sort();

  // Filter and paginate leads
  const filteredLeads = normalizedLeads.filter((lead) => {
    const matchesSearch =
      !searchTerm ||
      lead.mediatorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.landName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.contactNumber?.includes(searchTerm) ||
      lead.lead_id?.toString().includes(searchTerm) ||
      lead.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.zone?.toLowerCase().includes(searchTerm.toLowerCase());

    // Location filtering
    const matchesLocation =
      selectedLocation === "all" || lead.location === selectedLocation;

    // Lead Status filtering
    const matchesLeadStatus =
      selectedLeadStatus === "all" || lead.lead_status === selectedLeadStatus;

    // Lead Stage filtering
    const matchesLeadStage =
      selectedLeadStage === "all" || lead.lead_stage === selectedLeadStage;

    // Stage filtering from URL parameter
    const matchesStage = !stageFilter || lead.lead_stage === stageFilter;

    // Assigned To filtering
    const matchesAssignedTo =
      selectedAssignedTo === "all" ||
      (Array.isArray(lead.assignedTo) &&
        lead.assignedTo.length > 0 &&
        lead.assignedTo[0].role === selectedAssignedTo) ||
      (typeof lead.assignedTo === "string" &&
        lead.assignedTo === selectedAssignedTo);

    // Enhanced date filtering with better error handling
    let matchesDateFrom = true;
    let matchesDateTo = true;

    if (dateFrom || dateTo) {
      const leadDateStr =
        lead.created_at || lead.createdAt || lead.registeredDate;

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
          console.error("Date parsing error:", error);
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

    return (
      matchesSearch &&
      matchesLocation &&
      matchesLeadStatus &&
      matchesLeadStage &&
      matchesStage &&
      matchesAssignedTo &&
      matchesDateFrom &&
      matchesDateTo
    );
  });

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);

  // Main component return
  return (
    <div>
      {open || isViewMode ? (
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
                onClose={
                  open ? () => setOpen(false) : () => setIsViewMode(false)
                }
                onSubmit={handleLeadSubmit}
                currentStep={currentStep}
                onStepChange={setCurrentStep}
                hideStepper={true}
                calls={calls}
                refreshCalls={refreshCalls}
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
                <div className="flex items-center gap-2">
                  <h1
                    className="text-xl sm:text-2xl font-semibold "
                    style={{ color: theme }}
                  >
                    Leads
                  </h1>
                  {stageFilter && (
                    <div className="flex items-center gap-1">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                        {stageFilter}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/pages/leads")}
                        className="h-5 w-5 p-0 text-blue-600 hover:bg-blue-100"
                        title="Clear stage filter"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Leads list · Last updated today
                </p>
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
                      const errorMessage =
                        err.response?.data?.message ||
                        "Could not refresh leads. Please try again.";
                    }
                  }}
                  disabled={loading}
                >
                  Refresh
                </Button>
                {canCreateLead && (
                  <Button
                    style={{ backgroundColor: theme }}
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

                {/* <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Select
                    value={selectedLocation}
                    onValueChange={(value) => {
                      setSelectedLeadStage(value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[100px] border-gray-300 text-sm sm:text-base">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-lg">
                      <SelectItem value="all">All Stages</SelectItem>
                      {uniqueLeadStages.map((lead_stage, index) => (
                        <SelectItem key={index} value={lead_stage}>
                          {lead_stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div> */}

                {/* Location Filter */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {/* <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Location:</Label> */}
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

                {/* Assigned To Filter */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Select
                    value={selectedAssignedTo}
                    onValueChange={(value) => {
                      setSelectedAssignedTo(value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[100px] border-gray-300 text-sm sm:text-base">
                      <SelectValue placeholder="Assigned To" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-lg">
                      <SelectItem value="all">AllRole</SelectItem>
                      {uniqueAssignedToRoles.map((role, index) => (
                        <SelectItem key={index} value={role}>
                          {role
                            .replace("_", " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                    className="w-full sm:w-37.5 border-gray-300 text-sm sm:text-base"
                    max={dateTo || new Date().toISOString().split("T")[0]} // Prevent future dates and ensure From <= To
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
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                    className="w-full sm:w-37.5 border-gray-300 text-sm sm:text-base"
                    min={dateFrom} // Ensure To >= From
                    max={new Date().toISOString().split("T")[0]} // Prevent future dates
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
                {selectedLeads.length > 0 && (
                  <Button
                    onClick={() => setIsAssignModalOpen(true)}
                    className="bg-green-600 text-white"
                  >
                    Assign ({selectedLeads.length})
                  </Button>
                )}
              </div>

              <div className="overflow-x-auto">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="border-b bg-gray-50">
                      {/* ✅ CHECKBOX HEADER */}
                      <TableHead className="px-3 sm:px-6 py-3">
                        <input
                          type="checkbox"
                          checked={
                            paginatedLeads.length > 0 &&
                            selectedLeads.length === paginatedLeads.length
                          }
                          onChange={(e) => handleSelectAll(e.target.checked)}
                        />
                      </TableHead>

                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Lead Id
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Name
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Phone
                      </TableHead>

                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        <div className="flex items-center gap-1">
                          Lead Status
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 hover:bg-gray-100"
                              >
                                <Filter className="h-3 w-3 text-gray-500" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="start"
                              className="bg-white border shadow-lg w-40"
                            >
                              <DropdownMenuItem
                                onClick={() => setSelectedLeadStatus("all")}
                              >
                                All Status
                              </DropdownMenuItem>
                              {uniqueLeadStatuses.map((status, index) => (
                                <DropdownMenuItem
                                  key={index}
                                  onClick={() => setSelectedLeadStatus(status)}
                                >
                                  {status}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableHead>

                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Location
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </TableHead>

                      <TableHead className="px-3 sm:px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        <div className="flex items-center justify-center gap-1">
                          Lead Stage
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 hover:bg-gray-100"
                              >
                                <Filter className="h-3 w-3 text-gray-500" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="start"
                              className="bg-white border shadow-lg w-40"
                            >
                              <DropdownMenuItem
                                onClick={() => setSelectedLeadStage("all")}
                              >
                                All Stages
                              </DropdownMenuItem>
                              {uniqueLeadStages.map((stage, index) => (
                                <DropdownMenuItem
                                  key={index}
                                  onClick={() => setSelectedLeadStage(stage)}
                                >
                                  {stage}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody className="bg-white divide-y divide-gray-200">
                    {paginatedLeads.map((lead) => {
                      const id = lead._id || lead.id;

                      return (
                        <TableRow
                          key={id}
                          className={`hover:bg-gray-50 transition-colors ${
                            selectedLeads.includes(id) ? "bg-blue-50" : ""
                          }`}
                        >
                          {/* ✅ CHECKBOX CELL */}
                          <TableCell className="px-3 sm:px-6 py-4">
                            <input
                              type="checkbox"
                              checked={selectedLeads.includes(id)}
                              onChange={() => handleSelectOne(id)}
                            />
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-sm text-gray-900">
                            #{lead.lead_id || lead.id || "—"}
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-sm text-gray-900">
                            {lead.name}
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-sm text-gray-600">
                            {lead.phone}
                          </TableCell>
                          <TableCell className="px-3 xs:px-6 py-4 text-center text-sm text-gray-600">
                            <span
                              className={`inline-flex px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${getLeadStageBadge(lead.lead_status)}`}
                            >
                              {lead.lead_status || "—"}
                            </span>
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-sm text-gray-600">
                            {lead.location || "—"}
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-sm text-gray-600">
                            {lead.date
                              ? format(new Date(lead.date), "MMM dd, yyyy")
                              : "—"}
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-center text-sm ">
                            <span
                              className={`inline-flex px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${getLeadStageBadge(lead.lead_stage)}`}
                            >
                              {lead.lead_stage || "—"}
                            </span>
                          </TableCell>

                          <TableCell className="px-3 sm:px-6 py-4 text-sm">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>

                              <DropdownMenuContent
                                align="end"
                                className="bg-white border shadow-lg"
                              >
                                <DropdownMenuItem
                                  onClick={() => handleView(lead)}
                                  disabled={isFetchingLead}
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  View
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() => handleEdit(lead)}
                                  disabled={isFetchingLead}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                {getCurrentUserRole() === "admin" && (
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteLead(lead)}
                                    className="text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* {loading && <div className="text-center py-12 text-gray-500"><p>Loading leads...</p></div>} */}
              {error && (
                <div className="text-center py-12 text-red-500">
                  <p>Error: {error}</p>
                </div>
              )}
              {!loading && !error && filteredLeads.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p>No leads found matching your criteria.</p>
                </div>
              )}

              <div className="px-4 sm:px-6 py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(endIndex, filteredLeads.length)} of{" "}
                  {filteredLeads.length} results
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
                Are you sure you want to delete "
                {leadToDelete?.mediatorName || "this lead"}"? This action cannot
                be undone.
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

      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Assign Leads</h2>

            {/* ROLE FIELD */}
            <div className="mb-4">
              <Label>Assigned To (Role)</Label>
              <Select
                value={assignRole}
                onValueChange={(v) => setAssignRole(v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {getFilteredStaticRoles().map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* USER FIELD */}
            <div className="mb-4">
              <Label>Assign To (User)</Label>
              <Select
                value={assignUser}
                onValueChange={(v) => setAssignUser(v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select User" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {users.filter((u) => u.role === assignRole).length > 0 ? (
                    users
                      .filter((u) => u.role === assignRole)
                      .map((user) => {
                        const userId = user._id || user.user_id || user.id;
                        return (
                          <SelectItem key={userId} value={String(userId)}>
                            {user.name} (
                            {user.role
                              ? typeof user.role === "string"
                                ? user.role.replace(/_/g, " ")
                                : String(user.role)
                              : "No role"}
                            )
                          </SelectItem>
                        );
                      })
                  ) : (
                    <div className="px-2 py-1 text-sm text-gray-500 italic">
                      No users found for role:{" "}
                      {typeof assignRole === "string"
                        ? assignRole.replace(/_/g, " ")
                        : String(assignRole)}
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button
                onClick={() => setIsAssignModalOpen(false)}
                variant="outline"
              >
                Cancel
              </Button>

              <Button
                style={{ backgroundColor: theme }}
                onClick={handleBulkAssign}
                disabled={!assignRole || !assignUser}
              >
                Assign
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
