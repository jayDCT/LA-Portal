const bcrypt = require("bcrypt");
const User = require("../models/User");
const Theme = require("../models/Theme");
const { ObjectId } = require('mongoose').Types;
const { sendUserCredentials } = require("../utils/mail");
const { generateTempPassword } = require("../utils/password");
const { uploadFileToS3 } = require("../config/s3");

// Helper function to extract domain from email
const getEmailDomain = (email) => {
  const atIndex = email.lastIndexOf('@');
  if (atIndex === -1 || atIndex === email.length - 1) {
    return null;
  }
  return email.substring(atIndex + 1).toLowerCase();
};

// Helper function to check if domain already exists for admin users
const checkAdminDomainExists = async (domain, excludeUserId = null) => {
  const query = { 
    role: 'admin',
    'email': { $regex: `@${domain}$`, $options: 'i' }
  };
  
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }
  
  const existingAdmin = await User.findOne(query);
  return existingAdmin !== null;
};

exports.createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      role,
      phone_number,
      location,
      company,
      theme,
      status,
      created_by
    } = req.body;

    // Handle logo image upload
    let logoImgUrl = "";
    if (req.file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          message: "Logo image must be in JPEG, JPG, or PNG format"
        });
      }

      try {
        // Upload to S3 with admin-specific folder
        const folder = company ? `admin-logos/${company.toLowerCase().replace(/\s+/g, '-')}` : 'admin-logos';
        logoImgUrl = await uploadFileToS3(req.file, folder);
      } catch (uploadError) {
        console.error('Logo upload error:', uploadError);
        return res.status(500).json({
          message: "Failed to upload logo image"
        });
      }
    }

    // Basic validation
    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email and role are required"
      });
    }

    // Validate email format
    const newUserDomain = getEmailDomain(email);
    if (!newUserDomain) {
      return res.status(400).json({
        message: "Invalid email format"
      });
    }

    // Check email uniqueness
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "User with this email already exists"
      });
    }

    // Domain validation logic
    if (role === 'admin') {
      // For admin creation: check if domain already exists for other admins
      const domainExists = await checkAdminDomainExists(newUserDomain);
      if (domainExists) {
        return res.status(409).json({
          message: `Email domain '@${newUserDomain}' is already registered by another admin. Each admin must have a unique email domain.`
        });
      }
    } else {
      // For non-admin users: check if creator is admin and domain matches
      if (created_by) {
        try {
          const creatorUser = await User.findById(created_by);
          if (creatorUser && (creatorUser.role === 'admin' || creatorUser.role === 'super_admin')) {
            const creatorDomain = getEmailDomain(creatorUser.email);
            if (creatorDomain && creatorDomain !== newUserDomain) {
              return res.status(403).json({
                message: `Email domain mismatch. Users must have the same email domain as their creator admin (@${creatorDomain}).`
              });
            }
          }
        } catch (error) {
          console.error('Error validating creator domain:', error);
        }
      }
    }

    // For admin role, check company uniqueness and convert to uppercase
    let upperCaseCompany = company;
    if (role === 'admin' && company) {
      upperCaseCompany = company.toUpperCase().trim();
      
      // Check if company already exists for admin users
      const existingAdminCompany = await User.findOne({ 
        role: 'admin', 
        company: upperCaseCompany 
      });
      if (existingAdminCompany) {
        return res.status(409).json({
          message: "Company name already exists for another admin user"
        });
      }
    }

    // Generate temporary password
    const tempPassword = generateTempPassword();

    // 1️⃣ SEND EMAIL FIRST
    await sendUserCredentials(email, name, tempPassword);

    // 2️⃣ HASH PASSWORD ONLY AFTER EMAIL SUCCESS
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // 3️⃣ CREATE USER
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      phone_number,
      location,
      company: upperCaseCompany,
      logoImg: logoImgUrl,
      status: status || "active",
      created_by
    });

    // 4️⃣ CREATE THEME RECORD
    const themeRecord = await Theme.create({
      user_id: user._id,
      company: upperCaseCompany,
      theme: theme || "#000000",
      created_by,
      updated_by: created_by
    });

    return res.status(201).json({
      message: "User created successfully and credentials emailed",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone_number: user.phone_number,
        location: user.location,
        company: user.company,
        logoImg: user.logoImg,
        status: user.status,
        theme: {
          theme: themeRecord.theme,
          company: themeRecord.company
        }
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "User creation failed. Email was not sent.",
      error: error.message
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { name, phone_number, location, status, company, theme, email , calculation} = req.body;

    // Handle logo image upload
    let logoImgUrl = null;
    if (req.file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          message: "Logo image must be in JPEG, JPG, or PNG format"
        });
      }

      try {
        // Upload to S3 with admin-specific folder
        const folder = company ? `admin-logos/${company.toLowerCase().replace(/\s+/g, '-')}` : 'admin-logos';
        logoImgUrl = await uploadFileToS3(req.file, folder);
      } catch (uploadError) {
        console.error('Logo upload error:', uploadError);
        return res.status(500).json({
          message: "Failed to upload logo image"
        });
      }
    }

    // logged-in user (from JWT middleware)
    const updatedBy = req.user._id;

    // 1️⃣ Check user exists
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 2️⃣ Email domain validation if email is being updated
    if (email && email !== user.email) {
      // Validate email format
      const newEmailDomain = getEmailDomain(email);
      if (!newEmailDomain) {
        return res.status(400).json({
          message: "Invalid email format"
        });
      }

      // Check email uniqueness
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          message: "User with this email already exists"
        });
      }

      // For admin role: check if new domain already exists for other admins
      if (user.role === 'admin') {
        const domainExists = await checkAdminDomainExists(newEmailDomain, user_id);
        if (domainExists) {
          return res.status(409).json({
            message: `Email domain '@${newEmailDomain}' is already registered by another admin. Each admin must have a unique email domain.`
          });
        }
      } else {
        // For non-admin users: check if creator is admin and domain matches
        if (user.created_by) {
          try {
            const creatorUser = await User.findById(user.created_by);
            if (creatorUser && (creatorUser.role === 'admin' || creatorUser.role === 'super_admin')) {
              const creatorDomain = getEmailDomain(creatorUser.email);
              if (creatorDomain && creatorDomain !== newEmailDomain) {
                return res.status(403).json({
                  message: `Email domain mismatch. Users must have the same email domain as their creator admin (@${creatorDomain}).`
                });
              }
            }
          } catch (error) {
            console.error('Error validating creator domain:', error);
          }
        }
      }

      // Update email if all validations pass
      user.email = email;
    }

    // 3️⃣ Update ONLY allowed fields on User
    if (name !== undefined) user.name = name;
    if (phone_number !== undefined) user.phone_number = phone_number;
    if (location !== undefined) user.location = location;
    if (company !== undefined) user.company = company;
    if (status !== undefined) user.status = status;
    if (calculation !== undefined) user.calculation = calculation;
    if (logoImgUrl !== null) user.logoImg = logoImgUrl;

    // 3️⃣ Update audit fields
    user.updated_by = updatedBy;
    user.updated_at = new Date();

    await user.save();

    // 4️⃣ Update or create Theme record
    let themeRecord = await Theme.findOne({ user_id });
    
    if (themeRecord) {
      // Update existing theme
      if (company !== undefined) themeRecord.company = company;
      if (theme !== undefined) themeRecord.theme = theme;
      themeRecord.updated_by = updatedBy;
      themeRecord.updated_at = new Date();
      await themeRecord.save();
    } else {
      // Create new theme if it doesn't exist
      themeRecord = await Theme.create({
        user_id,
        company: company || user.company || "",
        theme: theme || "#000000",
        created_by: updatedBy,
        updated_by: updatedBy
      });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: {
        user_id: user._id,
        name: user.name,
        phone_number: user.phone_number,
        location: user.location,
        company: user.company,
        logoImg: user.logoImg,
        status: user.status,
        calculation: user.calculation,
        updated_by: user.updated_by,
        updated_at: user.updated_at,
        theme: {
          theme: themeRecord.theme,
          company: themeRecord.company
        }
      }
    });
  } catch (error) {
    console.error("Update User Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { admin_id } = req.query;
    const query = {};
    if (admin_id) {
      // filter users created by a specific admin
      try {
        query.created_by = ObjectId(admin_id);
      } catch {
        query.created_by = admin_id;
      }
    }
    const users = await User.find(query)
      .select("-password") // exclude password
      .sort({ created_at: -1 });

    // Fetch all themes for these users
    const userIds = users.map(u => u._id);
    const themes = await Theme.find({ user_id: { $in: userIds } });
    const themeMap = {};
    themes.forEach(t => {
      themeMap[t.user_id.toString()] = t;
    });

    res.status(200).json({
      message: "Users fetched successfully",
      count: users.length,
      users: users.map(user => {
        const userTheme = themeMap[user._id.toString()];
        return {
          user_id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone_number: user.phone_number,
          location: user.location,
          company: user.company,
          logoImg: user.logoImg,
          status: user.status,
          calculation: user.calculation,
          created_by: user.created_by,
          created_at: user.created_at,
          updated_at: user.updated_at,
          theme: userTheme ? {
            theme: userTheme.theme,
            company: userTheme.company
          } : null
        };
      })
    });
  } catch (error) {
    console.error("Get Users Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { user_id } = req.params;

    // 1️⃣ Find and delete user
    const user = await User.findByIdAndDelete(user_id);
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 2️⃣ Delete associated theme record
    await Theme.deleteOne({ user_id });

    res.status(200).json({
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({
      message: "Could not delete user. Please try again.",
      error: error.message
    });
  }
};

const mongoose = require("mongoose");

exports.getUserById = async (req, res) => {
  try {
    const { id: user_id } = req.params;

    // Validate Mongo ID
    if (!mongoose.Types.ObjectId.isValid(user_id)) {
      return res.status(400).json({
        message: "Invalid user id"
      });
    }

    const user = await User.findOne({
      _id: user_id,
      status: "active"
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Fetch theme record
    const themeRecord = await Theme.findOne({ user_id });

    return res.status(200).json({
      message: "User fetched successfully",
      data: {
        user_id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone_number: user.phone_number,
        location: user.location,
        company: user.company,
        logoImg: user.logoImg,
        status: user.status,
        calculation: user.calculation,
        created_by: user.created_by,
        created_at: user.created_at,
        updated_at: user.updated_at,
        theme: themeRecord ? {
          theme: themeRecord.theme,
          company: themeRecord.company
        } : null
      }
    });

  } catch (error) {
    console.error("Get User By ID Error:", error);
    return res.status(500).json({
      message: "Failed to fetch user",
      error: error.message
    });
  }
};
