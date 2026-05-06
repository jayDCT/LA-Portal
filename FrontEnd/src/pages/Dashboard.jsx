import { useState, useEffect } from "react";
import { useDashboard } from "../context/DashboardContext";
import { locationsAPI, dashboardAPI } from "../services/api";
import { getTheme } from "@/utils/authStorage";
import { useNavigate } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  CalendarClock,
  ClipboardList,
  FileCheck2,
  FileText,
  Info,
  Users,
  Phone,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
// import DateFilter from "@/components/ui/datefilter";
import { Button } from "@/components/ui/button";
import { RefreshCw, X } from "lucide-react";
import { useLeads } from "../context/LeadsContext";

function DonutChart({ title, dateRange, total, segments, tone }) {
  const toneStyles = {
    blue: "border-sky-100 bg-gradient-to-br from-sky-50/90 to-blue-50/90 before:bg-sky-500 shadow-lg shadow-sky-500/20",

    red: "border-rose-100 bg-gradient-to-br from-rose-50/90 to-pink-50/90 before:bg-rose-500 shadow-lg shadow-rose-500/20",

    green:
      "border-emerald-100 bg-gradient-to-br from-emerald-50/90 to-green-50/90 before:bg-emerald-500 shadow-lg shadow-emerald-500/20",

    purple:
      "border-violet-100 bg-gradient-to-br from-violet-50/90 to-purple-50/90 before:bg-violet-500 shadow-lg shadow-violet-500/20",

    indigo:
      "border-indigo-100 bg-gradient-to-br from-indigo-50/90 to-blue-50/90 before:bg-indigo-500 shadow-lg shadow-indigo-500/20",
  };

  return (
    <Card
      className={
        "relative h-full overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-xl before:absolute before:left-0 before:top-0 before:h-full before:w-1 " +
        (toneStyles[tone] || toneStyles.indigo)
      }
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold text-slate-800">
          {title}
        </CardTitle>

        <CardDescription className="text-xs text-slate-500">
          {dateRange}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="relative h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segments}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={75}
              >
                {segments.map((s, i) => (
                  <Cell key={i} fill={s.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-2xl font-bold text-slate-900">{total}</div>

            <div className="text-xs text-slate-500">Total</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {segments.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shadow-sm"
                style={{ backgroundColor: s.color }}
              />

              <span className="text-xs text-slate-600">{s.label}</span>

              <span className="ml-auto text-xs font-bold text-slate-900">
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------- STATUS CARD -------------------- */

function StatusCard({ icon: Icon, label, value, tone, stageName, navigate,onClick }) {
  const cardStyles = {
    success:
      "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105",

    warning:
      "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105",

    destructive:
      "bg-gradient-to-br from-red-50 to-rose-50 border-red-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105",

    info: "bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105",
  };

  const iconStyles = {
    success: "text-emerald-600 bg-emerald-100",

    warning: "text-amber-600 bg-amber-100",

    destructive: "text-red-600 bg-red-100",

    info: "text-blue-600 bg-blue-100",
  };

  const handleClick = () => {
    if (stageName) {
      // Navigate to leads page with stage filter

      navigate(`/pages/leads?stage=${encodeURIComponent(stageName)}`);
    }
  };

  return (
    <div
      className={cardStyles[tone] || cardStyles.info}
      // onClick={handleClick}
      onClick={onClick}
      title={`Click to view all ${label} leads`}
    >
      <div className="p-4">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-lg ${iconStyles[tone] || iconStyles.info}`}
          >
            <Icon className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600">{label}</p>

            <p className="text-xl font-semibold text-gray-900">{value}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- WIDE CARD -------------------- */

function WideMetricCard({
  icon: Icon,
  label,
  value,
  tone = "default",
  onClick,
}) {
  const cardStyles = {
    default:
      "relative overflow-hidden rounded-2xl   bg-gradient-to-br from-white/90 to-white/50 hover:shadow-xl transition-all duration-300 hover:scale-105 before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-gray-500",

    success:
      "relative overflow-hidden rounded-2xl  bg-gradient-to-br from-emerald-50/90 to-green-50/90 hover:shadow-xl hover:shadow-emerald-500/20 transition-all duration-300 hover:scale-105 before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-emerald-500",

    warning:
      "relative overflow-hidden rounded-2xl   bg-gradient-to-br from-amber-50/90 to-orange-50/90 hover:shadow-xl hover:shadow-amber-500/20 transition-all duration-300 hover:scale-105 before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-amber-500",

    info: "relative overflow-hidden rounded-2xl   bg-gradient-to-br from-blue-50/90 to-sky-50/90 hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-300 hover:scale-105 before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-blue-500",

    destructive:
      "relative overflow-hidden rounded-2xl  bg-gradient-to-br from-red-50/90 to-rose-50/90 hover:shadow-xl hover:shadow-red-500/20 transition-all duration-300 hover:scale-105 before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-red-500",

    purple:
      "relative overflow-hidden rounded-2xl  bg-gradient-to-br from-purple-50/90 to-violet-50/90 hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300 hover:scale-105 before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-purple-500",
  };

  const iconStyles = {
    default: "text-gray-500 bg-gray-100",

    success: "text-emerald-600 bg-emerald-100",

    warning: "text-amber-600 bg-amber-100",

    info: "text-blue-600 bg-blue-100",

    destructive: "text-red-600 bg-red-100",

    purple: "text-purple-600 bg-purple-100",
  };

  return (
    <div className={cardStyles[tone] || cardStyles.default} onClick={onClick}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{label}</p>

            <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
          </div>

          <div
            className={`p-3 rounded-lg ${iconStyles[tone] || iconStyles.default}`}
          >
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const {
    dashboardData,
    loading,
    error,
    fetchDashboardData,
    refreshDashboard,
    updateFilters,
  } = useDashboard();

  const { getCurrentUserRole } = useLeads();
  // Refresh dashboard data with current filters
  const handleRefreshDashboard = () => {
    fetchDashboardData({
      fromDate,
      toDate,
      location:
        selectedLocation.name !== "All Locations"
          ? selectedLocation.name
          : undefined,
    });
  };

  const navigate = useNavigate();
  const [locations, setLocations] = useState([
    { label: "All Locations", value: "all" },]);
  const [selectedLocation, setSelectedLocation] = useState({
    id: "all",
    name: "All Locations",
  });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const theme = getTheme();
  const [leadSourceData, setLeadSourceData] = useState([]);
  const [touchStatusData, setTouchStatusData] = useState({});
  const [userDistributionData, setUserDistributionData] = useState([]);
  const [propertyTypeData, setPropertyTypeData] = useState([]);
  const [transactionTypeData, setTransactionTypeData] = useState([]);
  const [newChartsLoading, setNewChartsLoading] = useState(false);

  useEffect(() => {
    const filters = {};
    if (fromDate) filters.fromDate = fromDate;
    if (toDate) filters.toDate = toDate;
    if (selectedLocation.name !== "All Locations")
      filters.location = selectedLocation.name;

    updateFilters(filters);
  }, [fromDate, toDate, selectedLocation.name]);

  // Fetch locations data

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

        let parsedUserData = null;
        if (userData) {
          try {
            parsedUserData = JSON.parse(userData);
          } catch (e) {
            console.error("Error parsing user data:", e);
          }
        }

        const { created_by } = parsedUserData || {};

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
        } else {
          adminId = parsedUserData?.created_by;
        }
        const locationsData = await locationsAPI.getAll(userRole, adminId);
        const formattedLocations = [
          { label: "All Locations", value: "all" },

          ...locationsData.map((loc) => ({
            label: loc.name || loc.location_name || loc.location || "Unknown",

            value:
              loc._id ||
              loc.id ||
              loc.name ||
              loc.location_name ||
              loc.location ||
              "unknown",
          })),
        ];

        setLocations(formattedLocations);
      } catch (error) {
        console.error("Failed to fetch locations:", error);

        // Keep default locations if API fails

        setLocations([
          { label: "All Locations", value: "all" },
          { label: "Chennai", value: "chennai" },
          { label: "Bangalore", value: "bangalore" },
          { label: "Mysore", value: "mysore" },
        ]);
      }
    };

    fetchLocations();
  }, []);

  // Fetch new pie charts data when filters change

  useEffect(() => {
    const fetchNewPieChartsData = async () => {
      try {
        setNewChartsLoading(true);
        const directRole =
          localStorage.getItem("userRole") ||
          sessionStorage.getItem("userRole");

        const userData =
          localStorage.getItem("user") || sessionStorage.getItem("user");
        let userRole = "tele_caller";
        let adminId = null;
        let userId = null;

        if (directRole) {
          userRole = directRole;
        } else if (userData) {
          try {
            const parsed = JSON.parse(userData);

            userRole = parsed.role || "tele_caller";

            userId = parsed._id || parsed.id || parsed.user_id;
          } catch (e) {
            console.error("Error parsing user data:", e);
          }
        }

        let parsedUserData = null;
        if (userData) {
          try {
            parsedUserData = JSON.parse(userData);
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
        } else {
          adminId = parsedUserData?.created_by;
        }

        const filters = {
          fromDate,
          toDate,
          location:
            selectedLocation.name !== "All Locations"
              ? selectedLocation.name
              : undefined,
          userId,
          role: userRole,
         adminId,
        };

        // Fetch all five pie chart data sources in parallel

        const [leadSourceResult, touchStatusResult, userDistributionResult, propertyTypeResult, transactionTypeResult] =
          await Promise.all([
            dashboardAPI.getLeadSourceDistribution(filters),

            dashboardAPI.getTouchStatusDistribution(filters),

            dashboardAPI.getUserLeadDistribution(filters),

            dashboardAPI.getPropertyTypeDistribution(filters),

            dashboardAPI.getTransactionTypeDistribution(filters),
          ]);

        setLeadSourceData(leadSourceResult);
        setTouchStatusData(touchStatusResult);
        setUserDistributionData(userDistributionResult);
        setPropertyTypeData(propertyTypeResult);
        setTransactionTypeData(transactionTypeResult);
      } catch (error) {
        console.error("Failed to fetch new pie charts data:", error);

        toast.error("Failed to load pie chart data");
      } finally {
        setNewChartsLoading(false);
      }
    };
    fetchNewPieChartsData();
  }, [fromDate, toDate, selectedLocation.name]);

  const {
    leadStatusCounts = {},
    leadStageCounts = {},
    workStageCounts = {},
    totals = {},
  } = dashboardData;

  // Use API response data directly without mapping

  const activeLeadsCount = leadStatusCounts.pendingLeads || 0;
  const approvedLeadsCount = totals.approvedLeads || 0;
  const purchasedLeadsCount = totals.purchasedLeads || 0;
  const totalCallsCount = totals.totalCalls || 0;
  const todayCallsCount = totals.todayCalls || 0;
  const yesterdayCallsCount = totals.yesterdayCalls || 0;

  // Use leadStageCounts directly from API

  const leadStages = {
    ...leadStageCounts,
    hot: leadStageCounts.hot || 0,
    warm: leadStageCounts.warm || 0,
    cold: leadStageCounts.cold || 0,
    management_hot:
      leadStageCounts.management_hot || leadStageCounts["management hot"] || 0,
    step1: leadStageCounts.step1 || 0,
  };

  // Use workStageCounts directly from API

  const workStages = { ...workStageCounts };

  const donutCards = [
    {
      title: "Leads Status",
      // dateRange: "2025-08-30 – 2025-11-30",
      total: Object.values(leadStatusCounts).reduce(
        (sum, count) => sum + (Number(count) || 0),
        0,
      ),
      tone: "blue",
      segments: Object.entries(leadStatusCounts).map(([status, count]) => ({
        label: status,
        value: count,
        color:
          ["#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"][
            Object.keys(leadStatusCounts).indexOf(status) % 5
          ] || "#94a3b8",
      })),
    },

    {
      title: "Leads Stage",
      // dateRange: "2025-08-30 – 2025-11-30",
      total: Object.values(leadStageCounts).reduce(
        (sum, count) => sum + (Number(count) || 0),
        0,
      ),
      tone: "red",
      segments: Object.entries(leadStageCounts).map(([stage, count]) => ({
        label: stage
          .replace(/_/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        value: count,
        color:
          ["#ef4444", "#f59e0b", "#3b82f6", "#22c55e", "#8b5cf6"][
            Object.keys(leadStageCounts).indexOf(stage) % 5
          ] || "#94a3b8",
      })),
    },

    {
      title: "Work Stages with Profile",
      // dateRange: "2025-08-30 – 2025-11-30",
      total: Object.values(workStages).reduce((sum, count) => sum + count, 0),
      tone: "purple",
      segments: Object.entries(workStages).map(([label, value], index) => ({
        label: label
          .replace(/_/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),

        value: value,
        color: [
          "#0f172a",
          "#22c55e",
          "#3b82f6",
          "#f59e0b",
          "#8b5cf6",
          "#ec4899",
          "#14b8a6",
          "#f97316",
          "#6366f1",
        ][index % 9],
      })),
    },
  ];

  const newPieCharts = [
    {
      title: "Lead Sources",

      total: leadSourceData.reduce((sum, item) => sum + (item.count || 0), 0),

      tone: "green",

      segments: leadSourceData.map((item, index) => ({
        label: item.source || "Unknown",

        value: item.count || 0,

        color: [
          "#22c55e",

          "#3b82f6",

          "#f59e0b",

          "#ef4444",

          "#8b5cf6",

          "#ec4899",

          "#14b8a6",

          "#f97316",
        ][index % 8],
      })),
    },

    {
      title: "Touch Status",

      // ✅ FIXED TOTAL

      total: (touchStatusData.touch || 0) + (touchStatusData.untouch || 0),

      tone: "blue",

      segments: [
        {
          label: "Touch",

          value: touchStatusData.touch || 0,

          color: "#22c55e",
        },

        {
          label: "Untouch",

          value: touchStatusData.untouch || 0,

          color: "#ef4444",
        },

        // ❌ REMOVE THIS FROM PIE

        {
          label: "New Leads",

          value: touchStatusData.newLeads || 0,

          color: "#3b82f6",
        },
      ],
    },

    {
      title: "User Distribution",

      total: userDistributionData.reduce(
        (sum, item) => sum + (item.count || 0),
        0,
      ),

      tone: "purple",

      segments: userDistributionData.slice(0, 5).map((item, index) => ({
        label: item.name || "Unknown",

        value: item.count || 0,

        color: ["#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1"][
          index % 5
        ],
      })),
    },

    {
      title: "Property Type",

      total: propertyTypeData.reduce((sum, item) => sum + (item.count || 0), 0),

      tone: "red",

      segments: propertyTypeData.map((item, index) => ({
        label: item.propertyType || "Unknown",

        value: item.count || 0,

        color: [
          "#ef4444",
          "#f59e0b",
          "#22c55e",
          "#3b82f6",
          "#8b5cf6",
          "#ec4899",
          "#14b8a6",
          "#f97316",
          "#6366f1"
        ][index % 9],
      })),
    },

    {
      title: "Transaction Type",

      total: transactionTypeData.reduce((sum, item) => sum + (item.count || 0), 0),

      tone: "indigo",

      segments: transactionTypeData.map((item, index) => ({
        label: item.transactionType || "Unknown",

        value: item.count || 0,

        color: [
          "#6366f1",
          "#8b5cf6",
          "#ec4899",
          "#14b8a6",
          "#f97316",
          "#ef4444",
          "#f59e0b",
          "#22c55e",
          "#3b82f6"
        ][index % 9],
      })),
    },
  ];

  return (
    <div className="min-h-full bg-white">
      <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6">
        <div className="mb-1 flex items-start justify-between">
          <div>
            <div className="text-xl font-bold " style={{ color: theme }}>
              Dashboard
            </div>
            <div className="text-sm text-slate-500">CRM Analytics Overview</div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:flex-nowrap">
            <Select
              value={selectedLocation.id}
              onValueChange={(value) => {
                const selected = locations.find(
                  (loc) => loc.value === value,
                ) || {
                  value: "all",
                  label: "All Locations",
                };

                setSelectedLocation({
                  id: selected.value,
                  name: selected.label,
                });
              }}
              disabled={loading}
            >
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Location">
                  {selectedLocation.name}
                </SelectValue>
              </SelectTrigger>

              <SelectContent className="bg-white border border-gray-200 shadow-lg">
                {locations.map((location) => (
                  <SelectItem key={location.value} value={location.value}>
                    {location.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap w-8">
                From:
              </Label>

              <Input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                }}
                className="flex-1 sm:w-[130px] lg:w-[150px] border-gray-300 text-sm"
                max={toDate || new Date().toISOString().split("T")[0]}
              />
            </div>

            {/* To Date */}

            <div className="flex items-center gap-2 w-full sm:w-auto mr-0 sm:mr-4">
              <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap w-3">
                To:
              </Label>

              <Input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                }}
                className="flex-1 sm:w-[130px] lg:w-[150px] border-gray-300 text-sm"
                min={fromDate}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>

            {(fromDate || toDate) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  updateFilters({
                    fromDate: undefined,
                    toDate: undefined,
                    location:
                      selectedLocation.name !== "All Locations"
                        ? selectedLocation.name
                        : undefined,
                  });
                }}
                disabled={loading}
                className="text-gray-600 border-gray-300 w-full sm:w-auto"
              >
                <X className="h-4 w-4 mr-1" />
                Clear Dates
              </Button>
            )}
          </div>
        </div>

        {/* FILTERS */}

        <div className="flex flex-col gap-4">
          <div className="flex justify-end items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await handleRefreshDashboard();
                  setNewChartsLoading(true);
                  const { userId, role } = user || {};
                  let adminId;

                  if (role === "admin") {
                    adminId = userId;
                  } else {
                    try {
                      const parsedUserData = JSON.parse(user);

                      adminId =
                        parsedUserData._id ||
                        parsedUserData.id ||
                        parsedUserData.user_id;
                    } catch (e) {
                      adminId = user?.created_by;
                    }
                  }

                  const filters = {
                    fromDate,

                    toDate,

                    location:
                      selectedLocation.name !== "All Locations"
                        ? selectedLocation.name
                        : undefined,

                    userId,

                    role: userRole,

                    adminId,
                  };

                  const [
                    leadSourceResult,
                    touchStatusResult,
                    userDistributionResult,
                    propertyTypeResult,
                    transactionTypeResult,
                  ] = await Promise.all([
                    dashboardAPI.getLeadSourceDistribution(filters),

                    dashboardAPI.getTouchStatusDistribution(filters),

                    dashboardAPI.getUserLeadDistribution(filters),

                    dashboardAPI.getPropertyTypeDistribution(filters),

                    dashboardAPI.getTransactionTypeDistribution(filters),
                  ]);

                  setLeadSourceData(leadSourceResult);

                  setTouchStatusData(touchStatusResult);

                  setUserDistributionData(userDistributionResult);

                  setPropertyTypeData(propertyTypeResult);

                  setTransactionTypeData(transactionTypeResult);

                  toast.success("Dashboard data refreshed");
                } catch (error) {
                  console.error("Error refreshing data:", error);

                  // toast.error("Failed to refresh data");
                } finally {
                  setNewChartsLoading(false);
                }
              }}
              disabled={loading}
              className="h-8 px-4 bg-white/60 border-slate-200 hover:bg-white/80 text-slate-600 hover:text-slate-800 transition-all duration-200 shadow-sm"
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* DONUT CHARTS */}

        <section className="mb-3 mt-2">
          <div
            className={`grid grid-cols-1 gap-6 ${
              (getCurrentUserRole() === "admin" ||
                getCurrentUserRole() === "management" ||
                getCurrentUserRole() === "l1_md")
                ? "lg:grid-cols-3"
                : "lg:grid-cols-2"
            }`}
          >
            {donutCards
              .slice(
                0,
                (getCurrentUserRole() === "admin" ||
                  getCurrentUserRole() === "management" ||
                  getCurrentUserRole() === "l1_md")
                  ? donutCards.length
                  : 2
              )
              .map((d, index) => (
                <div key={d.title}>
                  <DonutChart {...d} />
                </div>
              ))}
          </div>
        </section>

        {/* NEW PIE CHARTS SECTION - ADMIN ONLY */}

        {(getCurrentUserRole() === "admin" ||
          getCurrentUserRole() === "super_admin") && (
          <section className="mb-3 mt-2">
            <div className="space-y-6">
              {/* First row - 3 charts */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {newPieCharts.slice(0, 3).map((d, index) => (
                  <div key={d.title}>
                    <DonutChart {...d} />
                  </div>
                ))}
              </div>
              {/* Second row - 2 charts */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 xl:grid-cols-3  mx-auto">
                {newPieCharts.slice(3, 5).map((d, index) => (
                  <div key={d.title}>
                    <DonutChart {...d} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="mb-1">
          {(getCurrentUserRole() === "admin" ||
            getCurrentUserRole() === "l1_md" ||
            getCurrentUserRole() === "management") && (
            <>
              <div className="p-2">
                <div className="mb-1 flex items-center gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-amber-900">
                      Leads Overview
                    </h3>

                    {/* <p className="text-sm text-amber-700 font-medium">Track your lead pipeline performance</p> */}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <WideMetricCard
                    icon={FileCheck2}
                    label="Pending Leads"
                    value={totals.pendingLeads}
                    tone="warning"
                    onClick={() => {
                      navigate("/pages/leads");
                    }}
                  />

                  <WideMetricCard
                    icon={Users}
                    label="Approved Leads"
                    value={totals.approvedLeads}
                    tone="success"
                    onClick={() => {
                      navigate("/pages/approvedleads");
                    }}
                  />

                  <WideMetricCard
                    icon={FileCheck2}
                    label="Purchased Leads"
                    value={purchasedLeadsCount}
                    tone="info"
                    onClick={() => {
                      navigate("/pages/purchasedleads");
                    }}
                  />
                </div>
              </div>
            </>
          )}

          <section>
            <div className="p-3">
              <div className="mb-1 flex items-center gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Lead Stages
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
                <StatusCard
                  icon={BadgeCheck}
                  label="Enquired"
                  value={leadStageCounts.Enquired || 0}
                  tone="success"
                  stageName="Enquired"
                  onClick={() => {
                    navigate("/pages/leads?stage=Enquired");
                  }}
                />

                <StatusCard
                  icon={Users}
                  label="Lead Allocated"
                  value={leadStageCounts["Lead allocated"] || 0}
                  tone="info"
                  stageName="Lead allocated"
                  onClick={() => {
                    navigate("/pages/leads?stage=Leadallocated");
                  }}
                />

                <StatusCard
                  icon={FileText}
                  label="Site Visit"
                  value={leadStageCounts["Site visit"] || 0}
                  tone="info"
                  stageName="Site visit"
                  onClick={() => {
                    navigate("/pages/leads?stage=Sitevisit");
                  }}
                />

                <StatusCard
                  icon={Phone}
                  label="First Called"
                  value={leadStageCounts["First called"] || 0}
                  tone="warning"
                  stageName="First called"
                  // navigate={navigate}
                  onClick={() => {
                    navigate("/pages/leads?stage=Firstcalled");
                  }}
                />

                <StatusCard
                  icon={AlertTriangle}
                  label="Lost"
                  value={leadStageCounts.Lost || 0}
                  tone="destructive"
                  stageName="Lost"
                  onClick={() => {
                    navigate("/pages/losts?stage=Lost");
                    
                  }}
                />
              </div>
            </div>
          </section>

          {/* Calls Section */}

          <div className="p-2">
            <div className="mb-1 flex items-center gap-3">
              <div>
                <h3 className="text-lg font-bold text-purple-900">
                  Call Activity
                </h3>

                {/* <p className="text-sm text-purple-700 font-medium">Monitor your communication metrics</p> */}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <WideMetricCard
                icon={Phone}
                label="Total Calls"
                value={totalCallsCount}
                tone="purple"
                onClick={() => {
                  navigate("/pages/calls");
                }}
              />

              <WideMetricCard
                icon={Phone}
                label="Today's Calls"
                value={todayCallsCount}
                tone="info"
                onClick={() => {
                  navigate("/pages/calls?date=today");
                }}
              />

              <WideMetricCard
                icon={Phone}
                label="Yesterday's Calls"
                value={yesterdayCallsCount}
                tone="destructive"
                onClick={() => {
                  navigate("/pages/calls?date=yesterday");
                }}
              />
            </div>
          </div>
        </section>

        {/* STATUS CARDS */}
      </div>
    </div>
  );
}

export default Dashboard;
