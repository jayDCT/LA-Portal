const Mediator = require("../models/Mediator");
const { uploadFileToS3, deleteFileFromS3, getAdminFolderPath } = require("../config/s3");
const { ObjectId } = require('mongoose').Types;

exports.createMediator = async (req, res) => {
  try {
    // Parse JSON data from form-data field 'data' or fallback to req.body for backward compatibility
    const jsonData = req.body.data ? JSON.parse(req.body.data) : req.body;
    
    const {
      name,
      email,
      phone_primary,
      phone_secondary,
      user_type,
      category,
      pan_number,
      aadhar_number,
      location,
      linked_executive,
      mediator_type,
      address
    } = jsonData;

    const existingMediator = await Mediator.findOne({ email });
    if (existingMediator) {
      return res.status(409).json({
        message: "already user exit try to another email"
      });
    }

    // Check if email exists in User model
    const UserModel = require("../models/User");
    const existingUserByEmail = await UserModel.findOne({ email });
    if (existingUserByEmail) {
      return res.status(409).json({
        message: "already user exit try to another email"
      });
    }

    // Check if phone_primary exists in Mediator model
    const existingMediatorByPhone = await Mediator.findOne({ phone_primary });
    if (existingMediatorByPhone) {
      return res.status(409).json({
        message: "already user exit try to another mobile"
      });
    }

    // Check if phone_primary exists in User model
    const existingUserByPhone = await UserModel.findOne({ phone: phone_primary });
    if (existingUserByPhone) {
      return res.status(409).json({
        message: "already user exit try to another mobile"
      });
    }

    // determine admin from creator's user record
    let adminId = null;
    let adminCompany = null;
    
    // Check if the current user is an admin or super_admin
    if (req.user.role === 'admin' || req.user.role === 'super_admin') {
      // For admin users, use their own ID as adminId
      adminId = req.user.user_id;
      // Get admin's company name for folder structure
      try {
        const UserModel = require("../models/User");
        const adminUser = await UserModel.findById(adminId).select('company').lean();
        adminCompany = adminUser?.company || null;
      } catch (e) {
        console.error('Could not get admin company info:', e);
      }
    } else {
      // For regular users, find their admin creator
      try {
        const UserModel = require("../models/User");
        const creator = await UserModel.findById(req.user.user_id).select('created_by').lean();
        if (creator && creator.created_by) {
          adminId = creator.created_by;
          // Get admin's company name for folder structure
          const adminUser = await UserModel.findById(adminId).select('company').lean();
          adminCompany = adminUser?.company || null;
        }
      } catch (e) {
        console.error('Could not lookup user for admin_id in mediator creation:', e);
      }
    }

    // Upload files to S3 with admin-specific folder structure (only for mediators)
    let panUploadUrl, aadharUploadUrl;
    if(panUploadUrl || aadharUploadUrl){
    if (user_type === 'mediator') {
      if (req.files?.pan_upload && req.files?.aadhar_upload) {
        // Get admin-specific folder paths
        const panFolderPath = await getAdminFolderPath(adminId, adminCompany, 'mediators/pan');
        const aadharFolderPath = await getAdminFolderPath(adminId, adminCompany, 'mediators/aadhar');
        
        panUploadUrl = await uploadFileToS3(req.files.pan_upload[0], panFolderPath);
        aadharUploadUrl = await uploadFileToS3(req.files.aadhar_upload[0], aadharFolderPath);
      } else {
        return res.status(400).json({
          message: "PAN and Aadhar images are required for mediators"
        });
      }
    }
  }
    const mediatorData = {
      name,
      email,
      phone_primary,
      phone_secondary,
      user_type,
      location,
      created_by: req.user.user_id,
      admin_id: adminId || req.user.user_id
    };

    // Add mediator-specific fields only if user_type is mediator
    if (user_type === 'mediator') {
      mediatorData.category = category;
      mediatorData.pan_number = pan_number;
      mediatorData.aadhar_number = aadhar_number;
      mediatorData.pan_upload = panUploadUrl;
      mediatorData.aadhar_upload = aadharUploadUrl;
      mediatorData.linked_executive = linked_executive;
      mediatorData.mediator_type = mediator_type;
      mediatorData.address = address;
    }

    const mediator = await Mediator.create(mediatorData);

    return res.status(201).json({
      message: "Mediator created successfully",
      data: mediator
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

const fs = require("fs");
const path = require("path");


exports.updateMediator = async (req, res) => {
  try {
    const { mediatorId } = req.params;

    // Parse JSON data from form-data field 'data' or fallback to req.body for backward compatibility
    const jsonData = req.body.data ? JSON.parse(req.body.data) : req.body;

    const mediator = await Mediator.findById(mediatorId);
    if (!mediator) {
      return res.status(404).json({
        message: "Mediator not found"
      });
    }

    // Handle PAN upload update
    if (req.files?.pan_upload) {
      // Delete old PAN file from S3 if exists
      if (mediator.pan_upload) {
        try {
          await deleteFileFromS3(mediator.pan_upload);
        } catch (error) {
          console.error('Error deleting old PAN file:', error);
        }
      }
      
      // Get admin info for folder structure
      let adminId = mediator.admin_id;
      let adminCompany = null;
      try {
        const UserModel = require("../models/User");
        const adminUser = await UserModel.findById(adminId).select('company').lean();
        adminCompany = adminUser?.company || null;
      } catch (e) {
        console.error('Could not get admin company info for PAN update:', e);
      }
      
      // Upload new PAN file to S3 with admin-specific folder
      const panFolderPath = await getAdminFolderPath(adminId, adminCompany, 'mediators/pan');
      const panUploadUrl = await uploadFileToS3(req.files.pan_upload[0], panFolderPath);
      mediator.pan_upload = panUploadUrl;
    }

    // Handle Aadhar upload update
    if (req.files?.aadhar_upload) {
      // Delete old Aadhar file from S3 if exists
      if (mediator.aadhar_upload) {
        try {
          await deleteFileFromS3(mediator.aadhar_upload);
        } catch (error) {
          console.error('Error deleting old Aadhar file:', error);
        }
      }
      
      // Get admin info for folder structure
      let adminId = mediator.admin_id;
      let adminCompany = null;
      try {
        const UserModel = require("../models/User");
        const adminUser = await UserModel.findById(adminId).select('company').lean();
        adminCompany = adminUser?.company || null;
      } catch (e) {
        console.error('Could not get admin company info for Aadhar update:', e);
      }
      
      // Upload new Aadhar file to S3 with admin-specific folder
      const aadharFolderPath = await getAdminFolderPath(adminId, adminCompany, 'mediators/aadhar');
      const aadharUploadUrl = await uploadFileToS3(req.files.aadhar_upload[0], aadharFolderPath);
      mediator.aadhar_upload = aadharUploadUrl;
    }

    // Update other fields
    const editableFields = [
      "name",
      "email",
      "phone_primary",
      "phone_secondary",
      "user_type",
      "category",
      "pan_number",
      "aadhar_number",
      "location",
      "linked_executive",
      "mediator_type",
      "status"
    ];

    editableFields.forEach(field => {
      if (jsonData[field] !== undefined) {
        mediator[field] = jsonData[field];
      }
    });

    // Address update
    if (jsonData.address) {
      try {
        // If address is a string, parse it to validate, then stringify back for storage
        // If address is already an object, stringify it for storage
        let addressObj = typeof jsonData.address === 'string' ? JSON.parse(jsonData.address) : jsonData.address;
        mediator.address = JSON.stringify(addressObj);
      } catch (error) {
        console.error('Error parsing address:', error);
        // If parsing fails, store as empty object string
        mediator.address = JSON.stringify({});
      }
    }

    // Update updated_by and updated_at fields
    mediator.updated_by = req.user.user_id;
    mediator.updated_at = new Date();

    await mediator.save();

    return res.status(200).json({
      message: "Mediator updated successfully",
      data: mediator
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

exports.softDeleteMediator = async (req, res) => {
  try {
    const { mediatorId } = req.params;

    const mediator = await Mediator.findById(mediatorId);
    if (!mediator) {
      return res.status(404).json({
        message: "Mediator not found"
      });
    }

    // Delete files from S3 if they exist
    if (mediator.pan_upload) {
      try {
        await deleteFileFromS3(mediator.pan_upload);
      } catch (error) {
        console.error('Error deleting PAN file:', error);
      }
    }
    if (mediator.aadhar_upload) {
      try {
        await deleteFileFromS3(mediator.aadhar_upload);
      } catch (error) {
        console.error('Error deleting Aadhar file:', error);
      }
    }

    // Permanently delete the record
    await Mediator.findByIdAndDelete(mediatorId);

    return res.status(200).json({
      message: "Mediator soft deleted successfully",
      data: mediator
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

exports.getAllMediators = async (req, res) => {
  try {
    // Check for location and admin_id in both query params and request body
    const location = req.query.location || (req.body && req.body.location);
    const admin_id = req.query.admin_id || (req.body && req.body.admin_id);
    let query = { status: "active" };
    
    // Filter by admin_id if provided in query parameters
    if (admin_id) {
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }
    
    // Add location filter if provided
    if (location) {
      query.location = location;
    }

    const mediators = await Mediator.find(query)
      .sort({ created_at: -1 });

    return res.status(200).json({
      count: mediators.length,
      data: mediators
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

exports.getMediatorByPhone = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    
    if (!phoneNumber) {
      return res.status(400).json({
        message: "Phone number is required"
      });
    }

    // Check for admin_id in both query parameters and request body
    const admin_id = req.query.admin_id || (req.body && req.body.admin_id);
    
    // Prepare phone number variations to search
    let phoneVariations = [phoneNumber];
    
    // If phoneNumber doesn't start with +91, add +91 prefix variation
    if (!phoneNumber.startsWith('+91')) {
      phoneVariations.push(`+91${phoneNumber}`);
    }
    
    // If phoneNumber starts with +91, add variation without +91
    if (phoneNumber.startsWith('+91')) {
      const withoutPrefix = phoneNumber.substring(3);
      phoneVariations.push(withoutPrefix);
    }

    // Filter by admin_id if provided in query parameters
    let adminFilter = {};
    if (admin_id) {
      try {
        adminFilter.admin_id = ObjectId(admin_id);
      } catch {
        adminFilter.admin_id = admin_id;
      }
    }

    // Try to find mediator with any phone variation
    let mediator = null;
    for (const phone of phoneVariations) {
      const query = { 
        phone_primary: phone,
        isDeleted: { $ne: true }, // Exclude deleted mediators
        ...adminFilter
      };
      
      mediator = await Mediator.findOne(query).select('name email phone_primary phone_primary location _id');
      if (mediator) {
        break; // Found mediator, stop searching
      }
    }

    if (!mediator) {
      return res.status(404).json({
        message: "Mediator not found with this phone number"
      });
    }

    res.status(200).json({
      success: true,
      data: mediator
    });
  } catch (error) {
    console.error('Error fetching mediator by phone:', error);
    res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};
