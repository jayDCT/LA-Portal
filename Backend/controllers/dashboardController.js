import Lead from "../models/Lead.js";

export const getDashboardStats = async (req, res) => {
  try {
    const { location, fromDate, toDate } = req.query;
    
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
                _id: "$currentRole.role",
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

    const result = dashboardData[0];

    // Convert arrays to key-value objects
    const formatCounts = (arr) =>
      arr.reduce((acc, item) => {
        acc[item._id || "UNKNOWN"] = item.count;
        return acc;
      }, {});

      console.log("approvedLeads",result.approvedLeads)
    res.status(200).json({
      message: "Dashboard data fetched successfully",
      data: {
        leadStatusCounts: formatCounts(result.leadStatusCounts),
        leadStageCounts: formatCounts(result.leadStageCounts),
        workStageCounts: formatCounts(result.workStageCounts),
        totals: {
          approvedLeads: result.approvedLeads[0]?.count || 0,
          pendingLeads: result.pendingLeads[0]?.count || 0,
          purchasedLeads: result.purchasedLeads[0]?.count || 0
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
