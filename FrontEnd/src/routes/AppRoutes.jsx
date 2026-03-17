import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import MainLayout from "@/components/layout/MainLayout";
import Dashboard from "@/pages/Dashboard";
import Users from "@/pages/Users";
import AdminPage from "@/pages/superAdminPages/AdminPage";
import LeadsPage from "@/pages/LeadsPage";
import ReportPage from "@/pages/ReportPage";
import LeadHistoryPage from "@/pages/LeadHistoryPage";
import FinalReportPage from "@/pages/FinalReportPage";
import Documents from "@/pages/Documents";
import Mediators from "@/pages/Mediators";
import Login from "@/pages/auth/Login";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import VerifyOtp from "@/pages/auth/VerifyOtp";
import ResetPassword from "@/pages/auth/ResetPassword";
import ChangePassword from "@/pages/auth/ChangePassword";
import FirstTimePasswordChange from "@/pages/auth/FirstTimePasswordChange";
import ApprovedLeads from "@/pages/ApprovedLeads";
import PurchasedLeads from "@/pages/PurchasedLeads";
import Leads from "@/pages/Leads/index";
import Unauthorized from "@/pages/Unauthorized";
import Calls from "@/pages/Calls";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import PasswordChangeProtectedRoute from "@/components/auth/PasswordChangeProtectedRoute";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { PERMISSIONS } from "@/config/rbac";
// const Leads = () => (
//   <div className="p-6">
//     <h1 className="text-2xl font-bold">Leads</h1>
//   </div>
// );
const Owners = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold">Owners</h1>
  </div>
);
import Masters from "@/pages/Masters";
import Profile from "@/pages/Profile";
import CalculationPage from "@/pages/Calculation";

// Simple redirect component
const DashboardRedirect = () => {
  const { userRole, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Get role from multiple sources
    const contextRole = userRole;
    const userObjectRole = user?.role;
    const effectiveRole = contextRole || userObjectRole;

    console.log('DashboardRedirect - Context Role:', contextRole);
    console.log('DashboardRedirect - User Object Role:', userObjectRole);
    console.log('DashboardRedirect - Effective Role:', effectiveRole);

    if (effectiveRole === 'superAdmin') {
      console.log('Redirecting superAdmin to /pages/admins');
      navigate('/pages/admins', { replace: true });
    } else {
      console.log('Redirecting to /pages/dashboard');
      navigate('/pages/dashboard', { replace: true });
    }
  }, [userRole, user, navigate]);

  return null;
};

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<Navigate to="/login" />} />
          <Route path="/verify-otp" element={<Navigate to="/login" />} />
          <Route path="/reset-password" element={<Navigate to="/login" />} />
          <Route path="/first-time-password-change" element={<Navigate to="/login" />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          {/* Protected Routes */}
          <Route path="/pages" element={
            <PasswordChangeProtectedRoute>
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_DASHBOARD}>
                <MainLayout />
              </ProtectedRoute>
            </PasswordChangeProtectedRoute>
          }>
            <Route index element={<DashboardRedirect />} />
            <Route path="dashboard" element={<Dashboard />} />
            {/* Lead Management Routes */}
            <Route path="leads" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_LEADS}>
                <LeadsPage />
              </ProtectedRoute>
            } />
            <Route path="approvedLeads" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_LEADS}>
                <ApprovedLeads />
              </ProtectedRoute>
            } />
            <Route path="purchasedLeads" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_LEADS}>
                <PurchasedLeads />
              </ProtectedRoute>
            } />
            <Route path="leads/new" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.LEAD_CREATE}>
                <Leads />
              </ProtectedRoute>
            } />
            <Route path="leads/:id/edit" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.LEAD_EDIT}>
                <Leads />
              </ProtectedRoute>
            } />

            {/* User Management Routes */}
            <Route path="users" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_USERS}>
                <Users />
              </ProtectedRoute>
            } />

            {/* Admin Management Routes - Only SuperAdmin Access */}
            <Route path="admins" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_ADMINS}>
                <AdminPage />
              </ProtectedRoute>
            } />

            {/* Document Management Routes */}
            <Route path="documents" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_DOCUMENTS}>
                <Documents />
              </ProtectedRoute>
            } />

            {/* Other Routes */}
            <Route path="owners" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_OWNERS}>
                <Owners />
              </ProtectedRoute>
            } />
            <Route path="mediators" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_MEDIATORS}>
                <Mediators />
              </ProtectedRoute>
            } />
            <Route path="masters" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_MASTERS}>
                <Masters />
              </ProtectedRoute>
            } />

            <Route path="profile" element={<Profile />} />
            <Route path="change-password" element={<ChangePassword />} />
            <Route path="calls" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_CALLS}>
                <Calls />
              </ProtectedRoute>
            } />
             <Route path="calculation" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_CALCULATION}>
                <CalculationPage />
              </ProtectedRoute>
            } />
            <Route path="reports" element={<ReportPage />} />
            <Route path="lead-history/:leadId" element={<LeadHistoryPage />} />
            <Route path="final-report/" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_REPORTS}>
                <FinalReportPage />
              </ProtectedRoute>
            } />
            <Route path="final-report/:id" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_REPORTS}>
                <FinalReportPage />
              </ProtectedRoute>
            } />
            <Route path="final-report/:id/edit" element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGE_REPORTS}>
                <FinalReportPage />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
  );
}

export default AppRoutes;
