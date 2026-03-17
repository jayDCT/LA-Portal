import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Calendar, Download, Eye, Edit, Trash2, MoreVertical } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { format } from 'date-fns';
import { leadsAPI } from '../services/api';
import { getUserRole } from '../utils/authStorage';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import FinalReportForm from '../components/FinalReportForm';
import { getTheme } from "@/utils/authStorage";
const ReportPage = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalReports, setTotalReports] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);
  const [editFormOpen, setEditFormOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
 const theme = getTheme();
  // Check user role for access control
  const userRole = getUserRole();
  const isAdmin = userRole === 'admin';

  // Debounce utility function
  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  // Fetch reports data using existing leads endpoint
  const fetchReports = async () => {
    try {
      setLoading(true);
      
      // determine current role and adminId from storage
      const userRoleStr = getUserRole();
      const isAdminUser = userRoleStr === 'admin' || userRoleStr === 'super_admin';
      const adminIdFromStorage = sessionStorage.getItem('user_id') || localStorage.getItem('user_id');
      const adminId = isAdminUser ? adminIdFromStorage : null;

      // Use existing leads API with optional adminId
      const response = await leadsAPI.getAll(null, userRoleStr, adminId);
      const data = response;

      // Display all leads (not filtering for finalReport)
      setReports(data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch reports data using existing leads endpoint
  useEffect(() => {
    fetchReports();
  }, [dateFrom, dateTo, searchTerm]); // Refetch when any filter changes

  // Reset current page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFrom, dateTo]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(() => {
      fetchReports();
    }, 500), // 500ms delay
    [fetchReports]
  );

  // Handle search input change with debouncing
  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to first page when search changes
    debouncedSearch();
  };

  const handleViewReport = (report) => {
    // Navigate to final report page for viewing
    navigate(`/pages/final-report/${report._id}`);
  };

  const handleEditReport = (report) => {
    // Navigate to edit final report page
    navigate(`/pages/final-report/${report._id}/edit`);
  };

  const handleSaveFinalReport = async (formData) => {
    try {
      // Update the lead with new finalReportInput
      const finalReportInput = {
        A: parseFloat(formData.A) || 0,
        unit: formData.unit,
        A_amount: parseFloat(formData.A_amount) || 0,
        B: parseFloat(formData.B) || 0,
        D: parseFloat(formData.D) || 0,
        E: parseFloat(formData.E) || 0,
        F: parseFloat(formData.F) || 0,
        G: parseFloat(formData.G) || 0,
        H: parseFloat(formData.H) || 0,
        K: parseFloat(formData.K) || 0,
        L: parseFloat(formData.L) || 0,
        M: parseFloat(formData.M) || 0,
        P: parseFloat(formData.P) || 0,
        Q: parseFloat(formData.Q) || 0,
        R: parseFloat(formData.R) || 0,
        S: parseFloat(formData.S) || 0
      };

      // Update the lead
      await fetch(`http://13.201.132.94
 :5000/api/leads/${selectedReport._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          finalReportInput
        })
      });

      // Refresh reports list
      fetchReports();
      setEditFormOpen(false);
      setSelectedReport(null);
    } catch (error) {
      console.error('Error saving final report:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditFormOpen(false);
    setSelectedReport(null);
  };

  const handleDeleteReport = (report) => {
    setReportToDelete(report);
    setDeleteModalOpen(true);
  };

  const confirmDeleteReport = async () => {
    if (!reportToDelete) return;
    
    try {
      // Use the same delete API as LeadsPage
      await fetch(`http://13.201.132.94
 :5000/api/leads/${reportToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Refresh the reports list
      fetchReports();
      setDeleteModalOpen(false);
      setReportToDelete(null);
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  const handleDownloadCSV = () => {
    // Download reports as CSV
    const csvContent = [
      ['Lead ID', 'Location', 'Created At', 'Mediator Name'],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reports_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleCreateFinalReportFromLead = (report) => {
    // Navigate to final report page with lead pre-selected
    navigate(`/pages/final-report?leadId=${report._id}&leadNumber=${report.lead_id}`);
  };

  const handleCreateFinalReport = () => {
    navigate('/pages/final-report');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  // Filter reports based on search term and dates
  const filteredReports = reports.filter(report => {
    // Search filtering
    const matchesSearch = !searchTerm ||
      report.lead_id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      report._id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.mediatorName?.toLowerCase().includes(searchTerm.toLowerCase());

    // Date filtering
    let matchesDateFrom = true;
    let matchesDateTo = true;
    
    if (dateFrom || dateTo) {
      const reportDateStr = report.created_at || report.createdAt || report.registeredDate;
      
      if (reportDateStr) {
        try {
          const reportDate = new Date(reportDateStr);
          
          // Check if the date is valid
          if (!isNaN(reportDate.getTime())) {
            if (dateFrom) {
              const fromDate = new Date(dateFrom);
              fromDate.setHours(0, 0, 0, 0); // Start of From date
              matchesDateFrom = reportDate >= fromDate;
            }
            
            if (dateTo) {
              const toDate = new Date(dateTo);
              toDate.setHours(23, 59, 59, 999); // End of To date
              matchesDateTo = reportDate <= toDate;
            }
          } else {
            // If report date is invalid, exclude it from date-filtered results
            matchesDateFrom = false;
            matchesDateTo = false;
          }
        } catch (error) {
          console.error('Date parsing error:', error);
          // If there's an error parsing dates, exclude the report
          matchesDateFrom = false;
          matchesDateTo = false;
        }
      } else {
        // If report has no date, exclude it from date-filtered results
        matchesDateFrom = false;
        matchesDateTo = false;
      }
    }

    return matchesSearch && matchesDateFrom && matchesDateTo;
  });

  // Pagination logic
  const itemsPerPage = 10;
  const calculatedTotalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedReports = filteredReports.slice(startIndex, endIndex);

  return (
    <>
    {/* Show "Report will be updated soon" for non-admin users */}
    {!isAdmin ? (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Report will be updated soon.</h2>
          <p className="text-gray-500">This feature is currently under maintenance.</p>
        </div>
      </div>
    ) : (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section - Same as LeadsPage */}
      <div className="bg-white border-b px-4 sm:px-8 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between max-w-400 mx-auto gap-3 sm:gap-0">
          <div className="w-full sm:w-auto">
            <h1 className="text-xl sm:text-2xl font-semibold "  style={{ color: theme }} >Reports</h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">Final reports list · Last updated today</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button 
              variant="ghost" 
              className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base" 
              onClick={fetchReports}
              disabled={loading}
            >
              Refresh
            </Button>
            {/* <Button 
              variant="outline" 
              className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base"
              onClick={handleCreateFinalReport}
              disabled={loading}
            >
              <Edit className="h-4 w-4 mr-2" />
              Create Report
            </Button> */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Reports Table with Filters */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            {/* Filters Section Inside Table Card */}
            <div className="px-4 sm:px-6 py-4 border-b">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search by Lead ID, Mediator Name, Phone, Location..."
                      value={searchTerm}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      className="pl-10 w-full"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                    className="w-full lg:w-auto"
                    placeholder="From date"
                    max={dateTo || new Date().toISOString().split('T')[0]}
                  />
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value);
                      setCurrentPage(1); // Reset to first page when filter changes
                    }}
                    className="w-full lg:w-auto"
                    placeholder="To date"
                    min={dateFrom}
                    max={new Date().toISOString().split('T')[0]}
                  />
                  {/* Clear Filters Button */}
                  {(searchTerm || dateFrom || dateTo) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="text-gray-600 border-gray-300 whitespace-nowrap"
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Table Content */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            ) : paginatedReports.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No reports found</p>
              </div>
            ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lead ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mediator Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedReports.map((report) => (
                    <tr key={report._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {report.lead_id || report._id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {report.mediatorName || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {report.contactNumber || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {report.location || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {report.created_at ? format(new Date(report.created_at), 'MMM dd, yyyy') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-white border shadow-lg">
                            {report.finalReport ? (
                              <>
                                <DropdownMenuItem
                                  onClick={() => handleViewReport(report)}
                                  className="cursor-pointer"
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  View
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleEditReport(report)}
                                  className="cursor-pointer"
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                              </>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => handleCreateFinalReportFromLead(report)}
                                className="cursor-pointer"
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Create
                              </DropdownMenuItem>
                            )}
                            {/* <DropdownMenuItem
                              onClick={() => handleDeleteReport(report)}
                              className="cursor-pointer text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem> */}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination - Same as LeadsPage */}
          {!loading && reports.length > 0 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-600 flex items-center whitespace-nowrap">
                    Page {currentPage} of {calculatedTotalPages || 1}
                  </span>
                <button
                  onClick={() => setCurrentPage(Math.min(calculatedTotalPages, currentPage + 1))}
                  disabled={currentPage === calculatedTotalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min(endIndex, filteredReports.length)}
                    </span>{' '}
                    of <span className="font-medium">{filteredReports.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    {/* Page Numbers */}
                    {/* {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, currentPage - 2) + i;
                      if (pageNum > totalPages) return null;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            currentPage === pageNum
                              ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })} */}
                    <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-600 flex items-center whitespace-nowrap">
                    Page {currentPage} of {calculatedTotalPages || 1}
                  </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(calculatedTotalPages, currentPage + 1))}
                      disabled={currentPage === calculatedTotalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Report</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Are you sure you want to delete this report? This action cannot be undone.
                </p>
              </div>
              <div className="items-center px-4 py-3">
                <button
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setReportToDelete(null);
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-24 mr-2 hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteReport}
                  className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md w-24 hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Final Report Form Modal */}
      {editFormOpen && (
        <FinalReportForm
          report={selectedReport}
          onSave={handleSaveFinalReport}
          onCancel={handleCancelEdit}
        />
      )}
      </div>
    </div>
    )}
    </>
  );
};

export default ReportPage;
