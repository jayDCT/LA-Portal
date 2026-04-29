import mongoose from "mongoose";

const leadCounterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 }
});

const LeadCounter = mongoose.models.LeadCounter || mongoose.model('LeadCounter', leadCounterSchema);

const leadSchema = new mongoose.Schema({
  lead_id: {
    type: Number,
    unique: true
  },
  leadType: {
    type: String,
    default: "mediator"
  },

  contactNumber: {
    type: String,
    required: true
  },

  mediatorName: {
    type: String
  },

  mediatorId: {
    type: String
  },

  date: {
    type: Date,
    required: true
  },

  location: {
    type: String
  },

  landName: {
    type: String
  },

  sourceCategory: {
    type: String
  },

  source: {
    type: String
  },

  zone: {
    type: String
  },

  extent: {
    type: String
  },

  unit: {
    type: String,
    default: "Acre"
  },

  propertyType: {
    type: String
  },

  fsi: {
    type: String
  },

  asp: {
    type: String
  },

  revenue: {
    type: String
  },

  transactionType: {
    type: String,
    default: "JV"
  },

  rate: {
    type: String
  },

  builderShare: {
    type: String
  },

  refundable: {
    type: String
  },

  nonRefundable: {
    type: String
  },

  area: {
    type: mongoose.Schema.Types.Mixed
  },

  yield: {
    type: String
  },

  landmark: {
    type: String
  },

  frontage: {
    type: String
  },

  roadWidth: {
    type: String
  },

  sspde: {
    type: String,
    enum: ["Yes", "No"],
    default: "No"
  },

  remark: {
    type: String
  },

  ownerName: {
    type: String
  },
  
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  },

  lead_status: {
    type: String,
  },
  
  currentRole: [{
    user_id: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    }
  }],
  
  assignedTo: [{
    user_id: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    }
  }],
  
  lead_stage: {
    type: String,
    // default: "new"
  },

  lost_message: {
    type: String
  },

  lostleads_initial: {
    type: Boolean,
    default: false
  },

  created_at: {
    type: Date,
    default: Date.now
  },
  
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // ID of the admin user who created the lead (same as created_by)
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  updated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  updated_at: {
    type: Date
  },
  

  competitorAnalysis: [{
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId()
    },
    developerName: {
      type: String
    },
    projectName: {
      type: String
    },
    productType: {
      type: String
    },
    location: {
      type: String
    },
    plotUnitSize: {
      type: String
    },
    landExtent: {
      type: String
    },
    priceRange: {
      type: String
    },
    approxPrice: {
      type: String
    },
    approxPriceCent: {
      type: String
    },
    totalPlotsUnits: {
      type: String
    },
    keyAmenities: {
      type: [String]
    },
    uspPositioning: {
      type: String
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  checkListPage: [{
  landLocation: { type: String },
  landExtent: { type: String },
  landZone: { type: String },
  classificationOfLand: { type: String },
  googlePin: { type: String },
  approachRoadWidth: { type: String },
  ebLine: { type: String },
  soilType: { type: String },
  quarryCrusher: { type: String },
  sellingPrice: { type: String },
  guidelineValue: { type: String },
  locationSellingPrice: { type: String },
  marketingPrice: { type: String },

  // File paths
  fmbSketchPath: { type: String },
  pattaChittaPath: { type: String },
  otherDocumentation: [{ type: String }],

  roadWidth: { type: String },
  govtLandAcquisition: { type: String },
  railwayTrackNoc: { type: String },
  bankIssues: { type: String },
  dumpyardQuarryCheck: { type: String },
  waterbodyNearby: { type: String },
  nearbyHtLine: { type: String },
  templeLand: { type: String },
  futureGovtProjects: { type: String },
  airportExpansion: { type: String },
  roadExpansion: { type: String },
  school: { type: String },
  malls: { type: String },
  itParks: { type: String },
  hospitals: { type: String },
  farmLand: { type: String },
  totalSaleableArea: { type: String },
  landCleaning: { type: String },
  subDivision: { type: String },
  soilTest: { type: String },
  waterList: { type: String },
  ownerName: { type: String },
  consultantName: { type: String },
  notes: { type: String },

  projects: { type: String },
  googleLocation: { type: String }
}],
  // Yield values: array of objects (OSR, TNEB, Local Body calculations) – legacy
  yields: [{
    type: { type: String, required: true },
    siteArea: { type: String },
    manualRoadArea: { type: String },
    percentage: { type: String },
    calculatedRoadArea: { type: String },
    calculatedYield: { type: String },
    calculatedBy: { type: String },
    timestamp: { type: Date, default: Date.now },
    
    // Additional fields for comprehensive yield calculation
    areaValue: { type: String },
    areaUnit: { type: String },
    channel: { type: mongoose.Schema.Types.Mixed },
    gasLine: { type: mongoose.Schema.Types.Mixed },
    htTowerLine: { type: mongoose.Schema.Types.Mixed },
    river: { type: mongoose.Schema.Types.Mixed },
    lake: { type: mongoose.Schema.Types.Mixed },
    railwayBoundary: { type: mongoose.Schema.Types.Mixed },
    burialGround: { type: mongoose.Schema.Types.Mixed },
    highway: { type: mongoose.Schema.Types.Mixed },
    roadArea: { type: mongoose.Schema.Types.Mixed },
    osr: { type: mongoose.Schema.Types.Mixed },
    tneb: { type: mongoose.Schema.Types.Mixed },
    localBody: { type: mongoose.Schema.Types.Mixed },
    yieldCalculation: { type: mongoose.Schema.Types.Mixed }
  }],
  
  yieldCalculation: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  
  finalReport: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  
  finalReportInput: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  
  callDate: {
    type: String
  },
  
  callTime: {
    type: String
  },
  
  note: {
    type: String
  },
  
  // Lision stage fields
  lision_stage: {
    type: String
  },
  
  lision_message: {
    type: String
  }
});

// Pre-save hook to auto-increment lead_id
leadSchema.pre('save', async function() {
  if (this.isNew) {
    try {
      const counter = await LeadCounter.findOneAndUpdate(
        { _id: 'lead_id' },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.lead_id = counter.seq;
    } catch (error) {
      // If there's an error, we'll just log it and continue
      // The save will fail if lead_id is required but not set
      console.error('Error incrementing lead counter:', error);
    }
  }
});

const Lead = mongoose.model("Lead", leadSchema);

export default Lead;


