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
    console.log('Documentation update request:', {
      body: req.body,
      user: req.user
    });
    
    const { policies, cmdaMasterPlan, wikipedia, guidelineValue } = req.body;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    console.log('Extracted data:', { userId, userRole, policies, cmdaMasterPlan, wikipedia, guidelineValue });
    
    let query = {};
    
    // If user is not admin, filter by admin_id
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      query.created_by = userId;
    }
    
    // Check if documentation already exists
    const existingDoc = await Documentation.findOne(query);
    
    let documentation;
    
    if (existingDoc) {
      // Update existing documentation
      documentation = await Documentation.findByIdAndUpdate(
        existingDoc._id,
        {
          policies: policies || '',
          cmdaMasterPlan: cmdaMasterPlan || '',
          wikipedia: wikipedia || '',
          guidelineValue: guidelineValue || '',
          updated_by: userId,
          updated_at: new Date()
        },
        { new: true, runValidators: true }
      );
    } else {
      // Create new documentation
      documentation = new Documentation({
        policies: policies || '',
        cmdaMasterPlan: cmdaMasterPlan || '',
        wikipedia: wikipedia || '',
        guidelineValue: guidelineValue || '',
        created_by: userId
      });
      
      await documentation.save();
    }
    
    res.status(200).json({
      success: true,
      message: existingDoc ? 'Documentation URLs updated successfully' : 'Documentation URLs created successfully',
      data: documentation
    });
  } catch (error) {
    console.error('Error creating/updating documentation:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving documentation URLs',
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

module.exports = {
  getDocumentation,
  createOrUpdateDocumentation,
  deleteDocumentation
};
