import React, { createContext, useContext, useState, useCallback } from 'react';

/**
 * Convert area into cents
 * cents      -> same
 * acres      -> acres * 100
 * hectare    -> hectare * 247.105
 */
function convertAreaToCents({ value, unit }) {
  if (!value || value <= 0) return 0;

  switch (unit) {
    case "cents":
      return value;
    case "acres":
      return value * 100;
    case "hectare":
      return value * 247.105;
    default:
      throw new Error("Invalid area unit");
  }
}

/**
 * (width + inBetween + nearBoundary) * length
 * Used for Channel, Gas Line, HT Tower Line
 */
function linearDeduction({
  width = 0,
  length = 0,
  manualLength = 0,
  inBetweenSite = 0,
  nearBySiteBoundary = 0,
  inBetween = 0,
  nearBoundary = 0
}) {
  const w = width || 0;
  const len = manualLength || length || 0;
  const inBet = inBetweenSite || inBetween || 0;
  const near = nearBySiteBoundary || nearBoundary || 0;
  return (w + inBet + near) * len;
}

/**
 * nearBoundary * length
 * Used for River, Lake, Railway, Burial, Highway
 */
function boundaryDeduction({
  length = 0,
  nearBySiteBoundary = 0,
  nearBoundary = 0
}) {
  const len = length || 0;
  const near = nearBySiteBoundary || nearBoundary || 0;
  return near * len;
}

/**
 * (siteArea - manualRoadArea) * percentage
 * Used for OSR, TNEB, Local Body
 */
function percentageDeduction({
  siteArea = 0,
  manualRoadArea = 0,
  percentage = 0
}) {
  return Math.max(0, (siteArea - manualRoadArea) * (percentage / 100));
}

/**
 * Convert sq.meters to cents
 * Formula: (sq.m * 10.764) / 435.6
 */
function sqMeterToCents(value = 0) {
  return (value * 10.764) / 435.6;
}

/**
 * OSR applicable only for:
 * 9995.74 sq.m OR 2.47 acres OR 1 hectare
 * ≈ 247 cents
 */
function isOSREligible(areaCents) {
  return areaCents > 247.11;
}

function calculateYield(yieldData) {
  // Step 1: Convert area to cents
  const totalAreaCents = convertAreaToCents(yieldData.area);

  // Step 2: Deduction 1–3 (Linear)
  const deduction1 = linearDeduction(yieldData.channel);
  const deduction2 = linearDeduction(yieldData.gasLine);
  const deduction3 = linearDeduction(yieldData.htTowerLine);

  // Step 3: Deduction 4–8 (Boundary)
  const deduction4 = boundaryDeduction(yieldData.river);
  const deduction5 = boundaryDeduction(yieldData.lake);
  const deduction6 = boundaryDeduction(yieldData.railwayBoundary);
  const deduction7 = boundaryDeduction(yieldData.burialGround);
  const deduction8 = boundaryDeduction(yieldData.highway);

  // Step 4: Deduction 9 (Road Area) - manual road area is already in cents
  const deduction9 = yieldData.roadArea?.manualRoadArea || 0;

  // Step 5: Deduction 10 (OSR – conditional)
  const deduction10 =
    yieldData.osr && isOSREligible(totalAreaCents)
      ? percentageDeduction({ ...yieldData.osr, siteArea: totalAreaCents })
      : 0;

  // Step 6: Deduction 11 & 12
  const deduction11 = yieldData.tneb ? percentageDeduction({ ...yieldData.tneb, siteArea: totalAreaCents }) : 0;
  const deduction12 = yieldData.localBody ? percentageDeduction({ ...yieldData.localBody, siteArea: totalAreaCents }) : 0;

  // Step 7: Convert linear/boundary deductions to cents
  const d1_c = sqMeterToCents(deduction1);
  const d2_c = sqMeterToCents(deduction2);
  const d3_c = sqMeterToCents(deduction3);
  const d4_c = sqMeterToCents(deduction4);
  const d5_c = sqMeterToCents(deduction5);
  const d6_c = sqMeterToCents(deduction6);
  const d7_c = sqMeterToCents(deduction7);
  const d8_c = sqMeterToCents(deduction8);

  // Step 8: Total deductions in cents (matching backend logic)
  const totalDeductionCents = d1_c + d2_c + d3_c + d4_c + d5_c + d6_c + d7_c + d8_c + deduction9 + deduction10 + deduction11 + deduction12;

  // Step 9: Yield calculation (matching backend logic)
  const yieldArea = Math.max(0, totalAreaCents - totalDeductionCents);
  const yieldPercentage = totalAreaCents > 0 ? yieldArea / totalAreaCents : 0;

  return {
    totalAreaCents: Number(totalAreaCents.toFixed(4)),
    osrApplied: isOSREligible(totalAreaCents),
    totalDeductionSqMeter: Number((deduction1 + deduction2 + deduction3 + deduction4 + deduction5 + deduction6 + deduction7 + deduction8).toFixed(4)),
    totalDeductionCents: Number(totalDeductionCents.toFixed(4)),
    yieldArea: Number(yieldArea.toFixed(4)),
    yieldPercentage: Number(yieldPercentage.toFixed(4))
  };
}

// Create context
const YieldContext = createContext();

// Initial yield data structure
const initialYieldData = {
  area: { value: '', unit: 'cents' },
  channel: { width: 0, length: 0, inBetween: 0, nearBoundary: 0 },
  gasLine: { width: 0, length: 0, inBetween: 0, nearBoundary: 0 },
  htTowerLine: { width: 0, length: 0, inBetween: 0, nearBoundary: 0 },
  river: { length: 0, nearBoundary: 0 },
  lake: { length: 0, nearBoundary: 0 },
  railwayBoundary: { length: 0, nearBoundary: 0 },
  burialGround: { length: 0, nearBoundary: 0 },
  highway: { length: 0, nearBoundary: 0 },
  roadArea: { siteArea: 0, manualRoadArea: 0 },
  osr: { siteArea: 0, manualRoadArea: 0, percentage: 0 },
  tneb: { siteArea: 0, manualRoadArea: 0, percentage: 0 },
  localBody: { siteArea: 0, manualRoadArea: 0, percentage: 0 }
};

// Provider component
export function YieldProvider({ children }) {
  const [yieldData, setYieldData] = useState(initialYieldData);
  const [yieldResult, setYieldResult] = useState(null);

  const updateYieldData = useCallback((field, value) => {
    setYieldData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const updateNestedYieldData = useCallback((parentField, childField, value) => {
    setYieldData(prev => ({
      ...prev,
      [parentField]: {
        ...prev[parentField],
        [childField]: value
      }
    }));
  }, []);

  const calculateYieldPercentage = useCallback((currentYieldData) => {
    console.log('🚀 YieldContext: calculateYieldPercentage called');
    console.log('🚀 YieldContext: Current yieldData for calculation:', currentYieldData);
    
    try {
      const result = calculateYield(currentYieldData);
      console.log('✅ YieldContext: Calculation successful:', result);
      setYieldResult(result);
      return result;
    } catch (error) {
      console.error('❌ YieldContext: Error calculating yield:', error);
      return null;
    }
  }, []);

  const resetYieldData = useCallback(() => {
    setYieldData(initialYieldData);
    setYieldResult(null);
  }, []);

  const value = {
    yieldData,
    yieldResult,
    updateYieldData,
    updateNestedYieldData,
    calculateYieldPercentage,
    resetYieldData
  };

  return (
    <YieldContext.Provider value={value}>
      {children}
    </YieldContext.Provider>
  );
}

// Hook to use the context
export function useYield() {
  const context = useContext(YieldContext);
  if (!context) {
    throw new Error('useYield must be used within a YieldProvider');
  }
  return context;
}

export { calculateYield, convertAreaToCents, isOSREligible };
