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
//       console.log(`Filtering dashboard data for userId: ${userId}`);
      
//       // Get lead IDs from LeadHistory where user is assignedTo
//       const assignedLeadIds = await LeadHistory.find({
//         'assignedTo.user_id': userId
//       }).distinct('leadId');
      
//       console.log('Assigned lead IDs from LeadHistory:', assignedLeadIds);
      
//       // Convert string IDs to ObjectId for MongoDB matching
//       const assignedLeadObjectIds = assignedLeadIds.map(id => new mongoose.Types.ObjectId(id));
      
//       // Filter leads by both: assigned in leads table OR assigned in LeadHistory OR created by user
//       matchStage.$or = [
//         { assignedTo: { $elemMatch: { user_id: userId } } },  // Old condition - direct in leads table
//         { _id: { $in: assignedLeadObjectIds } },              // New condition - from LeadHistory
//         { created_by: new mongoose.Types.ObjectId(userId) }    // New condition - created by user
//       ];
//       console.log('User filter matchStage:', JSON.stringify(matchStage, null, 2));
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
 
 