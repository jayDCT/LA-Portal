import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Modal from '@/components/ui/modal';
import { Edit, Plus, Trash2, FileText, ShieldCheck, Map, Globe, Scale, Eye, EyeOff } from 'lucide-react';
import { useMaster } from '@/context/Mastercontext';
import { getTheme } from "@/utils/authStorage";
import { documentationAPI } from '@/services/api';

const Masters = () => {
  const {
    masters,
    loading,
    error,
    fetchAllData,
    fetchDocumentation,
    createOrUpdateDocumentation,
    addDocumentationItem,
    updateDocumentationItem,
    deleteDocumentationItem,
    addLocation,
    updateLocation,
    deleteLocation,
    addRegion,
    updateRegion,
    deleteRegion,
    addZone,
    updateZone,
    deleteZone,
    addType,
    updateType,
    deleteType,
    addPropertyType,
    updatePropertyType,
    deletePropertyType,
    addStage,
    updateStage,
    deleteStage,
    addSourceCategory,
    updateSourceCategory,
    deleteSourceCategory,
    addSource,
    updateSource,
    deleteSource,
    addTransactionType,
    updateTransactionType,
    deleteTransactionType,
    addNotesCategory,
    updateNotesCategory,
    deleteNotesCategory,
    addLiaisonStage,
    updateLiaisonStage,
    deleteLiaisonStage,
  } = useMaster();

  // Icon mapping for documentation
  const iconMap = {
    FileText,
    ShieldCheck,
    Map,
    Globe,
    Scale,
    Eye,
    EyeOff
  };

  const [activeTab, setActiveTab] = useState('location');
  const [form, setForm] = useState({ open: false, type: '', data: {}, editing: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', item: null });
  const [documentationUrls, setDocumentationUrls] = useState({
    policies: '',
    cmdaMasterPlan: '',
    wikipedia: '',
    guidelineValue: ''
  });
  const [currentPage, setCurrentPage] = useState({
    location: 1,
    region: 1,
    zone: 1,
    propertytype: 1,
    type: 1,
    stage: 1,
    sourceCategory: 1,
    source: 1,
    transactionType: 1,
    documentation: 1,
    notesCategory: 1,
    liaisonStage: 1,
  });
  const itemsPerPage = 10;
  const theme = getTheme();

  // Fetch all data on component mount only once
  useEffect(() => {
    fetchAllData();
  }, []); // Empty dependency array to run only on mount

  // Sync documentationUrls with masters.documentation when data is fetched
  useEffect(() => {
    if (masters && masters.documentation) {
      setDocumentationUrls({
        policies: masters.documentation.policies || '',
        cmdaMasterPlan: masters.documentation.cmdaMasterPlan || '',
        wikipedia: masters.documentation.wikipedia || '',
        guidelineValue: masters.documentation.guidelineValue || ''
      });
    }
  }, [masters?.documentation]);

  const formatName = useCallback((value) =>
    value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
  , []);

  // Generic CRUD handlers
  const getList = useCallback((type) => {
    if (type === 'documentation') {
      // Use dynamic items array
      const items = masters.documentation?.items || [];
      return items.map(item => ({
        id: item.id,
        name: item.label,
        url: item.url,
        visible: item.visible !== false,
        icon: item.icon || 'FileText',
        order: item.order || 0,
        _id: item._id
      })).sort((a, b) => a.order - b.order);
    }
    const keyMap = {
      'location': 'locations',
      'region': 'regions',
      'zone': 'zones',
      'type': 'types',
      'propertytype': 'propertyTypes',
      'stage':'stages',
      'sourceCategory': 'sourceCategories',
      'source': 'sources',
      'transactionType': 'transactionTypes',
      'notesCategory': 'notesCategories',
      'liaisonStage': 'liaisonStages'
    };
    return masters ? (masters[keyMap[type]] || []) : [];
  }, [masters, documentationUrls]);
  const setList = useCallback((type, newList) => {
    const keyMap = {
      'location': 'locations',
      'region': 'regions',
      'zone': 'zones',
      'type': 'types',
      'propertytype': 'propertyTypes',
      'stage':'stages',
      'sourceCategory': 'sourceCategories',
      'source': 'sources',
      'transactionType': 'transactionTypes',
      'notesCategory': 'notesCategories',
      'liaisonStage': 'liaisonStages'
    };
    setMasters(prev => ({ ...prev, [keyMap[type]]: newList }));
  }, []);

  const addItem = useCallback((type, data) => {
    setList(type, [...getList(type), { id: crypto.randomUUID(), ...data }]);
    closeForm();
  }, [getList, setList]);

  const updateItem = useCallback((type, itemId, data) => {
    setList(type, getList(type).map(item => 
      item.id === itemId ? { ...item, ...data } : item
    ));
    closeForm();
  }, [getList, setList]);

  const deleteItem = useCallback(async (type, itemId) => {
    let result;
    if (type === 'location') {
      result = await deleteLocation(itemId);
    } else if (type === 'region') {
      result = await deleteRegion(itemId);
    } else if (type === 'zone') {
      result = await deleteZone(itemId);
    } else if (type === 'type') {
      result = await deleteType(itemId);
    } else if (type === 'propertytype') {
      result = await deletePropertyType(itemId);
    } else if (type === 'stage') {
      result = await deleteStage(itemId);
    } else if (type === 'sourceCategory') {
      result = await deleteSourceCategory(itemId);
    } else if (type === 'source') {
      result = await deleteSource(itemId);
    } else if (type === 'transactionType') {
      result = await deleteTransactionType(itemId);
    } else if (type === 'notesCategory') {
      result = await deleteNotesCategory(itemId);
    } else if (type === 'liaisonStage') {
      result = await deleteLiaisonStage(itemId);
    } else if (type === 'documentation') {
      // Handle documentation item deletion
      const currentDoc = masters.documentation;
      if (currentDoc && currentDoc._id) {
        result = await deleteDocumentationItem(currentDoc._id, itemId);
      }
    }
    
    if (result?.success) {
      setDeleteDialog({ open: false, type: '', item: null });
    }
  }, [deleteLocation, deleteRegion, deleteZone, deleteType, deletePropertyType, deleteStage, deleteSourceCategory, deleteSource, deleteTransactionType, deleteNotesCategory, deleteLiaisonStage, deleteDocumentationItem, masters.documentation]);

  const openForm = useCallback((type, editing = null) => {
    setForm({ open: true, type, editing, data: editing || getDefaultData(type) });
  }, [getList, documentationUrls]);

  const getDefaultData = useCallback((type) => {
    const data = {};
    if (type === 'region') data.location = '';
    if (['region', 'zone'].includes(type)) data.location = '';
    if (type === 'zone') data.region = '';
    if (type === 'documentation') {
      data.policies = documentationUrls.policies;
      data.cmdaMasterPlan = documentationUrls.cmdaMasterPlan;
      data.wikipedia = documentationUrls.wikipedia;
      data.guidelineValue = documentationUrls.guidelineValue;
    }
    return data;
  }, [documentationUrls]);

  const closeForm = useCallback(() => {
    setForm({ open: false, type: '', data: {}, editing: null });
  }, []);

  const openDelete = useCallback((type, item) => {
    setDeleteDialog({ open: true, type, item });
  }, []);

  const handleToggleVisibility = useCallback(async (docId) => {
    try {
      const currentDoc = masters.documentation;
      if (!currentDoc || !currentDoc._id) return;

      const item = currentDoc.items?.find(i => i.id === docId);
      if (item) {
        await updateDocumentationItem(currentDoc._id, docId, { 
          visible: !item.visible 
        });
      }
    } catch (error) {
      console.error('Error toggling visibility:', error);
    }
  }, [masters.documentation, updateDocumentationItem]);

  const handleToggleAllVisibility = useCallback(async (makeVisible) => {
    try {
      const currentDoc = masters.documentation;
      if (!currentDoc || !currentDoc._id || !currentDoc.items) return;

      const updatedItems = currentDoc.items.map(item => ({
        ...item,
        visible: makeVisible
      }));
      
      await createOrUpdateDocumentation({ items: updatedItems });
    } catch (error) {
      console.error('Error toggling all visibility:', error);
    }
  }, [masters.documentation, createOrUpdateDocumentation]);

  const handleSubmit = useCallback(async () => {
    const { type, data, editing } = form;
    const formattedData = { ...data };
    
    if ('name' in formattedData) formattedData.name = formatName(formattedData.name);
    if ('region' in formattedData) formattedData.region = formatName(formattedData.region);
    if ('zone' in formattedData) formattedData.zone = formatName(formattedData.zone);

    let result;
    if (type === 'location') {
      if (editing) {
        result = await updateLocation(editing.id, formattedData);
      } else {
        result = await addLocation(formattedData);
      }
    } else if (type === 'region') {
      if (editing) {
        result = await updateRegion(editing.id, formattedData);
      } else {
        result = await addRegion(formattedData);
      }
    } else if (type === 'zone') {
      if (editing) {
        result = await updateZone(editing.id, formattedData);
      } else {
        result = await addZone(formattedData);
      }
    } else if (type === 'type') {
      if (editing) {
        result = await updateType(editing.id, formattedData);
      } else {
        result = await addType(formattedData);
      }
    } else if (type === 'propertytype') {
      if (editing) {
        result = await updatePropertyType(editing.id, formattedData);
      } else {
        result = await addPropertyType(formattedData);
      }
    } else if (type === 'stage') {
      if (editing) {
        result = await updateStage(editing.id, formattedData);
      } else {
        result = await addStage(formattedData);
      }
    } else if (type === 'sourceCategory') {
      if (editing) {
        result = await updateSourceCategory(editing.id, formattedData);
      } else {
        result = await addSourceCategory(formattedData);
      }
    } else if (type === 'source') {
      if (editing) {
        result = await updateSource(editing.id, formattedData);
      } else {
        result = await addSource(formattedData);
      }
    } else if (type === 'transactionType') {
      if (editing) {
        result = await updateTransactionType(editing.id, formattedData);
      } else {
        result = await addTransactionType(formattedData);
      }
    } else if (type === 'notesCategory') {
      if (editing) {
        result = await updateNotesCategory(editing.id, formattedData);
      } else {
        result = await addNotesCategory(formattedData);
      }
    } else if (type === 'liaisonStage') {
      if (editing) {
        result = await updateLiaisonStage(editing.id, formattedData);
      } else {
        result = await addLiaisonStage(formattedData);
      }
    } else if (type === 'documentation') {
      // Handle documentation item add/edit
      const formatUrl = (url) => {
        if (!url || url.trim() === '') return '';
        let formattedUrl = url.trim();
        if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
          formattedUrl = 'https://' + formattedUrl;
        }
        return formattedUrl;
      };

      const currentDoc = masters.documentation;
      const docId = currentDoc?._id || 'new';

      const itemData = {
        label: data.label,
        url: formatUrl(data.url),
        icon: data.icon || 'FileText',
        visible: true
      };

      if (editing) {
        // Update existing item
        result = await updateDocumentationItem(docId, editing.id, itemData);
      } else {
        // Add new item
        result = await addDocumentationItem(docId, itemData);
      }
    }
    if (result?.success) {
      closeForm();
    }
  }, [form, formatName, addLocation, updateLocation, addRegion, updateRegion, addZone, updateZone, addType, updateType, addPropertyType, updatePropertyType, addStage, updateStage, addSourceCategory, updateSourceCategory, addSource, updateSource, addTransactionType, updateTransactionType, addNotesCategory, updateNotesCategory, addLiaisonStage, updateLiaisonStage, createOrUpdateDocumentation, addDocumentationItem, updateDocumentationItem, masters.documentation]);

  const sidebarTabs = [
  { id: 'location', label: 'Location', columns: ['S.No', 'Location', 'Status', 'Action'] },
  { id: 'region', label: 'Zone', columns: ['S.No', 'Location', 'Zone', 'Action'] },
  { id: 'zone', label: 'Area', columns: ['S.No', 'Location', 'Zone', 'Area', 'Action'] },
  { id: 'propertytype', label: 'Property Type', columns: ['S.No', 'Property Type', 'Status', 'Action'] },
  { id: 'sourceCategory', label: 'Source Category', columns: ['S.No', 'Source Category', 'Status', 'Action'] },
  { id: 'source', label: 'Source', columns: ['S.No', 'Source', 'Status', 'Action'] },
  { id: 'transactionType', label: 'Transaction Type', columns: ['S.No', 'Transaction Type', 'Status', 'Action'] },
  { id: 'stage', label: 'Stage', columns: ['S.No', 'Stage', 'Status','Action'] },
  { id: 'type', label: 'Mediator Type', columns: ['S.No', 'Type', 'Status', 'Action'] },
  { id: 'notesCategory', label: 'Notes Category', columns: ['S.No', 'Notes Category', 'Status', 'Action'] },
  { id: 'liaisonStage', label: 'Liaison Stage', columns: ['S.No', 'Liaison Stage', 'Status', 'Action'] },
  { id: 'documentation', label: 'Documentation', columns: ['S.No', 'Document Name', 'URL', 'Visible', 'Action'] },
];

const getOptions = useCallback((type, selectedLocation = null) => {
  if (!masters) return [];
  if (type === 'location') return masters.locations.map(l => ({ value: l.name, label: l.name }));
  if (type === 'region') {
    if (selectedLocation) {
      // Filter regions by selected location
      return masters.regions
        .filter(r => r.location === selectedLocation)
        .map(r => ({ value: r.region, label: r.region }));
    }
    return masters.regions.map(r => ({ value: r.region, label: r.region }));
  }
  return [];
}, [masters]);

const renderFormFields = () => {
  const { type, data } = form;
  return (
    // ... rest of the code remains the same ...
      <>
        {type === 'region' && (
          <Select 
            value={data.location || ''}
            onValueChange={(value) => setForm(prev => ({ ...prev, data: { ...prev.data, location: value } }))}
            disabled={!!form.editing}
          >
            <SelectTrigger className="bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500">
              <SelectValue placeholder="Select location" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200 shadow-lg">
              {getOptions('location').map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {type === 'zone' && (
          <>
            <Select 
              value={data.location || ''}
              onValueChange={(value) => setForm(prev => ({ 
                ...prev, 
                data: { ...prev.data, location: value, region: '' } // Clear region when location changes
              }))}
              disabled={!!form.editing}
            >
              <SelectTrigger className="bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 shadow-lg">
                {getOptions('location').map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select 
              value={data.region || ''}
              onValueChange={(value) => setForm(prev => ({ ...prev, data: { ...prev.data, region: value } }))}
              disabled={!!form.editing}
            >
              <SelectTrigger className="bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                <SelectValue placeholder="Select Zone" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 shadow-lg">
                {getOptions('region', data.location).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}
        {(type === 'sourceCategory' || type === 'transactionType' || type === 'liaisonStage') && (
          <Input
            value={data.name || ''}
            onChange={(e) => setForm(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))}
            placeholder={`Enter ${type === 'sourceCategory' ? 'source category' : type === 'transactionType' ? 'transaction type' : 'liaison stage'} name`}
          />
        )}
        {(type === 'source') && (
          <Input
            value={data.name || ''}
            onChange={(e) => setForm(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))}
            placeholder={`Enter source name`}
          />
        )}
        {type === 'documentation' && (
          <>
            <Input
              value={data.label || ''}
              onChange={(e) => setForm(prev => ({ ...prev, data: { ...prev.data, label: e.target.value } }))}
              placeholder="Enter Document Name (e.g., Company Policies)"
              className="mb-3"
            />
            <Input
              value={data.url || ''}
              onChange={(e) => setForm(prev => ({ ...prev, data: { ...prev.data, url: e.target.value } }))}
              placeholder="Enter URL (e.g., https://example.com)"
              className="mb-3"
            />
            <Select 
              value={data.icon || 'FileText'}
              onValueChange={(value) => setForm(prev => ({ ...prev, data: { ...prev.data, icon: value } }))}
            >
              <SelectTrigger className="bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                <SelectValue placeholder="Select Icon" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 shadow-lg">
                <SelectItem value="FileText">File Text</SelectItem>
                <SelectItem value="ShieldCheck">Shield Check</SelectItem>
                <SelectItem value="Map">Map</SelectItem>
                <SelectItem value="Globe">Globe</SelectItem>
                <SelectItem value="Scale">Scale</SelectItem>
                <SelectItem value="BookOpen">Book Open</SelectItem>
                <SelectItem value="FileCode">File Code</SelectItem>
                <SelectItem value="Clipboard">Clipboard</SelectItem>
              </SelectContent>
            </Select>
          </>
        )}
        {type !== 'sourceCategory' && type !== 'transactionType' && type !== 'source' && type !== 'documentation' && type !== 'liaisonStage' && (
          <Input
            value={
              type === 'region' ? (data.region || '') :
              type === 'zone' ? (data.zone || '') :
              type === 'stage' ? (data.name || '') :
              type === 'propertytype' ? (data.name || '') :
              type === 'type' ? (data.name || '') :
              (data.name || '')
            }
            onChange={(e) => {
              const value = e.target.value;
              const key = type === 'region' ? 'region' : type === 'zone' ? 'zone' : 'name';
              setForm(prev => ({ ...prev, data: { ...prev.data, [key]: value } }));
            }}
            placeholder={`Enter ${type === 'region' ? 'zone' : type === 'zone' ? 'area' : type === 'stage' ? 'stage' : type === 'propertytype' ? 'property type' : type === 'type' ? 'mediator type' : 'name'}`}
          />
        )}
      </>
    );
  };

  const renderTable = (type) => {
    const items = getList(type);
    const tabConfig = sidebarTabs.find(t => t.id === type);
    
    // Show loading state
    if (loading && loading[type]) {
      return (
        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center text-gray-500">Loading {type}s...</div>
        </div>
      );
    }

    // Show error state
    if (error && error[type]) {
      return (
        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center text-red-500">Error: {error[type]}</div>
          <div className="text-center mt-4">
            <Button onClick={fetchAllData} variant="outline">Retry</Button>
          </div>
        </div>
      );
    }

    // Calculate pagination
    const totalPages = Math.ceil(items.length / itemsPerPage);
    const startIndex = (currentPage[type] - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedItems = items.slice(startIndex, endIndex);
    
    return (
      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              {tabConfig.columns.map((col, idx) => (
                <TableHead key={idx} className={col === 'Action' ? 'w-24' : col === 'S.No' ? 'w-16' : 'text-center'}>
                  {type === 'documentation' && col === 'Visible' ? (
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="checkbox"
                        checked={(() => {
                          const docItems = getList('documentation');
                          return docItems.length > 0 && docItems.every(item => item.visible);
                        })()}
                        onChange={(e) => handleToggleAllVisibility(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                        title="Show/Hide All in Sidebar"
                      />
                      <span>Visible</span>
                    </div>
                  ) : col}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedItems.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>{startIndex + index + 1}</TableCell>
                {type === 'location' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'region' && (
                  <>
                    <TableCell className="text-center">{item.location}</TableCell>
                    <TableCell className="text-center">{item.region}</TableCell>
                  </>
                )}
                {type === 'zone' && (
                  <>
                    <TableCell className="text-center">{item.location}</TableCell>
                    <TableCell className="text-center">{item.region}</TableCell>
                    <TableCell className="text-center">{item.zone}</TableCell>
                  </>
                )}
                {type === 'type' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'stage' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'propertytype' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'sourceCategory' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'source' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'transactionType' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'notesCategory' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'liaisonStage' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status || 'active'}
                      </span>
                    </TableCell>
                  </>
                )}
                {type === 'documentation' && (
                  <>
                    <TableCell className="text-center">{item.name}</TableCell>
                    <TableCell className="text-center">
                      {item.url ? (
                        <a 
                          href={item.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          {item.url.length > 30 ? `${item.url.substring(0, 30)}...` : item.url}
                        </a>
                      ) : (
                        <span className="text-gray-400">No URL</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <input
                        type="checkbox"
                        checked={item.visible}
                        readOnly
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Checkbox clicked for:', item.id, 'current visible:', item.visible);
                          handleToggleVisibility(item.id);
                        }}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                      />
                    </TableCell>
                  </>
                )}
                <TableCell>
                  <ActionButtons
                    onEdit={() => openForm(type, item)}
                    onDelete={() => openDelete(type, item)}
                    showDelete={true}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        {items.length > 0 && (
          <div className="px-6 py-4 border-t flex items-center justify-between bg-gray-50">
            <p className="text-sm text-gray-600">
              Showing {startIndex + 1} to {Math.min(endIndex, items.length)} of {items.length} results
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage[type] === 1}
                onClick={() => setCurrentPage(prev => ({ ...prev, [type]: prev[type] - 1 }))}
                className="text-gray-700"
              >
                Previous
              </Button>
              <span className="px-3 py-1 text-sm text-gray-600 flex items-center">
                Page {currentPage[type]} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage[type] === totalPages}
                onClick={() => setCurrentPage(prev => ({ ...prev, [type]: prev[type] + 1 }))}
                className="text-gray-700"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold  mb-3"  style={{ color: theme }} >Masters</h1>
      
      <div className="flex gap-8">
        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow p-1 h-fit">
          <div className="flex flex-col gap-2">
            {sidebarTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-md font-medium text-left transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? `text-white`
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                style={{
                  backgroundColor: activeTab === tab.id ? theme : 'transparent'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {sidebarTabs.map((tab) => activeTab === tab.id && (
            <div key={tab.id}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-l font-bold " style={{ color: theme }}>{tab.label} Management</h2>
                <Button 
                  className="flex items-center gap-2"
                  style={{ backgroundColor: theme }}
                  onClick={() => openForm(tab.id)}
                >
                  <Plus className="h-4 w-4" />
                  Add {tab.label}
                </Button>
              </div>
              {renderTable(tab.id)}
            </div>
          ))}
        </div>
      </div>

      {/* Generic Add/Edit Modal */}
      <Modal open={form.open} onClose={closeForm}>
        <div className="space-y-4" onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSubmit();
          }
        }}>
          <h2 className="text-xl font-bold text-indigo-700">
            {form.editing
              ? `Edit ${form.type === 'region' ? 'Zone' : form.type === 'zone' ? 'Area' : form.type === 'stage' ? 'Stage' : form.type === 'propertytype' ? 'Property Type' : form.type === 'type' ? 'Mediator Type' : form.type === 'sourceCategory' ? 'Source Category' : form.type === 'source' ? 'Source' : form.type === 'transactionType' ? 'Transaction Type' : form.type === 'documentation' ? 'Documentation Item' : form.type}`
              : `Add ${form.type === 'region' ? 'Zone' : form.type === 'zone' ? 'Area' : form.type === 'stage' ? 'Stage' : form.type === 'propertytype' ? 'Property Type' : form.type === 'type' ? 'Mediator Type' : form.type === 'sourceCategory' ? 'Source Category' : form.type === 'source' ? 'Source' : form.type === 'transactionType' ? 'Transaction Type' : form.type === 'documentation' ? 'Documentation Item' : form.type}`
            }</h2>
          {renderFormFields()}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={closeForm}>Cancel</Button>
            <Button onClick={handleSubmit}>
              {form.editing ? 'Update' : 'Add'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Generic Delete Modal */}
      <Modal open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, type: '', item: null })}>
        <div className="space-y-4" onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            deleteItem(deleteDialog.type, deleteDialog.item?.id);
          }
        }}>
          <h2 className="text-xl font-bold text-red-600">Delete {activeTab === 'region' ? 'Zone' : activeTab === 'zone' ? 'Area' : activeTab === 'stage' ? 'Stage' : activeTab === 'propertytype' ? 'Property Type' : activeTab === 'type' ? 'Mediator Type' : activeTab === 'sourceCategory' ? 'Source Category' : activeTab === 'source' ? 'Source' : activeTab === 'transactionType' ? 'Transaction Type' : activeTab}</h2>
          <p className="text-gray-700">
            Are you sure you want to delete <strong>"{deleteDialog.item?.name || deleteDialog.item?.region || deleteDialog.item?.zone || ''}"</strong>?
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
};

// Reusable Components
const ActionButtons = ({ onEdit, onDelete,showDelete }) => (
  <div className="flex gap-1">
    <Button variant="ghost" size="sm" className="p-2" onClick={onEdit}>
      <Edit className="h-4 w-4" />
    </Button>
    {showDelete && (
    <Button
      variant="ghost"
      size="sm"
      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50"
      onClick={onDelete}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
    )}
  </div>
);

export default Masters;