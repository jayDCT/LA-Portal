const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const Lead = require("../models/Lead").default;
const LeadHistory = require("../models/LeadHistory");
const Call = require("../models/Call");
const User = require("../models/User");
const { calculateLeadYield } = require("../utils/leadYieldCalculator");
const { calculateFinalReport } = require("../utils/finalReportCalculator");
const {
  uploadFileToS3,
  deleteFileFromS3,
  getAdminFolderPath,
} = require("../config/s3");

// Helper function to calculate yields
// const calculateYields = (leadData, userId) => {
//   const yields = [];

//   // OSR calculation - handle nested object
//   if (leadData.osr && leadData.osr.siteArea && leadData.osr.percentage) {
//     const calculatedRoadArea = (leadData.osr.siteArea * leadData.osr.percentage) / 100;
//     const calculatedYield = leadData.osr.siteArea - calculatedRoadArea;

//     yields.push({
//       type: 'OSR',
//       siteArea: leadData.osr.siteArea,
//       manualRoadArea: leadData.osr.manualRoadArea || 0,
//       percentage: leadData.osr.percentage,
//       calculatedRoadArea,
//       calculatedYield,
//       calculatedBy: userId,
//       timestamp: new Date()
//     });
//   }

//   // TNEB calculation - handle nested object
//   if (leadData.tneb && leadData.tneb.siteArea && leadData.tneb.percentage) {
//     const calculatedRoadArea = (leadData.tneb.siteArea * leadData.tneb.percentage) / 100;
//     const calculatedYield = leadData.tneb.siteArea - calculatedRoadArea;

//     yields.push({
//       type: 'TNEB',
//       siteArea: leadData.tneb.siteArea,
//       manualRoadArea: leadData.tneb.manualRoadArea || 0,
//       percentage: leadData.tneb.percentage,
//       calculatedRoadArea,
//       calculatedYield,
//       calculatedBy: userId,
//       timestamp: new Date()
//     });
//   }

//   // Local Body calculation - handle nested object
//   if (leadData.localBody && leadData.localBody.siteArea && leadData.localBody.percentage) {
//     const calculatedRoadArea = (leadData.localBody.siteArea * leadData.localBody.percentage) / 100;
//     const calculatedYield = leadData.localBody.siteArea - calculatedRoadArea;

//     yields.push({
//       type: 'Local Body',
//       siteArea: leadData.localBody.siteArea,
//       manualRoadArea: leadData.localBody.manualRoadArea || 0,
//       percentage: leadData.localBody.percentage,
//       calculatedRoadArea,
//       calculatedYield,
//       calculatedBy: userId,
//       timestamp: new Date()
//     });
//   }

//   return yields;
// };

exports.createLead = async (req, res) => {
  try {
    // ðŸ”¹ Parse JSON sent as text (from body or from form-data "data" field)

    let leadData =
      typeof req.body.data === "string"
        ? JSON.parse(req.body.data || "{}")
        : req.body;

    // When form-data is used, merge other body keys into leadData so currentRole, osr, tneb, yields, contactNumber, etc. are available
    if (
      req.body &&
      typeof req.body === "object" &&
      req.body.data !== undefined
    ) {
      Object.keys(req.body).forEach((key) => {
        if (key === "data") return;
        const raw = req.body[key];
        if (raw === undefined) return;
        try {
          leadData[key] =
            typeof raw === "string" &&
            (raw.trim().startsWith("{") || raw.trim().startsWith("["))
              ? JSON.parse(raw)
              : raw;
        } catch (e) {
          leadData[key] = raw;
        }
      });
    }

    // Get user ID from JWT token

    if (!req.user || !req.user.user_id) {
      return res.status(401).json({
        message: "Please sign in to continue",
      });
    }

    const createdBy = req.user.user_id;
    let adminId = null;
    let adminCompany = null;

    // Check if the current user is an admin or super_admin
    if (req.user.role === "admin" || req.user.role === "super_admin") {
      // For admin users, use their own ID as adminId
      adminId = req.user.user_id;
      try {
        const UserModel = require("../models/User");
        const adminUser = await UserModel.findById(adminId)
          .select("company")
          .lean();
        adminCompany = adminUser?.company || null;
      } catch (e) {
        console.error("Could not get admin company info:", e);
      }
    } else {
      // For regular users, find their admin creator
      try {
        const UserModel = require("../models/User");
        const creator = await UserModel.findById(createdBy)
          .select("created_by")
          .lean();
        if (creator && creator.created_by) {
          adminId = creator.created_by;
          // Get admin's company name for folder structure
          const adminUser = await UserModel.findById(adminId)
            .select("company")
            .lean();
          adminCompany = adminUser?.company || null;
        }
      } catch (e) {
        console.error("Could not lookup creator to determine admin_id:", e);
      }
    }

    if (!leadData.contactNumber || !leadData.date) {
      return res.status(400).json({
        message: "Contact number and date are required",
      });
    }

    const existingLead = await Lead.findOne({
      contactNumber: leadData.contactNumber,
    });

    // if (existingLead) {
    //   return res.status(400).json({
    //     message: "A lead with this contact number already exists",
    //     existingLeadId: existingLead._id
    //   });
    // }

    const {
      userId,
      note,
      role,
      currentRole, // Default to 'user' if not provided
      competitorAnalysis = [],
      checkListPage = [],
      lead_status,
      lead_stage,
      lost_message,
      yield_data,
      callDate,
      callTime,
      fmbSketchPath,
      pattaChittaPath,
      otherDocumentation,
      ...restLeadData
    } = leadData;

    // Handle file uploads to S3 with admin-specific folder structure
    let uploadedFmbSketchPath = "";
    let uploadedPattaChittaPath = "";
    let uploadedOtherDocumentation = [];

    try {
      if (req.files?.fmb_sketch?.[0]) {
        const fmbFolderPath = await getAdminFolderPath(
          adminId,
          adminCompany,
          "leads/fmb",
        );
        uploadedFmbSketchPath = await uploadFileToS3(
          req.files.fmb_sketch[0],
          fmbFolderPath,
        );
      }

      if (req.files?.patta_chitta?.[0]) {
        const pattaChittaFolderPath = await getAdminFolderPath(
          adminId,
          adminCompany,
          "leads/patta-chitta",
        );
        uploadedPattaChittaPath = await uploadFileToS3(
          req.files.patta_chitta[0],
          pattaChittaFolderPath,
        );
      }

      // Handle multiple other documentation files
      if (req.files?.other_documentation && req.files.other_documentation.length > 0) {
        console.log('Processing other_documentation files:', req.files.other_documentation.length);
        const otherDocFolderPath = await getAdminFolderPath(
          adminId,
          adminCompany,
          "leads/other-docs",
        );
        console.log('Other doc folder path:', otherDocFolderPath);
        for (const file of req.files.other_documentation) {
          console.log('Uploading file:', file.originalname);
          const uploadedPath = await uploadFileToS3(file, otherDocFolderPath);
          console.log('Uploaded path:', uploadedPath);
          uploadedOtherDocumentation.push(uploadedPath);
        }
        console.log('Final uploadedOtherDocumentation array:', uploadedOtherDocumentation);
      }
    } catch (error) {
      console.error("Error uploading files to S3:", error);
      return res.status(500).json({
        message: "File upload failed",
        error: error.message,
      });
    }

    const formattedCheckListPage = Array.isArray(checkListPage)
      ? checkListPage.map((item) => ({
          ...item,

          fmbSketchPath: uploadedFmbSketchPath,

          pattaChittaPath: uploadedPattaChittaPath,

          otherDocumentation: uploadedOtherDocumentation.length > 0 ? uploadedOtherDocumentation : (item.otherDocumentation || []),
        }))
      : []; // documents uploaded to s3

    // Build yield input from leadData (support nested objects and form-data JSON strings)
    const parseField = (v) => {
      if (v == null) return undefined;
      if (typeof v === "string") {
        try {
          const parsed = JSON.parse(v);
          // If it's an object or array, return the parsed version
          if (typeof parsed === "object" && parsed !== null) {
            return parsed;
          }
        } catch (e) {
          // Not a JSON string, return original string
        }
      }
      return v;
    };

    // Handle competitorAnalysis objects (competitorAnalysis1, competitorAnalysis2, etc.) or array
    let formattedCompetitorAnalysis = [];

    // First check for multiple competitor analysis objects (competitorAnalysis1, competitorAnalysis2, etc.)
    Object.keys(leadData).forEach((key) => {
      if (
        key.startsWith("competitorAnalysis") &&
        key !== "competitorAnalysis"
      ) {
        const analysis = parseField(leadData[key]);
        if (analysis && typeof analysis === "object") {
          formattedCompetitorAnalysis.push({
            ...analysis,
            timestamp: new Date(),
          });
        }
      }
    });

    // If no numbered objects found, check for competitorAnalysis array
    if (formattedCompetitorAnalysis.length === 0) {
      if (Array.isArray(competitorAnalysis)) {
        formattedCompetitorAnalysis = competitorAnalysis.map((comp) => ({
          ...comp,
          timestamp: new Date(),
        }));
      } else if (competitorAnalysis && typeof competitorAnalysis === "object") {
        // Handle single competitorAnalysis object
        formattedCompetitorAnalysis = [
          {
            ...competitorAnalysis,
            timestamp: new Date(),
          },
        ];
      }
    }

    const parsedSiteArea = parseField(leadData.siteArea);
    const yieldInput = {
      area: parseField(leadData.area) ||
        parsedSiteArea || {
          value:
            leadData.areaValue ??
            leadData.area_value ??
            parsedSiteArea?.value ??
            leadData.roadArea?.siteArea,
          unit:
            leadData.areaUnit ??
            leadData.area_unit ??
            parsedSiteArea?.unit ??
            "cents",
        },
      channel: parseField(leadData.channel) || {},
      gasLine: parseField(leadData.gasLine) || {},
      htTowerLine: parseField(leadData.htTowerLine) || {},
      river: parseField(leadData.river) || {},
      lake: parseField(leadData.lake) || {},
      railwayBoundary: parseField(leadData.railwayBoundary) || {},
      burialGround: parseField(leadData.burialGround) || {},
      highway: parseField(leadData.highway) || {},
      roadArea: parseField(leadData.roadArea) || {},
      osr: parseField(leadData.osr) || null,
      tneb: parseField(leadData.tneb) || {},
      localBody: parseField(leadData.localBody) || {},
    };

    const yieldCalculationResult = calculateLeadYield(yieldInput);
    const yieldCalculationToStore = {
      ...yieldCalculationResult,
      calculatedAt: new Date(),
      calculatedBy: createdBy,
    };
    // Plain object so Mongoose persists Mixed field reliably
    const yieldCalculationPlain = JSON.parse(
      JSON.stringify(yieldCalculationToStore),
    );

    // Final Report calculation
    let finalReportResult = null;
    let finalReportToStore = null;

    if (leadData.finalReportInput) {
      try {
        finalReportResult = calculateFinalReport(leadData.finalReportInput);
        finalReportToStore = {
          ...finalReportResult,
          calculatedAt: new Date(),
          calculatedBy: createdBy,
          inputs: leadData.finalReportInput,
        };
        const finalReportPlain = JSON.parse(JSON.stringify(finalReportToStore));
        finalReportToStore = finalReportPlain;
      } catch (error) {
        console.error("Error calculating final report:", error);
        finalReportToStore = null;
      }
    }

    // Enhanced yield calculation to store all input fields
    const calculateEnhancedYields = (leadData, userId) => {
      const yields = [];

      // Store all yield calculation input fields as a comprehensive yield record
      const yieldRecord = {
        type: "Comprehensive Yield Calculation",
        // Area information
        areaValue:
          parsedSiteArea?.value ||
          leadData.siteArea?.value ||
          leadData.area?.value ||
          leadData.area_value,
        areaUnit:
          parsedSiteArea?.unit ||
          leadData.siteArea?.unit ||
          leadData.areaUnit ||
          leadData.area_unit ||
          "cents",

        // Deduction fields
        channel: leadData.channel || {},
        gasLine: leadData.gasLine || {},
        htTowerLine: leadData.htTowerLine || {},
        river: leadData.river || {},
        lake: leadData.lake || {},
        railwayBoundary: leadData.railwayBoundary || {},
        burialGround: leadData.burialGround || {},
        highway: leadData.highway || {},
        roadArea: leadData.roadArea || {},

        // Percentage-based deductions
        osr: leadData.osr || null,
        tneb: leadData.tneb || {},
        localBody: leadData.localBody || {},

        // Store the calculation results
        yieldCalculation: yieldCalculationResult,

        calculatedBy: userId,
        timestamp: new Date(),
      };

      yields.push(yieldRecord);

      // Also keep the existing individual OSR, TNEB, Local Body calculations
      if (leadData.osr && leadData.osr.percentage) {
        const calculatedAreaCents = yieldCalculationResult.area.areaInCents;
        const calculatedRoadArea =
          (calculatedAreaCents * leadData.osr.percentage) / 100;
        const calculatedYield = calculatedAreaCents - calculatedRoadArea;

        yields.push({
          type: "OSR",
          siteArea: calculatedAreaCents,
          manualRoadArea: leadData.osr.manualRoadArea || 0,
          percentage: leadData.osr.percentage,
          calculatedRoadArea,
          calculatedYield,
          calculatedBy: userId,
          timestamp: new Date(),
        });
      }

      if (leadData.tneb && leadData.tneb.percentage) {
        const calculatedAreaCents = yieldCalculationResult.area.areaInCents;
        const calculatedRoadArea =
          (calculatedAreaCents * leadData.tneb.percentage) / 100;
        const calculatedYield = calculatedAreaCents - calculatedRoadArea;

        yields.push({
          type: "TNEB",
          siteArea: calculatedAreaCents,
          manualRoadArea: leadData.tneb.manualRoadArea || 0,
          percentage: leadData.tneb.percentage,
          calculatedRoadArea,
          calculatedYield,
          calculatedBy: userId,
          timestamp: new Date(),
        });
      }

      if (leadData.localBody && leadData.localBody.percentage) {
        const calculatedAreaCents = yieldCalculationResult.area.areaInCents;
        const calculatedRoadArea =
          (calculatedAreaCents * leadData.localBody.percentage) / 100;
        const calculatedYield = calculatedAreaCents - calculatedRoadArea;

        yields.push({
          type: "Local Body",
          siteArea: calculatedAreaCents,
          manualRoadArea: leadData.localBody.manualRoadArea || 0,
          percentage: leadData.localBody.percentage,
          calculatedRoadArea,
          calculatedYield,
          calculatedBy: userId,
          timestamp: new Date(),
        });
      }

      return yields;
    };

    const calculatedYields = calculateEnhancedYields(leadData, createdBy);

    // Use provided yields or calculated ones
    const yieldsToStore =
      Array.isArray(leadData.yields) && leadData.yields.length > 0
        ? leadData.yields.map((y) => ({
            type: y.type || "Unknown",
            siteArea: y.siteArea,
            manualRoadArea: y.manualRoadArea,
            percentage: y.percentage,
            calculatedRoadArea: y.calculatedRoadArea,
            calculatedYield: y.calculatedYield,
            calculatedBy: y.calculatedBy || createdBy,
            timestamp: y.timestamp ? new Date(y.timestamp) : new Date(),
          }))
        : calculatedYields;

    const createPayload = {
      ...restLeadData,
      checkListPage: formattedCheckListPage,
      competitorAnalysis: formattedCompetitorAnalysis,
      lead_status: lead_status,
      lead_stage: lead_stage,
      lost_message: lost_message,
      currentRole: currentRole,
      created_by: createdBy,
      // adminId comes from the user record's created_by; fall back to the requester if not present
      admin_id: adminId || createdBy,
      fmbSketchPath: uploadedFmbSketchPath,
      pattaChittaPath: uploadedPattaChittaPath,
      // yields: yieldsToStore,
      yieldCalculation: yieldCalculationPlain,
      finalReport: finalReportToStore,
      // Add lision stage fields
      lision_stage: leadData.lision_stage,
      lision_message: leadData.lision_message,
    };
    // Create lead history record for assignment changes
    const createLeadHistory = async (
      leadId,
      currentRole,
      assignedTo,
      createdBy,
    ) => {
      try {
        // Only create history if assignedTo is not empty
        if (
          !assignedTo ||
          (Array.isArray(assignedTo) && assignedTo.length === 0)
        ) {
          return;
        }

        // Handle currentRole - if it's an array, use as is, if it's a string, convert to object
        let currentRoleData = [];
        if (Array.isArray(currentRole)) {
          currentRoleData = currentRole;
        } else if (typeof currentRole === "string") {
          //mistake update
          currentRoleData = [
            {
              user_id: req.user.user_id,
              role: currentRole,
              name: req.user.name || "Unknown User",
            },
          ];
        } else {
          currentRoleData = [
            {
              user_id: req.user.user_id,
              role: "user",
              name: req.user.name || "Unknown User",
            },
          ];
        }

        // Handle assignedTo - ensure it's an array of objects
        let assignedToData = [];
        if (Array.isArray(assignedTo)) {
          assignedToData = assignedTo;
        } else {
          assignedToData = [];
        }
        // Create history record
        await LeadHistory.create({
          leadId: leadId,
          currentRole: currentRoleData,
          assignedTo: assignedToData,
          createdBy: createdBy,
          createdAt: new Date(),
        });
      } catch (error) {
        console.error("Error creating lead history:", error);
      }
    };

    const lead = await Lead.create(createPayload);
    // Create lead history record with assignTo data
    const assignTo = lead.assignedTo || [];
    await createLeadHistory(lead._id, currentRole, assignTo, createdBy);

    // Create call record if userId is provided

    if (userId) {
      await Call.create({
        leadId: lead._id,

        userId,

        name: leadData.name, // Get name from leadData

        role: role,

        note: note,

        location: leadData.location,

        created_by: createdBy,
        admin_id: adminId || createdBy,

        callDate: callDate,

        callTime: callTime,
      });
    }

    const leadObj = lead.toObject();
    const responseData = {
      ...leadObj,
      yieldCalculation:
        leadObj.yieldCalculation != null
          ? leadObj.yieldCalculation
          : yieldCalculationToStore,
      finalReport:
        leadObj.finalReport != null ? leadObj.finalReport : finalReportToStore,
    };
    return res.status(201).json({
      message: "Lead created successfully",
      data: responseData,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not create lead. Please try again.",

      error: error.message,
    });
  }
};

// Update lead function with yield calculation
exports.updateLead = async (req, res) => {
  try {
    if (!req.user || !req.user.user_id) {
      return res.status(401).json({
        message: "Please sign in to continue",
      });
    }

    const { leadId } = req.params;

    // Get the existing lead to determine admin info
    const existingLead = await Lead.findById(leadId);
    if (!existingLead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    // Get admin info for folder structure
    let adminId = existingLead.admin_id;
    let adminCompany = null;
    try {
      const UserModel = require("../models/User");
      const adminUser = await UserModel.findById(adminId)
        .select("company")
        .lean();
      adminCompany = adminUser?.company || null;
    } catch (e) {
      console.error("Could not get admin company info for lead update:", e);
    }

    // Handle file uploads to S3 with admin-specific folder structure
    let fmbSketchPath = "";
    let pattaChittaPath = "";
    let uploadedOtherDocumentation = [];
    let filesToRemove = null;

    try {
      if (req.files?.fmb_sketch?.[0]) {
        const fmbFolderPath = await getAdminFolderPath(
          adminId,
          adminCompany,
          "leads/fmb",
        );
        fmbSketchPath = await uploadFileToS3(
          req.files.fmb_sketch[0],
          fmbFolderPath,
        );
      }

      if (req.files?.patta_chitta?.[0]) {
        const pattaChittaFolderPath = await getAdminFolderPath(
          adminId,
          adminCompany,
          "leads/patta-chitta",
        );
        pattaChittaPath = await uploadFileToS3(
          req.files.patta_chitta[0],
          pattaChittaFolderPath,
        );
      }

      // Handle multiple other documentation files
      if (req.files?.other_documentation && req.files.other_documentation.length > 0) {
        console.log('UPDATE: Processing other_documentation files:', req.files.other_documentation.length);
        const otherDocFolderPath = await getAdminFolderPath(
          adminId,
          adminCompany,
          "leads/other-docs",
        );
        console.log('UPDATE: Other doc folder path:', otherDocFolderPath);
        for (const file of req.files.other_documentation) {
          console.log('UPDATE: Uploading file:', file.originalname);
          const uploadedPath = await uploadFileToS3(file, otherDocFolderPath);
          console.log('UPDATE: Uploaded path:', uploadedPath);
          uploadedOtherDocumentation.push(uploadedPath);
        }
        console.log('UPDATE: Final uploadedOtherDocumentation array:', uploadedOtherDocumentation);
      }

      // Handle removal of existing other documentation files
      filesToRemove = req.body.other_documentation_to_remove;
      if (filesToRemove && Array.isArray(filesToRemove) && filesToRemove.length > 0) {
        console.log('UPDATE: Removing files:', filesToRemove);
        for (const filePath of filesToRemove) {
          try {
            await deleteFileFromS3(filePath);
            console.log('UPDATE: Deleted file from S3:', filePath);
          } catch (error) {
            console.error('UPDATE: Error deleting file from S3:', filePath, error);
          }
        }
      }
    } catch (error) {
      console.error("Error uploading files to S3:", error);
      return res.status(500).json({
        message: "File upload failed",
        error: error.message,
      });
    }

    let updateData =
      typeof req.body.data === "string"
        ? JSON.parse(req.body.data || "{}")
        : req.body;

    // Special handling for finalReportInput - parse JSON string if needed
    if (req.body.finalReportInput) {
      if (typeof req.body.finalReportInput === "string") {
        try {
          updateData.finalReportInput = JSON.parse(req.body.finalReportInput);
        } catch (error) {
          console.error("Error parsing finalReportInput:", error);
          return res
            .status(400)
            .json({ message: "Invalid finalReportInput format" });
        }
      } else if (typeof req.body.finalReportInput === "object") {
        updateData.finalReportInput = req.body.finalReportInput;
      }
    }

    if (
      req.body &&
      typeof req.body === "object" &&
      req.body.data !== undefined
    ) {
      Object.keys(req.body).forEach((key) => {
        if (key === "data") return;
        if (key === "finalReportInput") return; // Skip finalReportInput to preserve our parsing
        const raw = req.body[key];
        if (raw === undefined) return;
        try {
          updateData[key] =
            typeof raw === "string" &&
            (raw.trim().startsWith("{") || raw.trim().startsWith("["))
              ? JSON.parse(raw)
              : raw;
        } catch (e) {
          updateData[key] = raw;
        }
      });
    }

    const parseField = (v) => {
      if (v == null) return undefined;
      if (typeof v === "string") {
        try {
          const parsed = JSON.parse(v);
          // If it's an object or array, return the parsed version
          if (typeof parsed === "object" && parsed !== null) {
            return parsed;
          }
        } catch (e) {
          // Not a JSON string, return original string
        }
      }
      return v;
    };

    const parsedSiteArea = parseField(updateData.siteArea);

    const yieldInput = {
      area: parseField(updateData.area) ||
        parsedSiteArea || {
          value:
            updateData.areaValue ??
            updateData.area_value ??
            parsedSiteArea?.value ??
            updateData.roadArea?.siteArea,
          unit:
            updateData.areaUnit ??
            updateData.area_unit ??
            parsedSiteArea?.unit ??
            "cents",
        },
      channel: parseField(updateData.channel) || {},
      gasLine: parseField(updateData.gasLine) || {},
      htTowerLine: parseField(updateData.htTowerLine) || {},
      river: parseField(updateData.river) || {},
      lake: parseField(updateData.lake) || {},
      railwayBoundary: parseField(updateData.railwayBoundary) || {},
      burialGround: parseField(updateData.burialGround) || {},
      highway: parseField(updateData.highway) || {},
      roadArea: parseField(updateData.roadArea) || {},
      osr: parseField(updateData.osr) || null,
      tneb: parseField(updateData.tneb) || {},
      localBody: parseField(updateData.localBody) || {},
    };

    const yieldCalculationResult = calculateLeadYield(yieldInput);
    const yieldCalculationToStore = {
      ...yieldCalculationResult,
      calculatedAt: new Date(),
      calculatedBy: req.user.user_id,
    };
    const yieldCalculationPlain = JSON.parse(
      JSON.stringify(yieldCalculationToStore),
    );

    // Final Report calculation
    let finalReportResult = null;
    let finalReportToStore = null;

    if (updateData.finalReportInput) {
      try {
        finalReportResult = calculateFinalReport(updateData.finalReportInput);

        finalReportToStore = {
          ...finalReportResult,
          calculatedAt: new Date(),
          calculatedBy: req.user.user_id,
          inputs: updateData.finalReportInput,
        };
        const finalReportPlain = JSON.parse(JSON.stringify(finalReportToStore));
        finalReportToStore = finalReportPlain;
      } catch (error) {
        console.error("Error calculating final report:", error);
        finalReportToStore = null;
      }
    }

    // Enhanced yield calculation to store all input fields
    const calculateEnhancedYields = (leadData, userId) => {
      const yields = [];

      // Store all yield calculation input fields as a comprehensive yield record
      const yieldRecord = {
        type: "Comprehensive Yield Calculation",
        // Area information
        areaValue:
          parsedSiteArea?.value ||
          updateData.siteArea?.value ||
          updateData.area?.value ||
          updateData.area_value,
        areaUnit:
          parsedSiteArea?.unit ||
          updateData.siteArea?.unit ||
          updateData.areaUnit ||
          updateData.area_unit ||
          "cents",

        // Deduction fields
        channel: updateData.channel || {},
        gasLine: updateData.gasLine || {},
        htTowerLine: updateData.htTowerLine || {},
        river: updateData.river || {},
        lake: updateData.lake || {},
        railwayBoundary: updateData.railwayBoundary || {},
        burialGround: updateData.burialGround || {},
        highway: updateData.highway || {},
        roadArea: updateData.roadArea || {},

        // Percentage-based deductions
        osr: updateData.osr || null,
        tneb: updateData.tneb || {},
        localBody: updateData.localBody || {},

        // Store the calculation results
        yieldCalculation: yieldCalculationResult,

        calculatedBy: userId,
        timestamp: new Date(),
      };

      yields.push(yieldRecord);

      // Also keep the existing individual OSR, TNEB, Local Body calculations
      if (updateData.osr && updateData.osr.percentage) {
        const calculatedAreaCents = yieldCalculationResult.area.areaInCents;
        const calculatedRoadArea =
          (calculatedAreaCents * updateData.osr.percentage) / 100;
        const calculatedYield = calculatedAreaCents - calculatedRoadArea;

        yields.push({
          type: "OSR",
          siteArea: calculatedAreaCents,
          manualRoadArea: updateData.osr.manualRoadArea || 0,
          percentage: updateData.osr.percentage,
          calculatedRoadArea,
          calculatedYield,
          calculatedBy: userId,
          timestamp: new Date(),
        });
      }

      if (updateData.tneb && updateData.tneb.percentage) {
        const calculatedAreaCents = yieldCalculationResult.area.areaInCents;
        const calculatedRoadArea =
          (calculatedAreaCents * updateData.tneb.percentage) / 100;
        const calculatedYield = calculatedAreaCents - calculatedRoadArea;

        yields.push({
          type: "TNEB",
          siteArea: calculatedAreaCents,
          manualRoadArea: updateData.tneb.manualRoadArea || 0,
          percentage: updateData.tneb.percentage,
          calculatedRoadArea,
          calculatedYield,
          calculatedBy: userId,
          timestamp: new Date(),
        });
      }

      if (updateData.localBody && updateData.localBody.percentage) {
        const calculatedAreaCents = yieldCalculationResult.area.areaInCents;
        const calculatedRoadArea =
          (calculatedAreaCents * updateData.localBody.percentage) / 100;
        const calculatedYield = calculatedAreaCents - calculatedRoadArea;

        yields.push({
          type: "Local Body",
          siteArea: calculatedAreaCents,
          manualRoadArea: updateData.localBody.manualRoadArea || 0,
          percentage: updateData.localBody.percentage,
          calculatedRoadArea,
          calculatedYield,
          calculatedBy: userId,
          timestamp: new Date(),
        });
      }

      return yields;
    };

    const calculatedYields = calculateEnhancedYields(
      updateData,
      req.user.user_id,
    );

    // Handle file paths in checkListPage if files were uploaded or removed
    if (fmbSketchPath || pattaChittaPath || uploadedOtherDocumentation.length > 0 || filesToRemove) {
      const existingCheckListPage = Array.isArray(updateData.checkListPage)
        ? updateData.checkListPage
        : [];
      const updatedCheckListPage = existingCheckListPage.map((item) => {
        let updatedOtherDocs = item.otherDocumentation || [];

        // Add newly uploaded files
        if (uploadedOtherDocumentation.length > 0) {
          updatedOtherDocs = [...updatedOtherDocs, ...uploadedOtherDocumentation];
        }

        // Remove files marked for deletion
        if (filesToRemove && Array.isArray(filesToRemove) && filesToRemove.length > 0) {
          updatedOtherDocs = updatedOtherDocs.filter(doc => !filesToRemove.includes(doc));
        }

        return {
          ...item,
          fmbSketchPath: fmbSketchPath || item.fmbSketchPath,
          pattaChittaPath: pattaChittaPath || item.pattaChittaPath,
          otherDocumentation: updatedOtherDocs,
        };
      });
      updateData.checkListPage = updatedCheckListPage;
    }

    const lead = await Lead.findByIdAndUpdate(
      leadId,
      {
        ...updateData,
        // yields: calculatedYields,
        yieldCalculation: yieldCalculationPlain,
        finalReport: finalReportToStore,
        finalReportInput: updateData.finalReportInput, // Store input data for editing
        updated_by: req.user.user_id,
        updated_at: new Date(),
        // Explicitly include lision stage fields
        lision_stage: updateData.lision_stage,
        lision_message: updateData.lision_message,
        // Include lost_message field
        lost_message: updateData.lost_message,
      },
      { new: true, runValidators: true },
    );

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    // Create lead history record for assignment changes in update
    const updateLeadHistory = async (
      leadId,
      currentRole,
      assignedTo,
      updatedBy,
    ) => {
      try {
        // Only create history if assignedTo is not empty
        if (
          !assignedTo ||
          (Array.isArray(assignedTo) && assignedTo.length === 0)
        ) {
          return;
        }

        // Handle currentRole - if it's an array, use as is, if it's a string, convert to object
        let currentRoleData = [];
        if (Array.isArray(currentRole)) {
          currentRoleData = currentRole;
        } else if (typeof currentRole === "string") {
          currentRoleData = [
            {
              user_id: req.user.user_id,
              role: currentRole,
              name: req.user.name || "Unknown User",
            },
          ];
        } else {
          currentRoleData = [
            {
              user_id: req.user.user_id,
              role: "user",
              name: req.user.name || "Unknown User",
            },
          ];
        }

        // Handle assignedTo - ensure it's an array of objects
        let assignedToData = [];
        if (Array.isArray(assignedTo)) {
          assignedToData = assignedTo;
        } else {
          assignedToData = [];
        }

        // Create history record
        await LeadHistory.create({
          leadId: leadId,
          currentRole: currentRoleData,
          assignedTo: assignedToData,
          createdBy: updatedBy,
          createdAt: new Date(),
        });
      } catch (error) {
        console.error("Error creating lead history:", error);
      }
    };

    // Use assignTo from updateData if provided, otherwise use existing lead.assignedTo
    const updatedAssignTo =
      updateData.assignTo !== undefined ? updateData.assignTo : lead.assignedTo;
    await updateLeadHistory(
      leadId,
      lead.currentRole,
      updatedAssignTo,
      req.user.user_id,
    );

    const leadObj = lead.toObject();

    // Handle Call record logic
    const { callId, userId, note, role, callDate, callTime } = updateData;

    if (callId) {
      // Update existing call record
      await Call.findByIdAndUpdate(
        callId,
        {
          userId: userId || leadObj.name,
          name: updateData.name || leadObj.name,
          role: role || "user",
          note: note || "Lead updated",
          location: updateData.location || leadObj.location,
          callDate: callDate,
          callTime: callTime,
          updated_by: req.user.user_id,
        },
        { new: true, runValidators: true },
      );
    } else if (userId) {
      // create adminId for update as well
      let adminId2 = null;

      // Check if the current user is an admin or super_admin
      if (req.user.role === "admin" || req.user.role === "super_admin") {
        // For admin users, use their own ID as adminId
        adminId2 = req.user.user_id;
      } else {
        // For regular users, find their admin creator
        try {
          const UserModel = require("../models/User");
          const creator = await UserModel.findById(req.user.user_id)
            .select("created_by")
            .lean();
          if (creator && creator.created_by) {
            adminId2 = creator.created_by;
          }
        } catch (e) {
          console.error(
            "Could not lookup creator for call admin_id in update:",
            e,
          );
        }
      }
      // Create new call record
      await Call.create({
        leadId: leadId,
        userId,
        name: updateData.name || leadObj.name,
        role: role || "user",
        note: note || "Lead updated",
        location: updateData.location || leadObj.location,
        created_by: req.user.user_id,
        admin_id: adminId2 || req.user.user_id,
        callDate: callDate,
        callTime: callTime,
      });
    }

    return res.status(200).json({
      message: "Lead updated successfully",
      data: {
        ...leadObj,
        yieldCalculation: leadObj.yieldCalculation || null,
        finalReport: leadObj.finalReport || null,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not update lead. Please try again.",
      error: error.message,
    });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const { leadId } = req.params;

    const lead = await Lead.findById(leadId);

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    // Store the lead data for response before deletion

    const deletedLeadData = lead.toObject();

    // Permanently delete the lead

    await Lead.findByIdAndDelete(leadId);

    return res.status(200).json({
      message: "Lead deleted permanently",

      data: deletedLeadData,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not delete lead. Please try again.",

      error: error.message,
    });
  }
};

exports.getLeadHistoryById = async (req, res) => {
  try {
    const { leadId } = req.params;

    if (!leadId) {
      return res.status(400).json({
        message: "Lead ID is required",
      });
    }

    // Find the lead by ID
    const lead = await Lead.findById(leadId);

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    // Get the lead history
    const leadHistory = await LeadHistory.find({ leadId: lead._id })
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email");

    // Return lead with history
    const leadWithHistory = {
      ...lead.toObject(),
      history: leadHistory,
    };

    return res.status(200).json({
      data: leadWithHistory,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not load lead history. Please try again.",
      error: error.message,
    });
  }
};

exports.getLeadHistory = async (req, res) => {
  try {
    const { location, userId, admin_id } = req.query;

    let query = {};

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }

    // Filter by admin_id if provided in query parameters
    if (admin_id) {
      // cast to ObjectId for reliability
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }

    // Get all leads matching the query
    const leads = await Lead.find(query).sort({ created_at: -1 });

    // For each lead, get its history from LeadHistory collection
    const leadsWithHistory = await Promise.all(
      leads.map(async (lead) => {
        const leadHistory = await LeadHistory.find({ leadId: lead._id })
          .sort({ createdAt: -1 })
          .populate("createdBy", "name email");

        return {
          ...lead.toObject(),
          history: leadHistory,
        };
      }),
    );

    return res.status(200).json({
      count: leadsWithHistory.length,
      data: leadsWithHistory,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not load lead history. Please try again.",
      error: error.message,
    });
  }
};

exports.deleteCompetitorAnalysis = async (req, res) => {
  try {
    if (!req.user || !req.user.user_id) {
      return res.status(401).json({
        message: "Please sign in to continue",
      });
    }

    const { leadId, analysisId } = req.params;

    // Validate leadId
    if (!leadId) {
      return res.status(400).json({
        message: "Lead ID is required",
      });
    }

    // Find the lead
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    // Check if competitorAnalysis array exists and has items
    if (!lead.competitorAnalysis || lead.competitorAnalysis.length === 0) {
      return res.status(404).json({
        message: "No competitor analysis found for this lead",
      });
    }

    let analysisIndex = -1;
    let deletedAnalysis = null;

    // Try to find by _id first (for new records)
    if (analysisId) {
      analysisIndex = lead.competitorAnalysis.findIndex(
        (analysis) => analysis._id && analysis._id.toString() === analysisId,
      );
    }

    // If not found by _id, try to use analysisId as index (for existing records)
    if (analysisIndex === -1 && !isNaN(parseInt(analysisId))) {
      const index = parseInt(analysisId);
      if (index >= 0 && index < lead.competitorAnalysis.length) {
        analysisIndex = index;
      }
    }

    if (analysisIndex === -1) {
      return res.status(404).json({
        message: "Competitor analysis not found",
      });
    }

    // Remove the competitor analysis from the array
    deletedAnalysis = lead.competitorAnalysis[analysisIndex];
    lead.competitorAnalysis.splice(analysisIndex, 1);

    // Save the updated lead
    await lead.save();

    return res.status(200).json({
      message: "Competitor analysis deleted successfully",
      data: {
        deletedAnalysis,
        remainingAnalyses: lead.competitorAnalysis,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not delete competitor analysis. Please try again.",
      error: error.message,
    });
  }
};

exports.getAllLeads = async (req, res) => {
  try {
    const { location, userId, admin_id, assignedRole } = req.query;

    let query = {};

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }

    // Filter by admin_id if provided in query parameters
    if (admin_id) {
      // cast to ObjectId for reliability
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }

    // Filter by assigned role if provided
    if (assignedRole) {
      query.assignedTo = { $elemMatch: { role: assignedRole } };
    }

    const leads = await Lead.find(query)

      .sort({ created_at: -1 });

    return res.status(200).json({
      count: leads.length,

      data: leads,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not load leads. Please try again.",
      error: error.message,
    });
  }
};

exports.getPendingLeads = async (req, res) => {
  try {
    const { location, userId, admin_id } = req.query;

    let query = {
      lead_stage: {
        $nin: [
          "APPROVED",
          "PURCHASED",
          "Purchased",
          "Approved",
          "LOST",
          "Lost",
        ],
      },
    };

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }

    // allow filtering by admin_id
    if (admin_id) {
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    // If userId is provided, filter leads created by user or assigned to user
    // if (userId) {
    //   // Get lead IDs from LeadHistory where user is assignedTo

    //   const assignedLeadIds = await LeadHistory.find({
    //     'assignedTo.user_id': userId
    //   }).distinct('leadId');

    //   // Query for leads created by user OR assigned to user via LeadHistory
    //   query.$or = [
    //     { created_by: userId },
    //     { _id: { $in: assignedLeadIds } }
    //   ];
    // }

    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }
    const leads = await Lead.find(query).sort({ created_at: -1 });

    return res.status(200).json({
      count: leads.length,
      data: leads,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not load leads. Please try again.",

      error: error.message,
    });
  }
};

// check update

exports.getApprovedLeads = async (req, res) => {
  try {
    const { location, userId, admin_id } = req.query;

    const query = {
      lead_stage: "Approved",
      status: "active",
    };

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }

    if (admin_id) {
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    //  if (userId) {

    //   // Get lead IDs from LeadHistory where user is assignedTo

    //   const assignedLeadIds = await LeadHistory.find({

    //     'assignedTo.user_id': userId

    //   }).distinct('leadId');

    //   // Query for leads created by user OR assigned to user via LeadHistory

    //   query.$or = [

    //     { created_by: userId },

    //     { _id: { $in: assignedLeadIds } }

    //   ];

    // }
    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }
    const leads = await Lead.find(query);
    // .sort({ created_at: -1 });
    return res.status(200).json({
      message: "Approved leads loaded successfully",

      count: leads.length,

      data: leads,
    });
  } catch (error) {
    console.error("Get Approved Leads Error:", error);

    return res.status(500).json({
      message: "Could not load approved leads. Please try again.",

      error: error.message,
    });
  }
};

exports.getLostLeads = async (req, res) => {
  try {
    const { location, userId, admin_id } = req.query;

    const query = {
      lead_stage: "Lost",
      status: "active",
      // lostleads_initial: { $ne: true }
    };

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }

    if (admin_id) {
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }
    const leads = await Lead.find(query);
    // .sort({ created_at: -1 });
    return res.status(200).json({
      message: "Lost leads loaded successfully",

      count: leads.length,

      data: leads,
    });
  } catch (error) {
    console.error("Get Lost Leads Error:", error);

    return res.status(500).json({
      message: "Could not load lost leads. Please try again.",

      error: error.message,
    });
  }
};

// Get Approved Lost Leads
exports.getApprovedLostLeads = async (req, res) => {
  try {
    const { location, userId, admin_id } = req.query;

    const query = {
      lead_stage: "Lost",
      status: "active",
      lostleads_initial: true, // Only show approved lost leads
    };

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }

    if (admin_id) {
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }
    const leads = await Lead.find(query);
    // .sort({ created_at: -1 });
    return res.status(200).json({
      message: "Approved lost leads loaded successfully",

      count: leads.length,

      data: leads,
    });
  } catch (error) {
    console.error("Get Approved Lost Leads Error:", error);

    return res.status(500).json({
      message: "Could not load approved lost leads. Please try again.",

      error: error.message,
    });
  }
};

exports.getPurchasedLeads = async (req, res) => {
  try {
    const { location, userId, admin_id } = req.query;

    const query = {
      lead_stage: "Purchased",
      status: "active",
    };

    if (location) {
      query.location = { $regex: new RegExp(`^${location}$`, "i") };
    }
    if (admin_id) {
      try {
        query.admin_id = ObjectId(admin_id);
      } catch {
        query.admin_id = admin_id;
      }
    }

    //  if (userId) {

    //   // Get lead IDs from LeadHistory where user is assignedTo

    //   const assignedLeadIds = await LeadHistory.find({

    //     'assignedTo.user_id': userId

    //   }).distinct('leadId');

    //   // Query for leads created by user OR assigned to user via LeadHistory

    //   query.$or = [

    //     { created_by: userId },

    //     { _id: { $in: assignedLeadIds } }

    //   ];

    // }

    if (userId) {
      // Query for leads assigned to user directly from leads table

      query.assignedTo = { $elemMatch: { user_id: userId } };
    }
    const leads = await Lead.find(query).sort({ created_at: -1 });

    return res.status(200).json({
      message: "Purchased leads loaded successfully",

      count: leads.length,

      data: leads,
    });
  } catch (error) {
    console.error("Get Purchased Leads Error:", error);

    return res.status(500).json({
      message: "Could not load purchased leads. Please try again.",

      error: error.message,
    });
  }
};

exports.getLeadById = async (req, res) => {
  try {
    const { leadId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      return res.status(400).json({
        success: false,

        message: "Invalid lead ID",
      });
    }

    // Find the lead, history, and calls in parallel

    const [lead, history, calls] = await Promise.all([
      Lead.findById(leadId),

      LeadHistory.find({ leadId }).sort({ createdAt: -1 }),

      Call.find({ leadId }).sort({ createdAt: -1 }),
    ]);

    if (!lead) {
      return res.status(404).json({
        success: false,

        message: "Lead not found",
      });
    }

    const leadObj = lead.toObject();
    const { yields, ...leadDataWithoutYields } = leadObj;
    return res.status(200).json({
      success: true,

      data: {
        ...leadDataWithoutYields,

        yieldCalculation: leadObj.yieldCalculation || null,

        history: history || [],

        calls: calls || [],
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,

      message: "Could not load lead details. Please try again.",

      error: error.message,
    });
  }
};

// Get all calls with optional leadId filter

exports.getAllCalls = async (req, res) => {
  try {
    const { leadId, location, admin_id } = req.query;

    let query = {};

    if (leadId) {
      if (!mongoose.Types.ObjectId.isValid(leadId)) {
        return res.status(400).json({
          success: false,

          message: "Invalid lead ID",
        });
      }

      query.leadId = leadId;
    }

    if (location) {
      query.location = { $regex: new RegExp(location, "i") };
    }

    // Filter by admin_id if provided in query parameters
    if (admin_id) {
      try {
        // Convert admin_id string to ObjectId for proper comparison
        query.admin_id = new mongoose.Types.ObjectId(admin_id);
      } catch (error) {
        console.error("Invalid admin_id format:", admin_id);
        // If invalid ObjectId format, try as string fallback
        query.admin_id = admin_id;
      }
    }

    const calls = await Call.find(query)

      .populate({
        path: "leadId",

        select: "_id lead_id name contactNumber",

        model: "Lead",
      })

      .populate("created_by", "name email")

      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,

      count: calls.length,

      data: calls,
      //lead controller
    });
  } catch (error) {
    console.error("Error fetching calls:", error);

    return res.status(500).json({
      success: false,

      message: "Could not load calls. Please try again.",

      error: error.message,
    });
  }
};

// Insert individual note for a lead
exports.insertIndividualNote = async (req, res) => {
  try {
    const { leadId, note, callDate, callTime, leadCategory, name } = req.body;

    // Validate required fields
    if (!leadId || !note) {
      return res.status(400).json({
        success: false,
        message: "Lead ID and note are required",
      });
    }

    // Validate lead ID
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    // Check if lead exists
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    // Get user info from token
    const userId = req.user.user_id;
    const userRole = req.user.role || "user";

    // Get admin_id for the call
    // let adminId = userId;
    // try {
    //   const creator = await User.findById(userId);
    //   if (creator && creator.created_by) {
    //     adminId = creator.created_by;
    //   }
    // } catch (e) {
    //   console.error('Could not lookup creator for call admin_id:', e);
    // }

    // Create individual call note record
    const callNote = await Call.create({
      leadId: leadId,
      userId: userId,
      name: name || "Unknown",
      role: userRole,
      note: note,
      location: lead.location || "",
      created_by: userId,
      admin_id: userId,
      callDate: callDate || new Date(),
      callTime: callTime || "",
      leadCategory: leadCategory || "Call Notes",
    });

    // Return success response
    return res.status(201).json({
      success: true,
      message: "Individual note inserted successfully",
      data: callNote,
    });
  } catch (error) {
    console.error("Error inserting individual note:", error);
    return res.status(500).json({
      success: false,
      message: "Could not insert individual note. Please try again.",
      error: error.message,
    });
  }
};

// Bulk update leads - update currentRole and assignedTo for multiple leads and create history records
exports.updateSetOfLeads = async (req, res) => {
  try {
    const { leadIds, currentRole, assignedTo } = req.body;

    // Validate required fields
    if (!leadIds || !Array.isArray(leadIds) || leadIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Lead IDs array is required",
      });
    }

    if (
      !currentRole ||
      !Array.isArray(currentRole) ||
      currentRole.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Current role array is required",
      });
    }

    if (!assignedTo || !Array.isArray(assignedTo) || assignedTo.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Assigned to array is required",
      });
    }

    // Update all leads and create history records
    const updatePromises = leadIds.map(async (leadId) => {
      try {
        // Validate lead ID
        if (!mongoose.Types.ObjectId.isValid(leadId)) {
          throw new Error(`Invalid lead ID: ${leadId}`);
        }

        // Update the lead
        const updatedLead = await Lead.findByIdAndUpdate(
          leadId,
          {
            $set: {
              currentRole: currentRole,
              assignedTo: assignedTo,
              updated_at: new Date(),
            },
          },
          { new: true, runValidators: true },
        );

        if (!updatedLead) {
          throw new Error(`Lead not found: ${leadId}`);
        }

        // Create lead history record
        const historyRecord = await LeadHistory.create({
          leadId: updatedLead._id,
          currentRole: currentRole,
          assignedTo: assignedTo,
          createdBy: currentRole[0]?.user_id || req.user.id,
        });

        return { leadId, success: true, updatedLead, historyRecord };
      } catch (error) {
        console.error(`Error updating lead ${leadId}:`, error);
        return { leadId, success: false, error: error.message };
      }
    });

    // Wait for all updates to complete
    const results = await Promise.all(updatePromises);

    // Check if any updates failed
    const failedUpdates = results.filter((result) => !result.success);
    const successfulUpdates = results.filter((result) => result.success);

    if (failedUpdates.length > 0) {
      console.error("Some lead updates failed:", failedUpdates);
      return res.status(207).json({
        success: false,
        message: `Partial success. ${successfulUpdates.length} leads updated successfully, ${failedUpdates.length} failed.`,
        successful: successfulUpdates.map((r) => ({
          leadId: r.leadId,
          updatedLead: r.updatedLead,
        })),
        failed: failedUpdates.map((r) => ({
          leadId: r.leadId,
          error: r.error,
        })),
      });
    }

    return res.status(200).json({
      success: true,
      message: `Successfully updated ${successfulUpdates.length} leads`,
      data: successfulUpdates.map((r) => ({
        leadId: r.leadId,
        updatedLead: r.updatedLead,
      })),
    });
  } catch (error) {
    console.error("Error in updateSetOfLeads:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update leads",
      error: error.message,
    });
  }
};
