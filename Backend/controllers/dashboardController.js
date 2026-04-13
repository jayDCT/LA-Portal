// import mongoose from "mongoose";
// import Lead from "../models/Lead.js";
// import LeadHistory from "../models/LeadHistory.js";
// import Call from "../models/Call.js";

// export const getDashboardStats = async (req, res) => {
//   try {
//     const { location, fromDate, toDate, userId } = req.query;
    
//     // Create a base match stage that will be used in all aggregations
//     let matchStage = {};
    
//     // Add location filter if provided
//     if (location) {
//       matchStage.location = location;
//     }
    
//     // Add date range filter if provided
//     if (fromDate || toDate) {
//       const dateFilter = {};
//       if (fromDate) {
//         dateFilter.$gte = new Date(fromDate);
//       }
//       if (toDate) {
//         dateFilter.$lte = new Date(toDate + 'T23:59:59.999Z'); // Include end date
//       }
//       matchStage.date = dateFilter;
//     }
    
//     // Add userId filter if provided
//     if (userId) {
//       // Get lead IDs from LeadHistory where user is assignedTo
//       const assignedLeadIds = await LeadHistory.find({
//         'assignedTo.user_id': userId
//       }).distinct('leadId');
      
//       // Convert string IDs to ObjectId for MongoDB matching
//       const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
      
//       // Filter leads by both: assigned in leads table OR assigned in LeadHistory OR created by user
//       matchStage.$or = [
//         { assignedTo: { $elemMatch: { user_id: userId } } },  // Old condition - direct in leads table
//         { _id: { $in: assignedLeadObjectIds } },              // New condition - from LeadHistory
//         { created_by: new mongoose.Types.ObjectId(userId) }    // New condition - created by user
//       ];
//     }
    
//     const dashboardData = await Lead.aggregate([
//       // Add a $match stage at the beginning to filter by location if provided
//       ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
//       {
//         $facet: {
//           // 1️⃣ Lead Status Count
//           leadStatusCounts: [
//             ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
//             {
//               $group: {
//                 _id: "$lead_status",
//                 count: { $sum: 1 }
//               }
//             }
//           ],

//           // 2️⃣ Lead Stage Count
//           leadStageCounts: [
//             ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
//             {
//               $group: {
//                 _id: "$lead_stage",
//                 count: { $sum: 1 }
//               }
//             }
//           ],

//           // 3️⃣ Work Stage (Current Role)
//           workStageCounts: [
//             ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
//             {
//               $group: {
//                 _id: "$currentRole.role",
//                 count: { $sum: 1 }
//               }
//             }
//           ],

//           // 4️⃣ Approved Leads
//           approvedLeads: [
//             ...(Object.keys(matchStage).length ? [{ $match: { ...matchStage, lead_stage: "Approved" } }] : [{ $match: { lead_stage: "Approved" } }]),
//             { $count: "count" }
//           ],

//           // 5️⃣ Pending Leads
//           pendingLeads: [
//             ...(Object.keys(matchStage).length ? 
//               [{ $match: { ...matchStage, lead_stage: { $nin: ["Approved", "Purchased"] } } }] : 
//               [{ $match: { lead_stage: { $nin: ["Approved", "Purchased"] } } }]
//             ),
//             { $count: "count" }
//           ],

//           // 6️⃣ Purchased Leads
//           purchasedLeads: [
//             ...(Object.keys(matchStage).length ? 
//               [{ $match: { ...matchStage, lead_stage: "Purchased" } }] : 
//               [{ $match: { lead_stage: "Purchased" } }]
//             ),
//             { $count: "count" }
//           ]
//         }
//       }
//     ]);

//     // Separate aggregation for calls since they're in a different collection
//     let callsAggregation = {};
    
//     try {
//       const callMatchStage = {};
      
//       // Add location filter if provided
//       if (location) {
//         callMatchStage.location = location;
//       }
      
//       // Add date range filter if provided (use callDate for calls)
//       if (fromDate || toDate) {
//         const dateFilter = {};
//         if (fromDate) {
//           dateFilter.$gte = new Date(fromDate);
//         }
//         if (toDate) {
//           dateFilter.$lte = new Date(toDate + 'T23:59:59.999Z');
//         }
//         callMatchStage.callDate = dateFilter;
//       }
      
//       // Add userId filter if provided
//       if (userId) {
//         callMatchStage.$or = [
//           { created_by: new mongoose.Types.ObjectId(userId) },
//           { userId: userId }
//         ];
//       }
      
//       // Get total calls
//       const totalCallsPipeline = Object.keys(callMatchStage).length > 0 
//         ? [{ $match: callMatchStage }, { $count: "count" }]
//         : [{ $count: "count" }];
      
//       const totalCallsResult = await Call.aggregate(totalCallsPipeline);
      
//       // Get today's calls (only if no date range filter is applied)
//       let todayCallsResult = [];
//       if (!fromDate && !toDate) {
//         const today = new Date();
//         const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
//         const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        
//         const todayCallsMatch = {
//           ...callMatchStage,
//           callDate: { $gte: todayStart, $lt: todayEnd }
//         };
        
//         todayCallsResult = await Call.aggregate([
//           { $match: todayCallsMatch },
//           { $count: "count" }
//         ]);
//       }
      
//       // Get yesterday's calls (only if no date range filter is applied)
//       let yesterdayCallsResult = [];
//       if (!fromDate && !toDate) {
//         const yesterday = new Date();
//         yesterday.setDate(yesterday.getDate() - 1);
//         const yesterdayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
//         const yesterdayEnd = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() + 1);
        
//         const yesterdayCallsMatch = {
//           ...callMatchStage,
//           callDate: { $gte: yesterdayStart, $lt: yesterdayEnd }
//         };
        
//         yesterdayCallsResult = await Call.aggregate([
//           { $match: yesterdayCallsMatch },
//           { $count: "count" }
//         ]);
//       }
      
//       callsAggregation = {
//         totalCalls: totalCallsResult,
//         todayCalls: todayCallsResult,
//         yesterdayCalls: yesterdayCallsResult
//       };
      
//     } catch (callError) {
//       console.error("Calls aggregation error:", callError);
//       callsAggregation = {
//         totalCalls: [],
//         todayCalls: [],
//         yesterdayCalls: []
//       };
//     }

//     const result = dashboardData[0];

//     // Convert arrays to key-value objects
//     const formatCounts = (arr) =>
//       arr.reduce((acc, item) => {
//         acc[item._id || "UNKNOWN"] = item.count;
//         return acc;
//       }, {});

    
//     // Create response message based on filters applied
//     let responseMessage = "Dashboard data fetched successfully";
//     if (userId) {
//       responseMessage += ` (filtered for userId: ${userId})`;
//     }
//     if (location) {
//       responseMessage += ` (location: ${location})`;
//     }
//     if (fromDate || toDate) {
//       responseMessage += ` (date range: ${fromDate || 'start'} to ${toDate || 'end'})`;
//     }
    
//     res.status(200).json({
//       message: responseMessage,
//       data: {
//         leadStatusCounts: formatCounts(result.leadStatusCounts),
//         leadStageCounts: formatCounts(result.leadStageCounts),
//         workStageCounts: formatCounts(result.workStageCounts),
//         totals: {
//           approvedLeads: result.approvedLeads[0]?.count || 0,
//           pendingLeads: result.pendingLeads[0]?.count || 0,
//           purchasedLeads: result.purchasedLeads[0]?.count || 0,
//           totalCalls: callsAggregation.totalCalls[0]?.count || 0,
//           todayCalls: callsAggregation.todayCalls[0]?.count || 0,
//           yesterdayCalls: callsAggregation.yesterdayCalls[0]?.count || 0
//         },
//         filters: {
//           userId: userId || null,
//           location: location || null,
//           fromDate: fromDate || null,
//           toDate: toDate || null
//         }
//       }
//     });
//   } catch (error) {
//     console.error("Dashboard Error:", error);
//     res.status(500).json({
//       message: "Failed to fetch dashboard data",
//       error: error.message
//     });
//   }
// };


// --new

import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import LeadHistory from "../models/LeadHistory.js";
import Call from "../models/Call.js";
 
export const getDashboardStats = async (req, res) => {
  try {
    const { location, fromDate, toDate, userId, role } = req.query;
    // support both camel and snake query param
    const adminIdQuery = req.query.adminId || req.query.admin_id;
   
    // Create a base match stage that will be used in all aggregations
    let matchStage = {};
   
    // Add location filter if provided
    if (location) {
      matchStage.location = location;
    }
   
    // Add date range filter if provided
    if (fromDate || toDate) {
      const dateFilter = {};
      if (fromDate) {
        dateFilter.$gte = new Date(fromDate);
      }
      if (toDate) {
        dateFilter.$lte = new Date(toDate + 'T23:59:59.999Z'); // Include end date
      }
      matchStage.date = dateFilter;
    }

    // Add adminId filter if provided (should AND with others)
    if (adminIdQuery) {
      try {
        matchStage.admin_id = new mongoose.Types.ObjectId(adminIdQuery);
      } catch (e) {
        console.warn(`Invalid adminId provided for dashboard filter: ${adminIdQuery}`);
      }
    }
   
    // Add userId and role filter if provided
    if (userId) {
     
      if (role === 'tele_caller') {
        // For tele_caller role: check leads created by user OR assigned in LeadHistory
        // Get lead IDs from LeadHistory where user is assignedTo
        const assignedLeadIds = await LeadHistory.find({
          'assignedTo.user_id': userId
        }).distinct('leadId');
       
       
        // Convert string IDs to ObjectId for MongoDB matching
        const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
       
        // Filter leads by: created by user OR assigned in LeadHistory
        matchStage.$or = [
          { created_by: new mongoose.Types.ObjectId(userId) },    // Created by user
          { _id: { $in: assignedLeadObjectIds } }                // Assigned in LeadHistory
        ];
      } else {
        // For other roles: check only LeadHistory assignments
        const assignedLeadIds = await LeadHistory.find({
          'assignedTo.user_id': userId
        }).distinct('leadId');
       
       
        // Convert string IDs to ObjectId for MongoDB matching
        const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
       
        // Filter leads only by assignments in LeadHistory
        matchStage._id = { $in: assignedLeadObjectIds };
      }
     
    }
   
    const dashboardData = await Lead.aggregate([
      // Add a $match stage at the beginning to filter by location if provided
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $facet: {
          // 1️⃣ Lead Status Count
          leadStatusCounts: [
            ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
            {
              $group: {
                _id: "$lead_status",
                count: { $sum: 1 }
              }
            }
          ],
 
          // 2️⃣ Lead Stage Count
          leadStageCounts: [
            ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
            {
              $group: {
                _id: "$lead_stage",
                count: { $sum: 1 }
              }
            }
          ],
 
          // 3️⃣ Work Stage (Current Role)
          workStageCounts: [
            ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
            {
              $group: {
                _id: "$assignedTo.role",
                count: { $sum: 1 }
              }
            }
          ],
 
          // 4️⃣ Approved Leads
          approvedLeads: [
            ...(Object.keys(matchStage).length ? [{ $match: { ...matchStage, lead_stage: "Approved" } }] : [{ $match: { lead_stage: "Approved" } }]),
            { $count: "count" }
          ],
 
          // 5️⃣ Pending Leads
          pendingLeads: [
            ...(Object.keys(matchStage).length ?
              [{ $match: { ...matchStage, lead_stage: { $nin: ["Approved", "Purchased"] } } }] :
              [{ $match: { lead_stage: { $nin: ["Approved", "Purchased"] } } }]
            ),
            { $count: "count" }
          ],
 
          // 6️⃣ Purchased Leads
          purchasedLeads: [
            ...(Object.keys(matchStage).length ?
              [{ $match: { ...matchStage, lead_stage: "Purchased" } }] :
              [{ $match: { lead_stage: "Purchased" } }]
            ),
            { $count: "count" }
          ]
        }
      }
    ]);
 
    // Separate aggregation for calls since they're in a different collection
    let callsAggregation = {};

    try {
      const callMatchStage = {};

      // Add location filter if provided
      if (location) {
        callMatchStage.location = location;
      }

      // Add date range filter if provided (use callDate for calls)
      if (fromDate || toDate) {
        const dateFilter = {};
        if (fromDate) {
          dateFilter.$gte = new Date(fromDate);
        }
        if (toDate) {
          dateFilter.$lte = new Date(toDate + 'T23:59:59.999Z');
        }
        callMatchStage.callDate = dateFilter;
      }

      // Add userId filter if provided
      if (userId) {
        callMatchStage.$or = [
          { created_by: new mongoose.Types.ObjectId(userId) },
          { userId: userId }
        ];
      }

      // Add adminId filter for calls if provided
      if (adminIdQuery) {
        try {
          callMatchStage.admin_id = new mongoose.Types.ObjectId(adminIdQuery);
        } catch (e) {
          console.warn(`Invalid adminId for call filter: ${adminIdQuery}`);
        }
      }

      // Get total calls
      const totalCallsPipeline = Object.keys(callMatchStage).length > 0
        ? [{ $match: callMatchStage }, { $count: "count" }]
        : [{ $count: "count" }];

      const totalCallsResult = await Call.aggregate(totalCallsPipeline);

      // Get today's calls (only if no date range filter is applied)
      let todayCallsResult = [];
      if (!fromDate && !toDate) {
        const today = new Date();
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

        const todayCallsMatch = {
          ...callMatchStage,
          callDate: { $gte: todayStart, $lt: todayEnd }
        };

        todayCallsResult = await Call.aggregate([
          { $match: todayCallsMatch },
          { $count: "count" }
        ]);
      }

      // Get yesterday's calls (only if no date range filter is applied)
      let yesterdayCallsResult = [];
      if (!fromDate && !toDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
        const yesterdayEnd = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() + 1);

        const yesterdayCallsMatch = {
          ...callMatchStage,
          callDate: { $gte: yesterdayStart, $lt: yesterdayEnd }
        };

        yesterdayCallsResult = await Call.aggregate([
          { $match: yesterdayCallsMatch },
          { $count: "count" }
        ]);
      }

      callsAggregation = {
        totalCalls: totalCallsResult,
        todayCalls: todayCallsResult,
        yesterdayCalls: yesterdayCallsResult
      };

    } catch (callError) {
      console.error("Calls aggregation error:", callError);
      callsAggregation = {
        totalCalls: [],
        todayCalls: [],
        yesterdayCalls: []
      };
    }
 
    const result = dashboardData[0];
 
    // Convert arrays to key-value objects
    const formatCounts = (arr) =>
      arr.reduce((acc, item) => {
        acc[item._id || "UNKNOWN"] = item.count;
        return acc;
      }, {});
 
   
    // Create response message based on filters applied
    let responseMessage = "Dashboard data fetched successfully";
    if (userId) {
      responseMessage += ` (filtered for userId: ${userId}`;
      if (role) {
        responseMessage += `, role: ${role}`;
      }
      responseMessage += `)`;
    }
    if (adminIdQuery) {
      responseMessage += ` (filtered for adminId: ${adminIdQuery})`;
    }
    if (location) {
      responseMessage += ` (location: ${location})`;
    }
    if (fromDate || toDate) {
      responseMessage += ` (date range: ${fromDate || 'start'} to ${toDate || 'end'})`;
    }
   
    res.status(200).json({
      message: responseMessage,
      data: {
        leadStatusCounts: formatCounts(result.leadStatusCounts),
        leadStageCounts: formatCounts(result.leadStageCounts),
        workStageCounts: formatCounts(result.workStageCounts),
        totals: {
          approvedLeads: result.approvedLeads[0]?.count || 0,
          pendingLeads: result.pendingLeads[0]?.count || 0,
          purchasedLeads: result.purchasedLeads[0]?.count || 0,
          totalCalls: callsAggregation.totalCalls[0]?.count || 0,
          todayCalls: callsAggregation.todayCalls[0]?.count || 0,
          yesterdayCalls: callsAggregation.yesterdayCalls[0]?.count || 0
        },
        filters: {
          userId: userId || null,
          adminId: adminIdQuery || null,
          role: role || null,
          location: location || null,
          fromDate: fromDate || null,
          toDate: toDate || null
        }
      }
    });
  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({
      message: "Failed to fetch dashboard data",
      error: error.message
    });
  }
};
 
 
// 1. Lead Source Distribution API
export const getLeadSourceDistribution = async (req, res) => {
  try {
    const { location, fromDate, toDate, userId, role } = req.query;
    const adminIdQuery = req.query.adminId || req.query.admin_id;
    
    // Create base match stage
    let matchStage = {};
    
    // Add location filter if provided
    if (location) {
      matchStage.location = location;
    }
    
    // Add date range filter if provided
    if (fromDate || toDate) {
      const dateFilter = {};
      if (fromDate) {
        dateFilter.$gte = new Date(fromDate);
      }
      if (toDate) {
        dateFilter.$lte = new Date(toDate + 'T23:59:59.999Z');
      }
      matchStage.date = dateFilter;
    }

    // Add adminId filter if provided
    if (adminIdQuery) {
      try {
        matchStage.admin_id = new mongoose.Types.ObjectId(adminIdQuery);
      } catch (e) {
        console.warn(`Invalid adminId provided: ${adminIdQuery}`);
      }
    }
   
    // Add userId and role filter if provided
    if (userId) {
      if (role === 'tele_caller') {
        const assignedLeadIds = await LeadHistory.find({
          'assignedTo.user_id': userId
        }).distinct('leadId');
        
        const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
        
        matchStage.$or = [
          { created_by: new mongoose.Types.ObjectId(userId) },
          { _id: { $in: assignedLeadObjectIds } }
        ];
      } else {
        const assignedLeadIds = await LeadHistory.find({
          'assignedTo.user_id': userId
        }).distinct('leadId');
        
        const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
        
        matchStage._id = { $in: assignedLeadObjectIds };
      }
    }
    
    const sourceDistribution = await Lead.aggregate([
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: "$source",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          source: "$_id",
          count: 1,
          _id: 0
        }
      }
    ]);
    
    console.log("Lead Source Distribution Result:", sourceDistribution);
    console.log("Total leads count:", await Lead.countDocuments());
    
    res.status(200).json({
      message: "Lead source distribution fetched successfully",
      data: sourceDistribution
    });
  } catch (error) {
    console.error("Lead Source Distribution Error:", error);
    res.status(500).json({
      message: "Failed to fetch lead source distribution",
      error: error.message
    });
  }
};

// 2. Touch/Untouch/New Leads API
// export const getTouchStatusDistribution = async (req, res) => {
//   try {
//     const { location, fromDate, toDate, userId, role } = req.query;
//     const adminIdQuery = req.query.adminId || req.query.admin_id;
    
//     // Create base match stage for leads
//     let leadMatchStage = {};
    
//     // Add location filter if provided
//     if (location) {
//       leadMatchStage.location = location;
//     }
    
//     // Add adminId filter if provided
//     if (adminIdQuery) {
//       try {
//         leadMatchStage.admin_id = new mongoose.Types.ObjectId(adminIdQuery);
//       } catch (e) {
//         console.warn(`Invalid adminId provided: ${adminIdQuery}`);
//       }
//     }
   
//     // Add userId and role filter if provided
//     if (userId) {
//       if (role === 'tele_caller') {
//         const assignedLeadIds = await LeadHistory.find({
//           'assignedTo.user_id': userId
//         }).distinct('leadId');
        
//         const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
        
//         leadMatchStage.$or = [
//           { created_by: new mongoose.Types.ObjectId(userId) },
//           { _id: { $in: assignedLeadObjectIds } }
//         ];
//       } else {
//         const assignedLeadIds = await LeadHistory.find({
//           'assignedTo.user_id': userId
//         }).distinct('leadId');
        
//         const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
        
//         leadMatchStage._id = { $in: assignedLeadObjectIds };
//       }
//     }

//     // Get today's date range for new leads
//     const today = new Date();
//     const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
//     const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
//     // Get ALL leads for touch/untouch calculation (ignore date range, but respect other filters like location, userId, adminId)
//     let allLeadsForTouchUntouchMatch = { ...leadMatchStage };
//     // Remove date filter for touch/untouch calculation
//     delete allLeadsForTouchUntouchMatch.date;
    
//     const allLeadsForTouchUntouch = await Lead.find(allLeadsForTouchUntouchMatch).select('_id');
//     const allLeadIds = allLeadsForTouchUntouch.map(lead => lead._id);
    
//     console.log("DEBUG - All lead IDs count:", allLeadIds.length);
//     console.log("DEBUG - All lead IDs sample:", allLeadIds.slice(0, 5));
    
//     // Get today's new leads (with date filter)
//     const newLeadsMatch = { ...leadMatchStage, date: { $gte: todayStart, $lt: todayEnd } };
//     const newLeads = await Lead.find(newLeadsMatch).select('_id');
//     const newLeadsCount = newLeads.length;
    
//     // Get leads with calls today (touched leads) - ONLY filter by leadId and callDate, NOT by location/admin_id
//     const callsMatchStage = {
//       callDate: { $gte: todayStart, $lt: todayEnd }
//     };
    
//     // Only get calls for leads that are in our ALL leads scope
//     if (allLeadIds.length > 0) {
//       callsMatchStage.leadId = { $in: allLeadIds };
//     }
    
//     console.log("DEBUG - Calls match stage:", callsMatchStage);
    
//     const todayCalls = await Call.find(callsMatchStage).select('leadId');
//     console.log("DEBUG - Total calls found:", todayCalls.length);
//     console.log("DEBUG - Calls sample:", todayCalls.slice(0, 5));
    
//     // Get unique lead IDs (if 3 calls for 1 lead, still count as 1 touched lead)
//     const touchedLeadIds = [...new Set(todayCalls.map(call => call.leadId.toString()))];
//     console.log("DEBUG - Unique touched lead IDs:", touchedLeadIds);
    
//     // Calculate counts
//     const totalLeads = allLeadsForTouchUntouch.length;
//     const touchedLeadsCount = touchedLeadIds.length;
//     const untouchedLeadsCount = totalLeads - touchedLeadsCount; // All leads - touched leads
    
//     console.log("Touch Status Debug:");
//     console.log("Total leads (ALL):", totalLeads);
//     console.log("New leads today:", newLeadsCount);
//     console.log("Touched leads today:", touchedLeadsCount);
//     console.log("Untouched leads:", untouchedLeadsCount);
//     console.log("Total calls today:", todayCalls.length);
    
//     res.status(200).json({
//       message: "Touch status distribution fetched successfully",
//       data: {
//         touch: touchedLeadsCount,
//         untouch: untouchedLeadsCount,
//         newLeads: newLeadsCount,
//         total: totalLeads
//       }
//     });
//   } catch (error) {
//     console.error("Touch Status Distribution Error:", error);
//     res.status(500).json({
//       message: "Failed to fetch touch status distribution",
//       error: error.message
//     });
//   }
// };

export const getTouchStatusDistribution = async (req, res) => {
  try {
    const { location, userId, role } = req.query;
    const adminIdQuery = req.query.adminId || req.query.admin_id;

    // -------------------------------
    // 1. LEAD FILTER
    // -------------------------------
    let leadMatch = {};

    if (location) {
      leadMatch.location = location;
    }

    if (adminIdQuery) {
      try {
        leadMatch.admin_id = new mongoose.Types.ObjectId(adminIdQuery);
      } catch (e) {
        console.warn("Invalid adminId:", adminIdQuery);
      }
    }

    // -------------------------------
    // 2. USER FILTER
    // -------------------------------
    if (userId) {
      const assignedLeadIds = await LeadHistory.find({
        "assignedTo.user_id": userId,
      }).distinct("leadId");

      const assignedIds = assignedLeadIds.map(
        (id) => new mongoose.Types.ObjectId(id)
      );

      if (role === "tele_caller") {
        leadMatch.$or = [
          { created_by: new mongoose.Types.ObjectId(userId) },
          { _id: { $in: assignedIds } },
        ];
      } else {
        leadMatch._id = { $in: assignedIds };
      }
    }

    // -------------------------------
    // 3. TODAY DATE RANGE
    // -------------------------------
    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    const todayEnd = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + 1
    );

    // -------------------------------
    // 4. GET ALL LEADS
    // -------------------------------
    const allLeads = await Lead.find(leadMatch).select("_id");
    const totalLeads = allLeads.length;

    const allLeadIds = allLeads.map((l) => l._id.toString());

    // -------------------------------
    // 5. TODAY NEW LEADS
    // -------------------------------
    const newLeadsCount = await Lead.countDocuments({
      ...leadMatch,
      date: { $gte: todayStart, $lt: todayEnd },
    });

    // -------------------------------
    // 6. GET CALLS (TODAY)
    // -------------------------------
    const calls = await Call.find({
      createdAt: { $gte: todayStart, $lt: todayEnd },
    }).select("leadId");

    // -------------------------------
    // 7. STRICT TOUCH FILTER
    // -------------------------------
    const validTouchedSet = new Set();

    calls.forEach((call) => {
      const leadIdStr = String(call.leadId);

      // ONLY count if exists in lead table
      if (allLeadIds.includes(leadIdStr)) {
        validTouchedSet.add(leadIdStr);
      }
    });

    let touchedLeadsCount = validTouchedSet.size;

    // -------------------------------
    // 8. HARD SAFETY (IMPORTANT)
    // -------------------------------
    if (touchedLeadsCount > totalLeads) {
      console.error("⚠️ DATA ISSUE: touched > total, fixing...");
      touchedLeadsCount = totalLeads;
    }

    const untouchedLeadsCount = totalLeads - touchedLeadsCount;

    // -------------------------------
    // 9. DEBUG LOGS (CHECK ONCE)
    // -------------------------------
    console.log("------ DEBUG START ------");
    console.log("Total Leads:", totalLeads);
    console.log("All Lead IDs:", allLeadIds);
    console.log("Call Lead IDs:", calls.map(c => String(c.leadId)));
    console.log("Valid Touched:", [...validTouchedSet]);
    console.log("Final Touch:", touchedLeadsCount);
    console.log("Final Untouch:", untouchedLeadsCount);
    console.log("------ DEBUG END ------");

    // -------------------------------
    // 10. RESPONSE
    // -------------------------------
    return res.status(200).json({
      success: true,
      message: "Touch status distribution fetched successfullyyyy",
      data: {
        total: totalLeads,
        newLeads: newLeadsCount,
        touch: touchedLeadsCount,
        untouch: untouchedLeadsCount,
      },
    });

  } catch (error) {
    console.error("Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch touch status distribution",
      error: error.message,
    });
  }
};

// 3. User-based Lead Count API
export const getUserLeadDistribution = async (req, res) => {
  try {
    const { location, fromDate, toDate, userId, role } = req.query;
    const adminIdQuery = req.query.adminId || req.query.admin_id;
    
    // Create base match stage for leads
    let leadMatchStage = {};
    
    // Add location filter if provided
    if (location) {
      leadMatchStage.location = location;
    }
    
    // Add date range filter if provided
    if (fromDate || toDate) {
      const dateFilter = {};
      if (fromDate) {
        dateFilter.$gte = new Date(fromDate);
      }
      if (toDate) {
        dateFilter.$lte = new Date(toDate + 'T23:59:59.999Z');
      }
      leadMatchStage.date = dateFilter;
    }

    // Add adminId filter if provided
    if (adminIdQuery) {
      try {
        leadMatchStage.admin_id = new mongoose.Types.ObjectId(adminIdQuery);
      } catch (e) {
        console.warn(`Invalid adminId provided: ${adminIdQuery}`);
      }
    }
    
    // Get user lead distribution from LeadHistory
    console.log("Starting user distribution query...");
    console.log("Lead Match Stage:", leadMatchStage);
    
    // Get all LeadHistory records first to debug
    const allLeadHistory = await LeadHistory.find().limit(5);
    console.log("Sample LeadHistory records:", allLeadHistory);
    
    // Simplified query first - just get user assignments without lead filtering
    const simpleUserDistribution = await LeadHistory.aggregate([
      // Unwind the assignedTo array to get individual user assignments
      { $unwind: '$assignedTo' },
      
      // Group by user and count their leads
      {
        $group: {
          _id: '$assignedTo.user_id',
          name: { $first: '$assignedTo.name' },
          role: { $first: '$assignedTo.role' },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          user_id: "$_id",
          name: "$name",
          role: "$role",
          count: 1,
          _id: 0
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    console.log("Simple User Distribution Result:", simpleUserDistribution);
    
    // Now try the full query with lead filtering
    const userLeadDistribution = await LeadHistory.aggregate([
      // Lookup lead information
      {
        $lookup: {
          from: 'leads',
          localField: 'leadId',
          foreignField: '_id',
          as: 'lead'
        }
      },
      { $unwind: '$lead' },
      
      // Apply lead filters if any
      ...(Object.keys(leadMatchStage).length ? [{ $match: { 'lead': leadMatchStage } }] : []),
      
      // Unwind the assignedTo array to get individual user assignments
      { $unwind: '$assignedTo' },
      
      // Group by user and count their leads
      {
        $group: {
          _id: '$assignedTo.user_id',
          name: { $first: '$assignedTo.name' },
          role: { $first: '$assignedTo.role' },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          user_id: "$_id",
          name: "$name",
          role: "$role",
          count: 1,
          _id: 0
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    console.log("User Lead Distribution Result:", userLeadDistribution);
    console.log("Lead Match Stage:", leadMatchStage);
    
    // For now, return the simple result to test
    res.status(200).json({
      message: "User lead distribution fetched successfully",
      data: simpleUserDistribution
    });
  } catch (error) {
    console.error("User Lead Distribution Error:", error);
    res.status(500).json({
      message: "Failed to fetch user lead distribution",
      error: error.message
    });
  }
};