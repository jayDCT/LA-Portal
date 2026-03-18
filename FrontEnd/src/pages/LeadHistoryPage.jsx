import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { Search, Calendar, Filter, Clock, User, ArrowLeft, Download } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { format } from 'date-fns';
import { leadsAPI } from '../services/api';
import { getTheme } from '../utils/authStorage';

const LeadHistoryPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { leadId } = useParams();
  const leadNumber = searchParams.get('leadNumber');
  const theme = getTheme();
  
  const [historyData, setHistoryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');

  useEffect(() => {
    if (leadId) fetchLeadHistory();
  }, [leadId]);

  const fetchLeadHistory = async () => {
    try {
      setLoading(true);
      const data = await leadsAPI.getHistoryById(leadId);
      setHistoryData(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch lead history');
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = useMemo(() => {
    if (!historyData?.history) return [];
    return historyData.history.filter(item => {
      const matchesSearch = !searchTerm || 
        item.createdBy?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.createdBy?.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesDateTime = true;
      if (dateFrom || dateTo || timeFrom || timeTo) {
        const itemDate = new Date(item.createdAt);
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
      }
      return matchesSearch && matchesDateTime;
    });
  }, [historyData, searchTerm, dateFrom, dateTo]);

  if (!leadId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">No lead ID provided</p>
          <Button onClick={() => navigate('/pages/reports')} className="mt-4">
            Back to Reports
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section - Same as ReportPage */}
      <div className="bg-white border-b px-4 sm:px-8 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between max-w-400 mx-auto gap-3 sm:gap-0">
          <div className="w-full sm:w-auto">
            <h1 className="text-xl sm:text-2xl font-semibold" style={{ color: theme }}>
              Lead History - {leadNumber}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">Lead history records · Last updated today</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button 
              variant="outline" 
              className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base" 
              onClick={() => navigate('/pages/reports')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base" 
              onClick={fetchLeadHistory}
              disabled={loading}
            >
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          {/* History Table with Filters */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            {/* Filters Section Inside Table Card */}
            <div className="px-4 sm:px-6 py-4 border-b">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search by Name, Email, Role..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">From:</Label>
                    <Input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="w-full lg:w-auto"
                      placeholder="From date"
                      max={dateTo || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Label className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">To:</Label>
                    <Input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="w-full lg:w-auto"
                      placeholder="To date"
                      min={dateFrom}
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  {/* Clear Filters Button */}
                  {(searchTerm || dateFrom || dateTo) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchTerm('');
                        setDateFrom('');
                        setDateTo('');
                        setTimeFrom('');
                        setTimeTo('');
                      }}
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
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-600">{error}</p>
                <Button onClick={fetchLeadHistory} className="mt-4">Retry</Button>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No history records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                       Last Modified Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Modified Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredHistory.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.createdBy?.name || 'Unknown User'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.currentRole?.[0]?.role || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.createdBy?.email || 'No email'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {format(new Date(item.createdAt), 'MMM dd, yyyy')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {format(new Date(item.createdAt), 'HH:mm:ss')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadHistoryPage;
