import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Edit, Trash2, Eye, MoreVertical, RefreshCw, ChevronLeft, X, ChevronDown } from "lucide-react";
import { useUsers } from "@/context/UsersContext";
import { useMaster } from "@/context/Mastercontext";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { useEntityAction } from "@/hooks/useEntityAction";
import toast from "react-hot-toast";
import { formatDisplayDate, safeDate } from "@/utils/dateUtils";
import PhoneInput from "@/components/ui/PhoneInput";
import { ColorPicker } from "@/components/ui/ColorPicker";
import Modal from '@/components/ui/modal';

function AdminPage() {
  // Get users data and functions from context
  const { users, loading, error, fetchUsers, createUser, updateUser, deleteUser } = useUsers();
  const { masters, loading: masterLoading } = useMaster();

  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [mode, setMode] = useState("list"); // 'list' | 'add' | 'edit' | 'view'
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "admin",
    phone_number: "",
    // location: "",
    company: "",
    theme: "",
    status: "active",
    logoImg: "",
    calculation: "no"
  });

  // Form validation state
  const [formErrors, setFormErrors] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(new Set());
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Delete dialog state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', item: null });

  // State for managing dropdown visibility and created users
  const [expandedAdmins, setExpandedAdmins] = useState(new Set());
  const [adminCreatedUsers, setAdminCreatedUsers] = useState({});

  // Entity action hook for status-aware delete
  const { handleDelete, canPerformAction, confirmModal } = useEntityAction('user');

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Filter only admin users
    const adminUsers = users.filter(user => user.role === 'admin');
    setFilteredUsers(adminUsers);
  }, [users]);

  // Extract unique locations from admin users for dropdown
  const uniqueLocations = [...new Set(users
    .filter(user => user.role === 'admin' && user.location && user.location.trim() !== '')
    .map(user => user.location.trim())
  )].sort();

  useEffect(() => {
    filterUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users, searchTerm, statusFilter, locationFilter, fromDate, toDate]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, locationFilter, fromDate, toDate]);

  // Validate form whenever formData changes (but not on every keystroke to prevent blinking)
  useEffect(() => {
    // Add a small delay to prevent validation on every keystroke
    const timeoutId = setTimeout(() => {
      validateForm();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [formData]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = '';
    }
    
    if (!formData.email.trim()) {
      errors.email = '';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!formData.role) {
      errors.role = 'Role is required';
    }
    
    if (!formData.phone_number || !formData.phone_number.trim()) {
      errors.phone_number = '';
    }
    
    // company is optional; theme always has a value so no validation needed
    
    setFormErrors(errors);
    const phoneValid = !formErrors.phone_number;
    const formValid = Object.keys(errors).length === 0 && phoneValid;
    setIsFormValid(formValid);
    
    return formValid;
  };

  // Handle phone validation change
  const handlePhoneValidation = (isValid, error) => {
    setFormErrors(prev => ({
      ...prev,
      phone_number: isValid ? '' : error
    }));
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle logo file selection
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setFormErrors(prev => ({ ...prev, logoImg: 'Logo must be in JPEG, JPG, or PNG format' }));
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        setFormErrors(prev => ({ ...prev, logoImg: 'Logo size must be less than 2MB' }));
        return;
      }

      setLogoFile(file);
      setFormErrors(prev => ({ ...prev, logoImg: '' }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Clear logo
  const clearLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
    setFormData(prev => ({ ...prev, logoImg: "" }));
  };

  const filterUsers = () => {
    if (!users) return;

    // Start with only admin users
    let filtered = users.filter(user => user.role === 'admin');

    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (user.phone_number && String(user.phone_number).toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((user) => user.status === statusFilter);
    }

    if (locationFilter !== "all") {
      filtered = filtered.filter((user) => user.location && user.location.toLowerCase() === locationFilter.toLowerCase());
    }

    if (fromDate) {
      const from = new Date(fromDate);
      from.setHours(0, 0, 0, 0); // start of day
    
      filtered = filtered.filter(user => {
        const createdAt = new Date(user.created_at);
        return createdAt >= from;
      });
    }
    
    if (toDate) {
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999); // end of day
    
      filtered = filtered.filter(user => {
        const createdAt = new Date(user.created_at);
        return createdAt <= to;
      });
    }
    

    // Sort users by creation date (newest first)
    filtered.sort((a, b) => {
      const dateA = safeDate(a.created_at);
      const dateB = safeDate(b.created_at);
      
      // Handle null dates - put them at the end
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      
      // Sort in descending order (newest first)
      return dateB.getTime() - dateA.getTime();
    });

    setFilteredUsers(filtered);
  };

  const handleAddUser = async () => {
    if (!validateForm()) {
      toast.error('Please fix the form errors before submitting');
      return;
    }

    setIsSubmitting(true);
    try {
      await createUser(formData, logoFile);
      toast.success('Admin added successfully');
      await fetchUsers(); // Refresh list to show new user at top
      setMode("list");
      setFormData({
        name: "",
        email: "",
        role: "admin",
        phone_number: "",
        // location: "",
        status: "active",
        logoImg: "",
        calculation: "no"
      });
      setLogoFile(null);
      setLogoPreview("");
      setFormErrors({});
    } catch (err) {
      // Show error message from backend if available
      if (err.message) {
        toast.error(err.message);
      } else {
        toast.error('Failed to add admin. Please try again.');
      }
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditUser = async () => {
    if (!validateForm()) {
      toast.error('Please fix the form errors before submitting');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateUser(selectedUser.user_id, formData, logoFile);
      toast.success('Admin updated successfully');
      await fetchUsers(); // Refresh list to maintain sorting
      setMode("list");
      setSelectedUser(null);
      setFormData({
        name: "",
        email: "",
        role: "admin",
        phone_number: "",
        // location: "",
        status: "active",
        logoImg: "",
        calculation: "no"
      });
      setLogoFile(null);
      setLogoPreview("");
      setFormErrors({});
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await deleteUser(userId);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteItem = async (type, itemId) => {
    if (type === 'user' && itemId) {
      await handleDeleteUser(itemId);
      setDeleteDialog({ open: false, type: '', item: null });
    }
  };

  const openEditDialog = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      phone_number: user.phone_number,
      location: user.location || "",
      company: user.company || "",
      theme: (user.theme && user.theme.theme) || "#000000",
      status: user.status,
      logoImg: user.logoImg || "",
      calculation: user.calculation || "no"
    });
    setLogoPreview(user.logoImg || "");
    setLogoFile(null);
    setMode("edit");
  };

  const openViewDialog = (user) => {
    setSelectedUser(user);
    setMode("view");
  };

  // Function to fetch users created by a specific admin
  const fetchUsersCreatedByAdmin = async (adminId) => {
    if (adminCreatedUsers[adminId]) {
      // If already fetched, just return the cached data
      return adminCreatedUsers[adminId];
    }
    
    try {
      const { usersAPI } = await import('@/services/api');
      // Call the API with the admin's user_id as admin_id parameter
      const createdUsers = await usersAPI.getAll('super_admin', adminId);
      
      // Filter out admin users to show only non-admin users created by this admin
      const nonAdminUsers = createdUsers.filter(user => user.role !== 'admin');
      
      setAdminCreatedUsers(prev => ({
        ...prev,
        [adminId]: nonAdminUsers
      }));
      
      return nonAdminUsers;
    } catch (error) {
      console.error('Error fetching users created by admin:', error);
      toast.error('Failed to fetch users created by this admin');
      return [];
    }
  };

  // Function to toggle dropdown for an admin
  const toggleAdminDropdown = async (adminId) => {
    const newExpanded = new Set(expandedAdmins);
    
    if (newExpanded.has(adminId)) {
      // Collapse if already expanded
      newExpanded.delete(adminId);
      setExpandedAdmins(newExpanded);
    } else {
      // Close all other dropdowns and open only this one
      setExpandedAdmins(new Set([adminId]));
      
      // Fetch users if not already cached
      if (!adminCreatedUsers[adminId]) {
        await fetchUsersCreatedByAdmin(adminId);
      }
    }
  };

  // Function to close all dropdowns
  const closeAllDropdowns = () => {
    setExpandedAdmins(new Set());
  };

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside any dropdown
      const isClickInsideDropdown = event.target.closest('.admin-dropdown');
      const isClickOnDropdownButton = event.target.closest('.dropdown-button');
      
      if (!isClickInsideDropdown && !isClickOnDropdownButton) {
        closeAllDropdowns();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getCategoryColor = (role) => {
    const colors = {
      admin: "bg-red-100 text-red-700",
      test: "bg-blue-100 text-blue-700"
    };
    return colors[role] || "bg-red-100 text-red-700";
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ marginLeft: 0, paddingLeft: 0 }}>
      {mode === "list" && (
        <>
          {/* Header */}
          <div className="bg-white border-b px-8 py-4">
            <div className="flex items-center justify-between max-w-[1600px] mx-auto">
              <div>
                <h1 className="text-2xl font-semibold text-indigo-700">Admin Users <span
                            className={`inline-flex px-2 sm:px-2 py-3 rounded-full text-xs font-medium ${getCategoryColor(
                              "test"
                            )} capitalize`}
                          >
                           {filteredUsers.length}

                          </span></h1>
                <p className="text-sm text-gray-500 mt-1">Admin user list · Last updated today</p>
              </div>
              <div className="flex items-center gap-3">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      className="text-gray-700"
                      onClick={fetchUsers}
                      disabled={loading}
                    >
                      Refresh
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Refresh the admin users list to get the latest data
                  </TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={() => {
                        setSelectedUser(null);
                        setFormData({
                          name: "",
                          email: "",
                          role: "admin",
                          phone_number: "",
                          // location: "",
                          status: "active",
                          logoImg: "",
                          calculation: "no"
                        });
                        setLogoFile(null);
                        setLogoPreview("");
                        setMode("add");
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Admin
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Create a new admin user account
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-[1600px] mx-auto px-8 py-6">
            <Card className="bg-white shadow-sm">
              {/* Filters */}
              <div className="p-6 border-b flex flex-wrap gap-4 items-center">
                <div className="relative flex-1 min-w-62.5">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search admin users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-300"
                  />
                </div>

                {/* Location Filter */}
                {/* <div className="flex items-center gap-2">
                  <Label className="text-sm text-gray-600 whitespace-nowrap">Location:</Label>
                  <Select
                    value={locationFilter}
                    onValueChange={(value) => {
                      setLocationFilter(value);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[150px] border-gray-300">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-lg">
                      <SelectItem value="all">All Locations</SelectItem>
                      {uniqueLocations.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div> */}

                <div className="flex items-center gap-2">
                  <Label className="text-sm text-gray-600 whitespace-nowrap">From:</Label>
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-37.5 border-gray-300"
                    max={toDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
             
                <div className="flex items-center gap-2">
                  <Label className="text-sm text-gray-600 whitespace-nowrap">To:</Label>
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => {
                      setToDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-37.5 border-gray-300"
                    min={fromDate}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Clear Date Filters Button */}
                {(fromDate || toDate) && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      setFromDate("");
                      setToDate("");
                      setCurrentPage(1);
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
                        Name
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </TableHead>
                      {/* <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </TableHead> */}
                      <TableHead className="px-3 sm:px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Calculation
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Registered Date
                      </TableHead>
                      <TableHead className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="bg-white divide-y divide-gray-200">
                    {paginatedUsers.map((user) => (
                      <TableRow
                        key={user.user_id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900 relative">
                          <div className="flex items-center gap-2">
                            <span>{user.name}</span>
                            <div className="relative">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 hover:bg-gray-100 dropdown-button"
                                onClick={() => toggleAdminDropdown(user.user_id)}
                              >
                                <ChevronDown 
                                  className={`h-4 w-4 transition-transform duration-200 ${
                                    expandedAdmins.has(user.user_id) ? 'rotate-180' : ''
                                  }`} 
                                />
                              </Button>
                              
                              {/* Dropdown Overlay */}
                              {expandedAdmins.has(user.user_id) && (
                                <div className="absolute top-full left-0 z-50 mt-1 w-[900px] bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden admin-dropdown">
                                  <div className="text-xs font-medium text-gray-700 p-3 bg-gray-100 border-b border-gray-200">
                                    Users Created by {user.name} ({adminCreatedUsers[user.user_id]?.length || 0})
                                  </div>
                                  <div className="max-h-64 overflow-y-auto">
                                    {adminCreatedUsers[user.user_id]?.length > 0 ? (
                                      <table className="w-full text-xs">
                                        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                                          <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                              Name
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                              Email
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                              Phone
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                              Role
                                            </th>
                                            <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                              Status
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-100">
                                          {adminCreatedUsers[user.user_id].map((createdUser) => (
                                            <tr key={createdUser.user_id} className="hover:bg-gray-50">
                                              <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                                                {createdUser.name}
                                              </td>
                                              <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">
                                                {createdUser.email}
                                              </td>
                                              <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">
                                                {createdUser.phone_number}
                                              </td>
                                              <td className="px-3 py-2 whitespace-nowrap text-xs">
                                                <span
                                                  className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                                                    createdUser.role
                                                  )} capitalize`}
                                                >
                                                  {createdUser.role}
                                                </span>
                                              </td>
                                              <td className="px-3 py-2 whitespace-nowrap text-xs text-center">
                                                <span
                                                  className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                                    createdUser.status === 'active' 
                                                      ? 'bg-green-100 text-green-700' 
                                                      : 'bg-gray-100 text-gray-700'
                                                  }`}
                                                >
                                                  {createdUser.status}
                                                </span>
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    ) : (
                                      <div className="p-4 text-center text-xs text-gray-500">No users created by this admin</div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                          <span
                            className={`inline-flex px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                              user.role
                            )} capitalize`}
                          >
                            {user.role}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.phone_number}
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.email}
                        </TableCell>
                        {/* <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.location || 'N/A'}
                        </TableCell> */}
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center justify-center gap-3">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-3">
                                  <Switch
                                    checked={user.status === "active"}
                                    disabled={updatingStatus.has(user.user_id)}
                                    onCheckedChange={async (checked) => {
                                      if (updatingStatus.has(user.user_id)) return;
                                      
                                      setUpdatingStatus(prev => new Set(prev).add(user.user_id));
                                      try {
                                        const newStatus = checked ? "active" : "inactive";
                                        await updateUser(user.user_id, { status: newStatus });
                                        await fetchUsers(); // Refresh list to maintain sorting
                                        toast.success(`Admin ${checked ? 'activated' : 'deactivated'} successfully`);
                                      } catch (error) {
                                        toast.error('Could not update status. Please try again.');
                                        console.error("Error updating user status:", error);
                                      } finally {
                                        setUpdatingStatus(prev => {
                                          const newSet = new Set(prev);
                                          newSet.delete(user.user_id);
                                          return newSet;
                                        });
                                      }
                                    }}
                                    id={`status-toggle-${user.user_id}`}
                                    className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-300 h-4 w-8.5 [&>span]:h-3 [&>span]:w-3"
                                  />
                                  <Label
                                    htmlFor={`status-toggle-${user.user_id}`}
                                    className={`text-sm font-medium cursor-pointer ${user.status === "active"
                                        ? "text-green-700"
                                        : "text-gray-500"
                                      }`}
                                  >
                                    {user.status === "active" ? "Active" : "Inactive"}
                                  </Label>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                {user.status === "active" 
                                  ? "Click to deactivate this admin" 
                                  : "Click to activate this admin"
                                }
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center justify-center gap-3">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-3">
                                  <Switch
                                    checked={user.calculation === "yes"}
                                    disabled={updatingStatus.has(user.user_id)}
                                    onCheckedChange={async (checked) => {
                                      if (updatingStatus.has(user.user_id)) return;

                                      setUpdatingStatus(prev => new Set(prev).add(user.user_id));
                                      try {
                                        await updateUser(user.user_id, { calculation: checked ? "yes" : "no" });
                                        await fetchUsers();
                                        toast.success(`Calculation toggle ${checked ? 'enabled' : 'disabled'} successfully`);
                                      } catch (error) {
                                        toast.error('Could not update calculation toggle. Please try again.');
                                        console.error("Error updating calculation toggle:", error);
                                      } finally {
                                        setUpdatingStatus(prev => {
                                          const newSet = new Set(prev);
                                          newSet.delete(user.user_id);
                                          return newSet;
                                        });
                                      }
                                    }}
                                    id={`yield-toggle-${user.user_id}`}
                                    className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 h-4 w-8.5 [&>span]:h-3 [&>span]:w-3"
                                  />
                                  <Label
                                    htmlFor={`yield-toggle-${user.user_id}`}
                                    className={`text-sm font-medium cursor-pointer ${user.calculation === "yes"
                                        ? "text-blue-700"
                                        : "text-gray-500"
                                      }`}
                                  >
                                    {user.calculation === "yes" ? "Yes" : "No"}
                                  </Label>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                {user.calculation === "yes"
                                  ? "Click to hide calculation for this admin and their users"
                                  : "Click to show calculation for this admin and their users"
                                }
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: '2-digit',
                            year: 'numeric'
                          }) : '-'}
                        </TableCell>
                        <TableCell className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                          <DropdownMenu>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                  >
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                              </TooltipTrigger>
                              <TooltipContent>
                                Admin user actions menu
                              </TooltipContent>
                            </Tooltip>
                            <DropdownMenuContent
                              align="end"
                              className="bg-white border shadow-lg"
                            >
                              <DropdownMenuItem
                                onClick={() => openViewDialog(user)}
                                className="cursor-pointer"
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openEditDialog(user)}
                                className="cursor-pointer"
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setDeleteDialog({ 
                                    open: true, 
                                    type: 'user', 
                                    item: { id: user.user_id, name: user.name } 
                                  });
                                }}
                                className="cursor-pointer text-red-600"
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

              {loading && (
                <div className="text-center py-12 text-gray-500">
                  <p>Loading admin users...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-12 text-red-500">
                  <p>Error: {error}</p>
                </div>
              )}

              {!loading && !error && filteredUsers.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p>No admin users found matching your criteria.</p>
                </div>
              )}

              {/* Footer */}
              <div className="px-6 py-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredUsers.length)} of {filteredUsers.length} results
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="px-3 py-1 text-sm text-gray-600 flex items-center">
                    Page {currentPage} of {totalPages || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </>
      )}

      {mode === "add" && (
        <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-start gap-4">
              
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setMode("list")}
                  className="bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white hover:shadow-md transition-all duration-200 border-slate-200"
                >
                  <ChevronLeft className="h-5 w-5 text-slate-700" />
                </Button>
                <div className="flex items-center gap-0">
                  <div>
                    <h1 className="text-2xl font-bold text-blue-700 tracking-tight">Add New Admin</h1>
                    <p className="text-gray-500 text-sm mt-1">Create a new admin user account with the details below.</p>
                  </div>
                </div>
              </div>
            </div>

            <Card className="border-0 shadow-md bg-white overflow-hidden">
              <div className="h-2 bg-indigo-500 w-full" />
              <CardHeader>
                {/* <CardTitle className="text-xl text-gray-800">Admin Information</CardTitle> */}
                <CardDescription>Personal and account details.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-gray-700 font-medium">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter admin name"
                    className="bg-gray-50/50"
                  />
                  {formErrors.name && (
                    <p className="text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email address"
                    className="bg-gray-50/50"
                  />
                  {formErrors.email && (
                    <p className="text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <PhoneInput
                    label="Phone"
                    value={formData.phone_number}
                    onChange={(value) => handleInputChange('phone_number', value)}
                    onValidationChange={handlePhoneValidation}
                    placeholder="Enter phone number"
                    className="bg-gray-50/50"
                    required={true}
                    showValidation={true}
                  />
                </div>
                {/* <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Location</Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-between bg-gray-50/50 border-gray-300">
                        {formData.location ? formData.location : "Select location"}
                        {masterLoading.locations && <span className="ml-2 text-xs text-gray-500">Loading...</span>}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] bg-white border shadow-lg max-h-60 overflow-y-auto">
                      {masters.locations && masters.locations.length > 0 ? (
                        masters.locations.map((location) => (
                          <DropdownMenuItem
                            key={location.id}
                            onClick={() => handleInputChange('location', location.name)}
                            className="cursor-pointer"
                          >
                            {location.name}
                          </DropdownMenuItem>
                        ))
                      ) : (
                        <DropdownMenuItem disabled className="text-gray-500">
                          {masterLoading.locations ? "Loading locations..." : "No locations available"}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {formErrors.location && (
                    <p className="text-sm text-red-600">{formErrors.location}</p>
                  )}
                </div> */}

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Company</Label>
                  <Input
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    placeholder="Company name"
                    className="bg-gray-50/50"
                  />
                </div>
                <div className="space-y-2 flex items-center gap-2">
                  <Label className="text-gray-700 font-medium">Theme Color</Label>
                  <ColorPicker
                    value={formData.theme}
                    onChange={(e) => handleInputChange('theme', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Logo Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <Input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleLogoChange}
                        className="bg-gray-50/50"
                      />
                      {formErrors.logoImg && (
                        <p className="text-sm text-red-600 mt-1">{formErrors.logoImg}</p>
                      )}
                    </div>
                    {(logoPreview || formData.logoImg) && (
                      <div className="relative">
                        <img
                          src={logoPreview || formData.logoImg}
                          alt="Logo preview"
                          className="w-16 h-16 object-cover rounded border border-gray-300"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={clearLogo}
                          className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Accepted formats: JPEG, JPG, PNG (Max size: 2MB) - Optional</p>
                </div>
              </CardContent>
              <div className="border-t px-6 py-4 bg-gray-50/50 flex justify-end gap-3">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" onClick={() => setMode("list")} className="border-gray-300">
                      Cancel
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Cancel and return to admin list without saving
                  </TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={handleAddUser}
                      disabled={!isFormValid || isSubmitting}
                      loading={isSubmitting}
                    >
                      {isSubmitting ? 'Adding Admin...' : 'Add Admin'}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {!isFormValid 
                      ? "Please fill in all required fields correctly" 
                      : "Create the new admin account"
                    }
                  </TooltipContent>
                </Tooltip>
              </div>
            </Card>
          </div>
        </div>
      )}

      {mode === "edit" && (
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-start gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    setMode("list");
                    setSelectedUser(null);
                  }}
                  className="bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white hover:shadow-md transition-all duration-200 border-slate-200"
                >
                  <ChevronLeft className="h-5 w-5 text-slate-700" />
                </Button>
                <div className="flex items-center gap-0">
                  <div>
                    <h1 className="text-2xl font-bold text-blue-700 tracking-tight">Edit Admin</h1>
                    <p className="text-gray-500 text-sm mt-1">Update admin user details below.</p>
                  </div>
                </div>
              </div>
            </div>

            <Card className="border-0 shadow-md bg-white overflow-hidden">
              <div className="h-2 bg-indigo-500 w-full" />
              <CardHeader>
                <CardTitle className="text-xl text-gray-800">Admin Information</CardTitle>
                <CardDescription>Personal and account details.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-name" className="text-gray-700 font-medium">Name</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter admin name"
                    className="bg-gray-50/50"
                  />
                  {formErrors.name && (
                    <p className="text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email" className="text-gray-700 font-medium">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email address"
                    className="bg-gray-50/50"
                  />
                  {formErrors.email && (
                    <p className="text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <PhoneInput
                    label="Phone"
                    value={formData.phone_number}
                    onChange={(value) => handleInputChange('phone_number', value)}
                    onValidationChange={handlePhoneValidation}
                    placeholder="Enter phone number"
                    className="bg-gray-50/50"
                    required={true}
                    showValidation={true}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Location</Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-between bg-gray-50/50 border-gray-300">
                        {formData.location ? formData.location : "Select location"}
                        {masterLoading.locations && <span className="ml-2 text-xs text-gray-500">Loading...</span>}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] bg-white border shadow-lg max-h-60 overflow-y-auto">
                      {masters.locations && masters.locations.length > 0 ? (
                        masters.locations.map((location) => (
                          <DropdownMenuItem
                            key={location.id}
                            onClick={() => handleInputChange('location', location.name)}
                            className="cursor-pointer"
                          >
                            {location.name}
                          </DropdownMenuItem>
                        ))
                      ) : (
                        <DropdownMenuItem disabled className="text-gray-500">
                          {masterLoading.locations ? "Loading locations..." : "No locations available"}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {formErrors.location && (
                    <p className="text-sm text-red-600">{formErrors.location}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Company</Label>
                  <Input
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    placeholder="Company name"
                    className="bg-gray-50/50"
                  />
                </div>
                <div className="space-y-2 flex items-center gap-2">
                  <Label className="text-gray-700 font-medium">Theme Color</Label>
                  <ColorPicker
                    value={formData.theme}
                    onChange={(e) => handleInputChange('theme', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Logo Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <Input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleLogoChange}
                        className="bg-gray-50/50"
                      />
                      {formErrors.logoImg && (
                        <p className="text-sm text-red-600 mt-1">{formErrors.logoImg}</p>
                      )}
                    </div>
                    {(logoPreview || formData.logoImg) && (
                      <div className="relative">
                        <img
                          src={logoPreview || formData.logoImg}
                          alt="Logo preview"
                          className="w-16 h-16 object-cover rounded border border-gray-300"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={clearLogo}
                          className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Accepted formats: JPEG, JPG, PNG (Max size: 2MB) - Optional</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Role</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                        formData.role
                      )} capitalize`}
                    >
                      {formData.role}
                    </span>
                  </div>
                </div>
              </CardContent>
              <div className="border-t px-6 py-4 bg-gray-50/50 flex justify-end gap-3">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setMode("list");
                        setSelectedUser(null);
                      }}
                      className="border-gray-300"
                    >
                      Cancel
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Cancel editing and return to admin list
                  </TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={handleEditUser}
                      disabled={!isFormValid || isSubmitting}
                      loading={isSubmitting}
                    >
                      {isSubmitting ? 'Updating Admin...' : 'Update Admin'}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {!isFormValid 
                      ? "Please fill in all required fields correctly" 
                      : "Save changes to this admin account"
                    }
                  </TooltipContent>
                </Tooltip>
              </div>
            </Card>
          </div>
        </div>
      )}
      {mode === "view" && selectedUser && (
        <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-start gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    setMode("list");
                    setSelectedUser(null);
                  }}
                  className="bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white hover:shadow-md transition-all duration-200 border-slate-200"
                >
                  <ChevronLeft className="h-5 w-5 text-slate-700" />
                </Button>
                <div className="flex items-center gap-0">
                  <div>
                    <h1 className="text-2xl font-bold text-blue-700 tracking-tight">View Admin</h1>
                    <p className="text-gray-500 text-sm mt-1">View admin user details below.</p>
                  </div>
                </div>
              </div>
            </div>

            <Card className="border-0 shadow-md bg-white overflow-hidden">
              
              <div className="h-2 bg-indigo-500 w-full" />
              <CardHeader>
                <CardTitle className="text-xl text-gray-800">Admin Information</CardTitle>
                <CardDescription>Personal and account details.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Name</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.name || "-"}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Email</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.email || "-"}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Phone Number</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.phone_number || "-"}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Company</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.company || "-"}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Theme</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    <span
                      className="inline-block h-5 w-5 rounded"
                      style={{ backgroundColor: (selectedUser.theme && selectedUser.theme.theme) || '#000' }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Logo</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.logoImg ? (
                      <img
                        src={selectedUser.logoImg}
                        alt="Company Logo"
                        className="h-8 w-8 object-cover rounded border border-gray-300"
                      />
                    ) : (
                      "-"
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Location</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.location || "-"}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Role</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                        selectedUser.role
                      )} capitalize`}
                    >
                      {selectedUser.role}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Status</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                    {selectedUser.status || "-"}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Created Date</Label>
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleDateString() : "-"}
                  </div>
                </div>
              </CardContent>
              <div className="border-t px-6 py-4 bg-gray-50/50 flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setMode("list");
                    setSelectedUser(null);
                  }}
                  className="border-gray-300"
                >
                  Back to List
                </Button>
                <Button
                  onClick={() => openEditDialog(selectedUser)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Admin
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, type: '', item: null })}>
        <div className="space-y-4" onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            deleteItem(deleteDialog.type, deleteDialog.item?.id);
          }
        }}>
          <h2 className="text-xl font-bold text-red-600">Delete Admin</h2>
          <p className="text-gray-700">
            Are you sure you want to delete <strong>"{deleteDialog.item?.name || ''}"</strong>?
          </p>
          <p className="text-sm text-gray-500">This action cannot be undone.</p>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, type: '', item: null })}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteItem(deleteDialog.type, deleteDialog.item?.id)}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default AdminPage;