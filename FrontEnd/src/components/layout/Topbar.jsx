import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, Menu } from "lucide-react";

import { navItems } from "./Sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "../../context/AuthContext";
import { locationsAPI } from "@/services/api";
import { getTheme } from "@/utils/authStorage";
const pageTitles = {
  "/pages": "Dashboard",
  "/pages/dashboard": "Dashboard",
  "/pages/leads": "Leads",
  "/pages/users": "Users",
  "/pages/admins": "Admins",
  "/pages/approvedleads": "Approval",
  "/pages/purchasedleads":"Purchased",
  "/pages/mediators": "Mediators",
  "/pages/masters": "Masters",
  "/pages/documents": "Documents",
  "/pages/profile": "Profile",
  "/pages/calls": "Calls",
};


function Topbar() {
  const { user, userRole, logout, userAccess } = useAuth();
  const location = useLocation();
  const navigate = useNavigate()
  let title = pageTitles[location.pathname] || "Dashboard";
  // hide admin title for non-super-admin users
  if (location.pathname === "/pages/admins" && userRole !== "superAdmin") {
    title = "Dashboard";
  }
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [selectedLocation, setSelectedLocation] = React.useState("all");
  const [locations, setLocations] = React.useState([
    { label: "All Locations", value: "all" }
  ]);
 const theme = getTheme();
  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Fetch locations from API
  React.useEffect(() => {
    const fetchLocations = async () => {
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
        
        const locationsData = await locationsAPI.getAll(userRole, adminId);
        const formattedLocations = [
          { label: "All Locations", value: "all" },
          ...locationsData.map(loc => ({
            label: loc.name || loc.location_name || loc.location || 'Unknown',
            value: loc._id || loc.id || loc.name || loc.location_name || loc.location || 'unknown'
          }))
        ];
        setLocations(formattedLocations);
      } catch (error) {
        console.error('Failed to fetch locations:', error);
        // Keep default locations if API fails
        setLocations([
          { label: "All Locations", value: "all" },
          { label: "Chennai", value: "chennai" },
          { label: "Bangalore", value: "bangalore" },
          { label: "Mysore", value: "mysore" }
        ]);
      }
    };

    fetchLocations();
  }, []);

  // Filter navigation items based on user access from login response
  const allNavItemsWithAccess = navItems.map(item => ({
    ...item,
    hasAccess: !item.page || userAccess.includes("*") || userAccess.includes(item.page),
    disabled: item.page && !userAccess.includes("*") && !userAccess.includes(item.page)
  }));

  // Function to get initials from user name
  const getInitials = (name) => {
    if (!name || typeof name !== 'string') {
      return 'U'; // Default for undefined/invalid names
    }
    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase();
  };

  const isItemActive = (path) => {
    return (
      location.pathname === path ||
      (path === "/pages/dashboard" && location.pathname === "/pages")
    );
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-white shadow-sm">
      <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {/* Mobile Menu Button */}
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="border-r border-indigo-700 bg-indigo-700 p-0 text-white w-[280px]">
              <div className="flex h-16 items-center border-b border-indigo-600/60 px-4">
                <Link to="/pages/dashboard" className="text-sm font-semibold text-white" onClick={() => setMobileNavOpen(false)}>
                  Land Lead Aggregation
                </Link>
              </div>
              <nav className="px-3 py-4" aria-label="Primary">
                <div className="space-y-1">
                  {allNavItemsWithAccess
                    .filter((item) => !item.disabled) // Hide disabled items completely
                    .map((item) => {
                      const active = isItemActive(item.path);
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setMobileNavOpen(false)}
                          className={
                            "group flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
                            (active
                              ? "bg-indigo-500/25 text-white"
                              : "text-white/90 hover:bg-indigo-500/15 hover:text-white")
                          }
                        >
                          <Icon className="h-4 w-4" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                </div>
              </nav>
              
              {/* Documents Section */}
              <div className="border-t border-indigo-600/60 px-3 py-4">
                <div className="px-3 text-[11px] font-semibold tracking-wider text-white/80 mb-2">
                  DOCUMENTS
                </div>
                <div className="space-y-1">
                  <Link
                    to="/pages/documents#policies"
                    onClick={() => setMobileNavOpen(false)}
                    className="group flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-white/90 hover:bg-indigo-500/15 hover:text-white transition-colors"
                  >
                    Policies
                  </Link>
                  <Link
                    to="/pages/documents#cmda-master-plan"
                    onClick={() => setMobileNavOpen(false)}
                    className="group flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-white/90 hover:bg-indigo-500/15 hover:text-white transition-colors"
                  >
                    CMDA Master Plan
                  </Link>
                  <Link
                    to="/pages/documents#wikimapia"
                    onClick={() => setMobileNavOpen(false)}
                    className="group flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-white/90 hover:bg-indigo-500/15 hover:text-white transition-colors"
                  >
                    Wikimapia
                  </Link>
                  <Link
                    to="/pages/documents#guideline-value"
                    onClick={() => setMobileNavOpen(false)}
                    className="group flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-white/90 hover:bg-indigo-500/15 hover:text-white transition-colors"
                  >
                    Guideline Value
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {/* Desktop Title - Hidden on mobile */}
          {/* <div className="hidden md:block">
            <div className="text-base font-bold text-indigo-700">{title}</div>
          </div> */}

          {/* Mobile Title - Visible only on mobile */}
          {/* <div className="md:hidden">
            <div className="text-base font-bold text-indigo-700">{title}</div>
          </div> */}

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {allNavItemsWithAccess
              .filter((item) => !item.disabled) // Hide disabled items completely
              .map((item) => {
                const active = isItemActive(item.path);
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={
                      "rounded-full px-3 py-2 text-sm font-medium transition-colors " +
                      (active
                        ? `text-white`
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900")
                    }
                    style={{
                      backgroundColor: active ? theme : 'transparent'
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* <Select value={selectedLocation} onValueChange={setSelectedLocation}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 shadow-lg">
              {locations.map((location) => (
                <SelectItem key={location.value} value={location.value}>
                  {location.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell />
          </Button> */}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label="Open user menu"
              >
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-indigo-600 text-white">
                    {getInitials(user?.name)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white border border-gray-200 shadow-lg">
              <DropdownMenuLabel className="text-slate-900">Account</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-gray-200" />
              <DropdownMenuItem className="text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer" onClick={() => navigate('/pages/profile')}>Profile</DropdownMenuItem>
              {/* <DropdownMenuItem className="text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer">Settings</DropdownMenuItem> */}
              {/* <DropdownMenuSeparator className="bg-gray-200" /> */}
              <DropdownMenuItem className="text-slate-700 hover:bg-red-50 hover:text-red-700 cursor-pointer" onClick={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
export default Topbar
