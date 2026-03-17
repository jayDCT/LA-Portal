import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { X, Search, Calendar, Filter, Clock, User, ChevronDown, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { format } from 'date-fns';
import { leadsAPI } from '../services/api';

const LeadHistoryPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const leadId = searchParams.get('leadId');
  const leadNumber = searchParams.get('leadNumber');
  
  const [historyData, setHistoryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');

  // Fetch lead history data
  useEffect(() => {
    if (leadId) {
      fetchLeadHistory();
    }
  }, [leadId]);

  const fetchLeadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await leadsAPI.getHistoryById(leadId);
      setHistoryData(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch lead history');
    } finally {
      setLoading(false);
    }
  };

  // Filter history based on search, date, and time
  const filteredHistory = useMemo(() => {
    if (!historyData?.history) return [];

    return historyData.history.filter(item => {
      // Search filter
      const matchesSearch = !searchTerm || 
        item.createdBy?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.createdBy?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.currentRole?.some(role => 
          role.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          role.role?.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        item.assignedTo?.some(user => 
          user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.role?.toLowerCase().includes(searchTerm.toLowerCase())
        );

      // Date and time filter
      let matchesDateTime = true;
      if (dateFrom || dateTo || timeFrom || timeTo) {
        const itemDate = new Date(item.createdAt);
        
        // Date filtering
        if (dateFrom) {
          const fromDate = new Date(dateFrom);
          fromDate.setHours(0, 0, 0, 0);
          if (itemDate < fromDate) matchesDateTime = false;
        }
        
        if (dateTo) {
          const toDate = new Date(dateTo);
          toDate.setHours(23, 59, 59, 999);
          if (itemDate > toDate) matchesDateTime = false;
        }
        
        // Time filtering
        if (timeFrom) {
          const [hours, minutes] = timeFrom.split(':');
          const fromTime = new Date();
          fromTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
          const itemTime = new Date();
          itemTime.setHours(itemDate.getHours(), itemDate.getMinutes(), 0, 0);
          if (itemTime < fromTime) matchesDateTime = false;
        }
        
        if (timeTo) {
          const [hours, minutes] = timeTo.split(':');
          const toTime = new Date();
          toTime.setHours(parseInt(hours), parseInt(minutes), 59, 999);
          const itemTime = new Date();
          itemTime.setHours(itemDate.getHours(), itemDate.getMinutes(), 0, 0);
          if (itemTime > toTime) matchesDateTime = false;
        }
      }

      return matchesSearch && matchesDateTime;
    });
  }, [historyData, searchTerm, dateFrom, dateTo, timeFrom, timeTo]);

  const clearFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setTimeFrom('');
    setTimeTo('');
  };

  if (!leadId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="text-gray-400 mb-4">📋</div>
          <p className="text-gray-600">No lead ID provided</p>
          <Button onClick={() => navigate('/pages/reports')} className="mt-4">
            Back to Reports
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">Lead History</h2>
              <p className="text-blue-100">Lead #{leadNumber}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 border-b bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, email, role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Date From */}
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="date"
                placeholder="From date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Date To */}
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="date"
                placeholder="To date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Clear Filters */}
            <Button
              onClick={clearFilters}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Clear Filters
            </Button>
          </div>

          {/* Time Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="time"
                placeholder="From time"
                value={timeFrom}
                onChange={(e) => setTimeFrom(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="time"
                placeholder="To time"
                value={timeTo}
                onChange={(e) => setTimeTo(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Loading lead history...</span>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-500 mb-4">⚠️</div>
              <p className="text-gray-600">{error}</p>
              <Button onClick={fetchLeadHistory} className="mt-4">
                Retry
              </Button>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">📋</div>
              <p className="text-gray-600">
                {historyData?.history?.length > 0 
                  ? 'No history records match your filters'
                  : 'No history records found for this lead'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHistory.map((item, index) => (
                <div
                  key={index}
                  className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 text-blue-600 rounded-full p-2">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.createdBy?.name || 'Unknown User'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.createdBy?.email || 'No email'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {format(new Date(item.createdAt), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(item.createdAt), 'HH:mm:ss')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Current Roles */}
                    {item.currentRole && item.currentRole.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">Current Roles:</p>
                        <div className="space-y-1">
                          {item.currentRole.map((role, roleIndex) => (
                            <div key={roleIndex} className="bg-blue-50 rounded p-2">
                              <p className="text-sm font-medium text-blue-900">{role.name}</p>
                              <p className="text-xs text-blue-700">{role.role}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Assigned To */}
                    {item.assignedTo && item.assignedTo.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">Assigned To:</p>
                        <div className="space-y-1">
                          {item.assignedTo.map((user, userIndex) => (
                            <div key={userIndex} className="bg-green-50 rounded p-2">
                              <p className="text-sm font-medium text-green-900">{user.name}</p>
                              <p className="text-xs text-green-700">{user.role}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Showing {filteredHistory.length} of {historyData?.history?.length || 0} records
            </p>
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        </div>
    </div>
  );
};

export default LeadHistoryModal;
