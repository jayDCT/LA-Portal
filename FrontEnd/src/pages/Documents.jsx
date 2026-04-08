import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { documentationAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Map, Globe, Scale, ExternalLink, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Modal from '@/components/ui/modal';
import { getTheme } from '@/utils/authStorage';

const Documents = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [documentation, setDocumentation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    policies: '',
    cmdaMasterPlan: '',
    wikipedia: '',
    guidelineValue: ''
  });
  const theme = getTheme();

  // Get current hash from URL
  const currentHash = location.hash || '#policies';
  
  // Fetch documentation URLs from backend
  useEffect(() => {
    const fetchDocumentation = async () => {
      try {
        setLoading(true);
        const userRole = user?.role || 'tele_caller';
        const adminId = user?.role === 'admin' || user?.role === 'super_admin' ? user.id : sessionStorage.getItem('admin_id');
        
        const response = await documentationAPI.getAll(userRole, adminId);
        
        console.log('Fetch documentation response:', response);
        
        if (response && response.data) {
          setDocumentation(response.data);
          setFormData({
            policies: response.data.policies || '',
            cmdaMasterPlan: response.data.cmdaMasterPlan || '',
            wikipedia: response.data.wikipedia || '',
            guidelineValue: response.data.guidelineValue || ''
          });
        } else if (response) {
          setDocumentation(response);
          setFormData({
            policies: response.policies || '',
            cmdaMasterPlan: response.cmdaMasterPlan || '',
            wikipedia: response.wikipedia || '',
            guidelineValue: response.guidelineValue || ''
          });
        }
      } catch (error) {
        console.error('Error fetching documentation:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocumentation();
  }, [user]);

  // Redirect to specific URL based on hash
  useEffect(() => {
    if (documentation) {
      let targetUrl = '';
      
      switch (currentHash) {
        case '#policies':
          targetUrl = documentation.policies;
          break;
        case '#cmda-master-plan':
          targetUrl = documentation.cmdaMasterPlan;
          break;
        case '#wikimapia':
          targetUrl = documentation.wikipedia;
          break;
        case '#guideline-value':
          targetUrl = documentation.guidelineValue;
          break;
      }
      
      if (targetUrl) {
        // Open URL in new tab
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
    }
  }, [currentHash, documentation]);

  const documentsItems = [
    { 
      id: 'policies', 
      hash: '#policies', 
      label: 'Policies', 
      icon: ShieldCheck,
      url: documentation?.policies 
    },
    { 
      id: 'cmda-master-plan', 
      hash: '#cmda-master-plan', 
      label: 'CMDA Master Plan', 
      icon: Map,
      url: documentation?.cmdaMasterPlan 
    },
    { 
      id: 'wikipedia', 
      hash: '#wikimapia', 
      label: 'Wikipedia', 
      icon: Globe,
      url: documentation?.wikipedia 
    },
    { 
      id: 'guideline-value', 
      hash: '#guideline-value', 
      label: 'Guideline Value', 
      icon: Scale,
      url: documentation?.guidelineValue 
    }
  ];

  const handleEdit = () => {
    setEditModalOpen(true);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const userRole = user?.role || 'tele_caller';
      const adminId = user?.role === 'admin' || user?.role === 'super_admin' ? user.id : sessionStorage.getItem('admin_id');
      
      // Add URL validation and formatting
      const formatUrl = (url) => {
        if (!url || url.trim() === '') return '';
        let formattedUrl = url.trim();
        if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
          formattedUrl = 'https://' + formattedUrl;
        }
        return formattedUrl;
      };

      const payload = {
        policies: formatUrl(formData.policies),
        cmdaMasterPlan: formatUrl(formData.cmdaMasterPlan),
        wikipedia: formatUrl(formData.wikipedia),
        guidelineValue: formatUrl(formData.guidelineValue)
      };

      console.log('Sending documentation payload:', payload);

      const result = await documentationAPI.createOrUpdate(payload);

      console.log('Documentation API response:', result);

      // Handle different response formats
      if (result && (result.success || result.data)) {
        // Update local state with formatted URLs
        const updatedDocumentation = {
          ...documentation,
          ...payload
        };
        setDocumentation(updatedDocumentation);
        setFormData({
          policies: payload.policies,
          cmdaMasterPlan: payload.cmdaMasterPlan,
          wikipedia: payload.wikipedia,
          guidelineValue: payload.guidelineValue
        });
        setEditModalOpen(false);
        
        // Dispatch custom event to notify sidebar
        window.dispatchEvent(new CustomEvent('documentation:updated', {
          detail: { documentation: updatedDocumentation }
        }));
        
        alert('Documentation URLs saved successfully!');
      } else {
        console.error('Save failed:', result);
        alert('Failed to save documentation URLs: ' + (result?.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error saving documentation:', error);
      alert('Error saving documentation URLs: ' + (error.message || 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        <div className="text-xl font-semibold text-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
      <div className="flex justify-between items-center mb-6">
        <div className="text-xl font-semibold text-foreground">Documents</div>
        {(user?.role === 'admin' || user?.role === 'super_admin') && (
          <Button 
            onClick={handleEdit}
            className="flex items-center gap-2"
            style={{ backgroundColor: theme }}
          >
            <Settings className="h-4 w-4" />
            Edit URLs
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {documentsItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentHash === item.hash;
          const hasUrl = item.url && item.url.trim() !== '';
          
          return (
            <Card key={item.id} className="relative">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Icon className="h-5 w-5" style={{ color: theme }} />
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">URL Status:</span>
                    <span className={`text-sm font-medium ${hasUrl ? 'text-green-600' : 'text-gray-400'}`}>
                      {hasUrl ? 'Configured' : 'Not Set'}
                    </span>
                  </div>
                  
                  {hasUrl && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground truncate flex-1">
                        {item.url}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
                        className="flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open
                      </Button>
                    </div>
                  )}
                  
                  {!hasUrl && (
                    <div className="text-sm text-gray-400">
                      No URL configured. Please contact administrator to set the URL.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit URLs Modal */}
      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)}>
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-indigo-700">Edit Documentation URLs</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Policies URL
              </label>
              <Input
                value={formData.policies}
                onChange={(e) => handleInputChange('policies', e.target.value)}
                placeholder="Enter Policies URL"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CMDA Master Plan URL
              </label>
              <Input
                value={formData.cmdaMasterPlan}
                onChange={(e) => handleInputChange('cmdaMasterPlan', e.target.value)}
                placeholder="Enter CMDA Master Plan URL"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Wikipedia URL
              </label>
              <Input
                value={formData.wikipedia}
                onChange={(e) => handleInputChange('wikipedia', e.target.value)}
                placeholder="Enter Wikipedia URL"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Guideline Value URL
              </label>
              <Input
                value={formData.guidelineValue}
                onChange={(e) => handleInputChange('guidelineValue', e.target.value)}
                placeholder="Enter Guideline Value URL"
                className="w-full"
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              style={{ backgroundColor: theme }}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Documents;

