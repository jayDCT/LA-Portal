import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { Search, Calendar, Filter, Clock, User, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { format } from 'date-fns';
import { leadsAPI } from '../services/api';

const LeadHistoryPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { leadId } = useParams();
  const leadNumber = searchParams.get('leadNumber');
  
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
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => navigate('/pages/reports')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Reports
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Lead History</h1>
                <p className="text-gray-600">Lead #{leadNumber}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600">{error}</p>
              <Button onClick={fetchLeadHistory} className="mt-4">Retry</Button>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No history records found</p>
            </div>
          ) : (
            <div className="p-6">
              <div className="space-y-4">
                {filteredHistory.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-600 rounded-full p-2">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold">
                            {item.createdBy?.name || 'Unknown User'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {item.createdBy?.email || 'No email'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {format(new Date(item.createdAt), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-sm text-gray-500">
                          {format(new Date(item.createdAt), 'HH:mm:ss')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeadHistoryPage;
