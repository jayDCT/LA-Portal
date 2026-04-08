
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useUsers } from "@/context/UsersContext";
import { useAuth } from "@/context/AuthContext";
import { hasAccess } from "@/config/rbac";
import { getTheme } from "@/utils/authStorage";
import { documentationAPI } from "@/services/api";
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Map,
  Scale,
  ShieldCheck,
  Globe,
  Users,
  UserRound,
  Handshake,
  Settings,
} from "lucide-react";

export const navItems = [
  { path: "/pages/dashboard", label: "Dashboard", icon: LayoutDashboard ,page: "dashboard"},
  { path: "/pages/leads", label: "Leads", icon: Users , page: "lead"},
  { path: "/pages/users", label: "Users", icon: UserRound , page: "users"},
  { path: "/pages/admins", label: "Admins", icon: ShieldCheck , page: "admins"},
  { path: "/pages/approvedleads", label: "Approval", icon: UserRound ,page: "approved" },
  { path: "/pages/purchasedleads", label: "Purchased", icon: UserRound , page: "purchased"},
  { path: "/pages/calls", label: "Call", icon: FileText,page: "calls" },
  // { path: "/pages/owners", label: "Approval", icon: Users },
  { path: "/pages/mediators", label: "Mediators", icon: Handshake , page: "mediator"},
  { path: "/pages/masters", label: "Masters", icon: Settings , page: "masters"  },
  { path: "/pages/calculation", label: "Calculation", icon: BarChart3, page: "calculation" },
  { path: "/pages/reports", label: "Reports", icon: BarChart3, page: "reports" },

]

const documentsItems = [
  { hash: "#policies", label: "Policies", icon: ShieldCheck, getUrl: (doc) => doc?.policies },
  { hash: "#cmda-master-plan", label: "CMDA Master Plan", icon: Map, getUrl: (doc) => doc?.cmdaMasterPlan },
  { hash: "#wikimapia", label: "Wikipedia", icon: Globe, getUrl: (doc) => doc?.wikipedia },
  { hash: "#guideline-value", label: "Guideline Value", icon: Scale, getUrl: (doc) => doc?.guidelineValue },
];
function Sidebar() {
  const location = useLocation();
  const { users, fetchUsers, loading } = useUsers();
  const { userRole, user } = useAuth();
  const [documentation, setDocumentation] = useState(null);
  const activeDocHash =
    location.pathname === "/pages/documents" ? location.hash || "#policies" : "";
  const isSuperAdmin = user?.role === 'superAdmin';
  
  // Fetch documentation URLs on component mount and add refresh mechanism
  const fetchDocumentation = async () => {
    try {
      const userRole = user?.role || 'tele_caller';
      const adminId = user?.role === 'admin' || user?.role === 'super_admin' ? user.id : sessionStorage.getItem('admin_id');
      
      const response = await documentationAPI.getAll(userRole, adminId);
      
      console.log('Sidebar documentation response:', response);
      
      if (response && response.data) {
        setDocumentation(response.data);
      } else if (response) {
        setDocumentation(response);
      }
    } catch (error) {
      console.error('Error fetching documentation for sidebar:', error);
    }
  };

  useEffect(() => {
    fetchDocumentation();
    // fetchUsers();
  }, [user]);

  // Add event listener for documentation updates
  useEffect(() => {
    const handleDocumentationUpdate = () => {
      console.log('Documentation updated, refreshing sidebar...');
      fetchDocumentation();
    };

    // Listen for custom event from Documents page
    window.addEventListener('documentation:updated', handleDocumentationUpdate);
    
    return () => {
      window.removeEventListener('documentation:updated', handleDocumentationUpdate);
    };
  }, [user]);

  // Handle direct URL navigation
  const handleDocumentClick = (item) => {
    try {
      const url = item.getUrl(documentation);
      
      if (url && url.trim() !== '') {
        // Validate and format URL
        let finalUrl = url.trim();
        
        // Ensure URL has proper protocol
        if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
          finalUrl = 'https://' + finalUrl;
        }
        
        console.log(`Opening URL for ${item.label}:`, finalUrl);
        
        // Always try to open in new tab
        window.open(finalUrl, '_blank', 'noopener,noreferrer');
      } else {
        // If no URL is set, navigate to documents page
        console.log(`No URL configured for ${item.label}, navigating to documents page`);
        // window.location.href = `/pages/documents${item.hash}`;
      }
    } catch (error) {
      console.error('Error handling document click:', error);
      // Fallback to documents page
      window.location.href = `/pages/documents${item.hash}`;
    }
  };
  // Filter navigation items based on user role
  const filteredNavItems = navItems.filter(item => {
    if (!item.page) return true; // Show items without page requirement
    return hasAccess(userRole, item.page);
  });

  // Show disabled items with tooltips for better UX
  const allNavItemsWithAccess = navItems.map(item => ({
    ...item,
    hasAccess: !item.page || hasAccess(userRole, item.page),
    disabled: item.page && !hasAccess(userRole, item.page)
  }));
  const theme = getTheme();
  return (
    // <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-52 md:flex-col md:border-r md:border-indigo-700 md:bg-indigo-700">
    <aside
  className="hidden md:fixed md:inset-y-0 md:flex md:w-52 md:flex-col md:border-r"
  style={{
    backgroundColor: theme,
    borderColor: theme,
  }}
>
      <div className="flex h-16 items-center border-b px-4"  style={{
    borderColor: `${theme}99`, 
  }}>
        <div className="text-sm font-semibold tracking-tight text-white">
          Land Lead Aggregation
        </div>
      </div>
      {isSuperAdmin == false ?  (
      <div className="flex-1 overflow-y-auto">
          
        {/* <div className="px-3 py-4">
          <div className="px-3 text-[11px] font-semibold tracking-wider text-white/80">
            EMPLOYEE
          </div>
          <div className="border-t pt-0.5 mt-2"  style={{
    borderColor: `${theme}99`, // 60% opacity
  }}>
            <div className="mt-2 space-y-1 max-h-82 overflow-y-auto custom-scrollbar">
              {loading ? (
                <div className="px-3 text-xs text-white/60">Loading users...</div>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <div key={user.user_id || user.id} className="px-3 py-1">
                    <div className="text-sm font-medium text-white/90">
                      {user.username || user.name || 'Unknown User'} - {user.role || 'No role'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-3 text-xs text-white/60">No users found</div>
              )}
            </div>
          </div>
        </div> */}
      
        <div className="border-t pt-2" style={{
    borderColor: `${theme}99`, // 60% opacity
  }}>
          <div className="px-3 text-[11px] font-semibold tracking-wider text-white/80">
            DOCUMENTS
          </div>


          <div className="border-t pt-0.5 mt-1"  style={{
    borderColor: `${theme}99`, // 60% opacity
  }}>
            <div className="mt-2 space-y-1">
              {documentsItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeDocHash === item.hash;
                const url = item.getUrl(documentation);
                const hasUrl = url && url.trim() !== '';

                return (
                  <button
                    key={item.hash}
                    onClick={() => handleDocumentClick(item)}
                    className={cn(
                      "w-full group flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "bg-indigo-500/25 text-white"
                        : "text-white/90 hover:bg-indigo-500/15 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="truncate flex-1 text-left">{item.label}</span>
                    {hasUrl && (
                      <span className="w-2 h-2 bg-green-400 rounded-full" title="URL configured" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>



        </div>
        {/* <div className="px-3 py-6 text-[11px] font-semibold tracking-wider text-white/80">
            RECENT ACTIVE LEADS
          </div> */}
      </div>) : null}
       <div className="px-3 py-4">
        
         
        </div>
      <div className="border-t border-indigo-600/60 p-3">
        <div className="rounded-lg bg-white/10 px-3 py-2 text-xs text-white/80">
          Land Lead Aggregation
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

