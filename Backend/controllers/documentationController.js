const Documentation = require('../models/Documentation');

// Get documentation URLs
const getDocumentation = async (req, res) => {
  try {
    const { role, admin_id } = req.query;
    
    let query = {};
    
    // If user is not admin, filter by admin_id
    if (role !== 'admin' && role !== 'super_admin' && admin_id) {
      query.created_by = admin_id;
    }
    
    const documentation = await Documentation.findOne(query).sort({ created_at: -1 });
    
    res.status(200).json({
      success: true,
      data: documentation
    });
  } catch (error) {
    console.error('Error fetching documentation:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching documentation URLs',
      error: error.message
    });
  }
};

// Create or update documentation URLs
const createOrUpdateDocumentation = async (req, res) => {
  try {
    const { items, policies, cmdaMasterPlan, wikipedia, guidelineValue, visibility } = req.body;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User authentication required'
      });
    }

    const userId = req.user.user_id || req.user.id;
    const userRole = req.user.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User ID missing from authentication token'
      });
    }

    let query = {};

    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }

    const existingDoc = await Documentation.findOne(query);

    let documentation;
    let updateData = {
      updated_by: userId,
      updated_at: new Date()
    };

    // Handle new items array if provided
    if (items && Array.isArray(items)) {
      updateData.items = items;
    }
    
    // Handle legacy fields for backward compatibility
    if (policies !== undefined) updateData.policies = policies || '';
    if (cmdaMasterPlan !== undefined) updateData.cmdaMasterPlan = cmdaMasterPlan || '';
    if (wikipedia !== undefined) updateData.wikipedia = wikipedia || '';
    if (guidelineValue !== undefined) updateData.guidelineValue = guidelineValue || '';
    if (visibility !== undefined) updateData.visibility = visibility || {};

    if (existingDoc) {
      documentation = await Documentation.findByIdAndUpdate(
        existingDoc._id,
        updateData,
        { new: true, runValidators: true }
      );
    } else {
      // Create new with default items if not provided
      const defaultItems = items || [
        { id: 'policies', label: 'Policies', url: policies || '', visible: true, icon: 'ShieldCheck', order: 0 },
        { id: 'cmdaMasterPlan', label: 'CMDA Master Plan', url: cmdaMasterPlan || '', visible: true, icon: 'Map', order: 1 },
        { id: 'wikipedia', label: 'Wikipedia', url: wikipedia || '', visible: true, icon: 'Globe', order: 2 },
        { id: 'guidelineValue', label: 'Guideline Value', url: guidelineValue || '', visible: true, icon: 'Scale', order: 3 }
      ];
      
      documentation = new Documentation({
        items: defaultItems,
        policies: policies || '',
        cmdaMasterPlan: cmdaMasterPlan || '',
        wikipedia: wikipedia || '',
        guidelineValue: guidelineValue || '',
        visibility: visibility || {},
        created_by: userId
      });

      await documentation.save();
    }

    res.status(200).json({
      success: true,
      message: existingDoc
        ? 'Documentation updated successfully'
        : 'Documentation created successfully',
      data: documentation
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving documentation',
      error: error.message
    });
  }
};

// Delete documentation URLs
const deleteDocumentation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    let query = { _id: id };
    
    // If user is not admin, only allow deletion of their own documentation
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }
    
    const documentation = await Documentation.findOneAndDelete(query);
    
    if (!documentation) {
      return res.status(404).json({
        success: false,
        message: 'Documentation not found or you do not have permission to delete it'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Documentation URLs deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting documentation:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting documentation URLs',
      error: error.message
    });
  }
};

// Toggle documentation visibility for specific item
const toggleDocumentationVisibility = async (req, res) => {
  try {
    const { id, itemId } = req.params;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    let query = { _id: id };
    
    // If user is not admin, only allow toggling their own documentation
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }
    
    const documentation = await Documentation.findOne(query);
    
    if (!documentation) {
      return res.status(404).json({
        success: false,
        message: 'Documentation not found or you do not have permission to toggle it'
      });
    }
    
    // Toggle specific item visibility in items array
    if (itemId && documentation.items) {
      const item = documentation.items.find(i => i.id === itemId);
      if (item) {
        item.visible = !item.visible;
      }
    } else {
      // Legacy: toggle overall visibility
      documentation.visibility = !documentation.visibility;
    }
    
    documentation.updated_by = userId;
    await documentation.save();
    
    res.status(200).json({
      success: true,
      message: 'Documentation visibility toggled successfully',
      data: documentation
    });
  } catch (error) {
    console.error('Error toggling documentation visibility:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling documentation visibility',
      error: error.message
    });
  }
};

// Add new documentation item
const addDocumentationItem = async (req, res) => {
  try {
    console.log('addDocumentationItem called:', { params: req.params, body: req.body });
    const { id } = req.params;
    const { label, url, icon, visible } = req.body;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    console.log('Extracted values:', { id, label, url, icon, userId, userRole });
    
    if (!label) {
      return res.status(400).json({
        success: false,
        message: 'Label is required'
      });
    }
    
    let query = {};
    
    // If id is provided and not 'new', use it
    if (id && id !== 'new') {
      query._id = id;
    }
    
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }
    
    console.log('Query:', query);
    
    let documentation = await Documentation.findOne(query);
    console.log('Found documentation:', documentation ? 'Yes' : 'No');
    
    // If no documentation exists, create one
    if (!documentation) {
      console.log('Creating new documentation document');
      documentation = new Documentation({
        items: [],
        policies: '',
        cmdaMasterPlan: '',
        wikipedia: '',
        guidelineValue: '',
        visibility: {},
        created_by: userId
      });
    }
    
    // Generate unique id from label
    const itemId = label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    
    // Check if id already exists
    if (documentation.items && documentation.items.find(i => i.id === itemId)) {
      return res.status(400).json({
        success: false,
        message: 'An item with this name already exists'
      });
    }
    
    const newItem = {
      id: itemId,
      label: label,
      url: url || '',
      visible: visible !== false,
      icon: icon || 'FileText',
      order: documentation.items ? documentation.items.length : 0
    };
    
    if (!documentation.items) {
      documentation.items = [];
    }
    
    documentation.items.push(newItem);
    documentation.updated_by = userId;
    await documentation.save();
    
    res.status(200).json({
      success: true,
      message: 'Documentation item added successfully',
      data: documentation
    });
  } catch (error) {
    console.error('Error adding documentation item:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding documentation item',
      error: error.message
    });
  }
};

// Update documentation item
const updateDocumentationItem = async (req, res) => {
  try {
    const { id, itemId } = req.params;
    const { label, url, icon, visible } = req.body;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    let query = { _id: id };
    
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }
    
    const documentation = await Documentation.findOne(query);
    
    if (!documentation) {
      return res.status(404).json({
        success: false,
        message: 'Documentation not found'
      });
    }
    
    if (!documentation.items) {
      return res.status(404).json({
        success: false,
        message: 'No items found'
      });
    }
    
    const item = documentation.items.find(i => i.id === itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    if (label !== undefined) item.label = label;
    if (url !== undefined) item.url = url;
    if (icon !== undefined) item.icon = icon;
    if (visible !== undefined) item.visible = visible;
    
    documentation.updated_by = userId;
    await documentation.save();
    
    res.status(200).json({
      success: true,
      message: 'Documentation item updated successfully',
      data: documentation
    });
  } catch (error) {
    console.error('Error updating documentation item:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating documentation item',
      error: error.message
    });
  }
};

// Delete documentation item
const deleteDocumentationItem = async (req, res) => {
  try {
    const { id, itemId } = req.params;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    let query = { _id: id };
    
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }
    
    const documentation = await Documentation.findOne(query);
    
    if (!documentation) {
      return res.status(404).json({
        success: false,
        message: 'Documentation not found'
      });
    }
    
    if (!documentation.items) {
      return res.status(404).json({
        success: false,
        message: 'No items found'
      });
    }
    
    const itemIndex = documentation.items.findIndex(i => i.id === itemId);
    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    documentation.items.splice(itemIndex, 1);
    documentation.updated_by = userId;
    await documentation.save();
    
    res.status(200).json({
      success: true,
      message: 'Documentation item deleted successfully',
      data: documentation
    });
  } catch (error) {
    console.error('Error deleting documentation item:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting documentation item',
      error: error.message
    });
  }
};

module.exports = {
  getDocumentation,
  createOrUpdateDocumentation,
  deleteDocumentation,
  toggleDocumentationVisibility,
  addDocumentationItem,
  updateDocumentationItem,
  deleteDocumentationItem
};
