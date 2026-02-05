// Yield Input Fields Component
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

export function YieldInputFields({ formData, viewMode, yieldResult, handleChange, handleCalculateYield }) {
  return (
    <div className="space-y-6 border-t pt-2">
      <Label className="text-md font-medium text-blue-800">Yield Calculation Fields</Label>

      {/* Site Area */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Site Area</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Value</Label>
            <Input
              type="number"
              value={formData.areaValue || ""}
              onChange={(e) => handleChange("areaValue", e.target.value)}
              placeholder="Area value"
              disabled={viewMode}
              className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}
            />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Unit</Label>
            <Select
              value={formData.areaUnit || "hectare"}
              onValueChange={(value) => handleChange("areaUnit", value)}
              disabled={viewMode}
            >
              <SelectTrigger className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="hectare">Hectare</SelectItem>
                <SelectItem value="acres">Acres</SelectItem>
                <SelectItem value="cents">Cents</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Channel */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Channel</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Width (meters)</Label>
            <Input type="number" value={formData.channelWidth || ""} onChange={(e) => handleChange("channelWidth", e.target.value)} placeholder="Width in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Manual Length (meters)</Label>
            <Input type="number" value={formData.channelLength || ""} onChange={(e) => handleChange("channelLength", e.target.value)} placeholder="Manual length in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">In Between Site (meters)</Label>
            <Input type="number" value={formData.channelInBetween || ""} onChange={(e) => handleChange("channelInBetween", e.target.value)} placeholder="In between site in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.channelNearBoundary || ""} onChange={(e) => handleChange("channelNearBoundary", e.target.value)} placeholder="Nearby boundary in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      {/* Gas Line */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Gas Line</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Width (meters)</Label>
            <Input type="number" value={formData.gasLineWidth || ""} onChange={(e) => handleChange("gasLineWidth", e.target.value)} placeholder="Width in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Length (meters)</Label>
            <Input type="number" value={formData.gasLineLength || ""} onChange={(e) => handleChange("gasLineLength", e.target.value)} placeholder="Length in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">In Between Site (meters)</Label>
            <Input type="number" value={formData.gasLineInBetween || ""} onChange={(e) => handleChange("gasLineInBetween", e.target.value)} placeholder="In between site in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.gasLineNearBoundary || ""} onChange={(e) => handleChange("gasLineNearBoundary", e.target.value)} placeholder="Nearby boundary in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      {/* HT Tower Line */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">HT Tower Line</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Width (meters)</Label>
            <Input type="number" value={formData.htTowerLineWidth || ""} onChange={(e) => handleChange("htTowerLineWidth", e.target.value)} placeholder="Width in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Manual Length (meters)</Label>
            <Input type="number" value={formData.htTowerLineLength || ""} onChange={(e) => handleChange("htTowerLineLength", e.target.value)} placeholder="Manual length in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">In Between Site (meters)</Label>
            <Input type="number" value={formData.htTowerLineInBetween || ""} onChange={(e) => handleChange("htTowerLineInBetween", e.target.value)} placeholder="In between site in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.htTowerLineNearBoundary || ""} onChange={(e) => handleChange("htTowerLineNearBoundary", e.target.value)} placeholder="Nearby boundary in meters" disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      {/* River, Lake, Railway, Burial, Highway - Simplified */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">River</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Length (meters)</Label>
            <Input type="number" value={formData.riverLength || ""} onChange={(e) => handleChange("riverLength", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.riverNearBoundary || ""} onChange={(e) => handleChange("riverNearBoundary", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Lake</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Length (meters)</Label>
            <Input type="number" value={formData.lakeLength || ""} onChange={(e) => handleChange("lakeLength", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.lakeNearBoundary || ""} onChange={(e) => handleChange("lakeNearBoundary", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Railway Boundary</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Length (meters)</Label>
            <Input type="number" value={formData.railwayBoundaryLength || ""} onChange={(e) => handleChange("railwayBoundaryLength", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.railwayBoundaryNearBoundary || ""} onChange={(e) => handleChange("railwayBoundaryNearBoundary", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Burial Ground</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Length (meters)</Label>
            <Input type="number" value={formData.burialGroundLength || ""} onChange={(e) => handleChange("burialGroundLength", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.burialGroundNearBoundary || ""} onChange={(e) => handleChange("burialGroundNearBoundary", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">State / National Highway</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Length (meters)</Label>
            <Input type="number" value={formData.highwayLength || ""} onChange={(e) => handleChange("highwayLength", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Site Boundary (meters)</Label>
            <Input type="number" value={formData.highwayNearBoundary || ""} onChange={(e) => handleChange("highwayNearBoundary", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      {/* Road Area, OSR, TNEB, Local Body */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Road Area</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Manual Road Area (cents)</Label>
            <Input type="number" value={formData.manualRoadArea || ""} onChange={(e) => handleChange("manualRoadArea", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">OSR</Label>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Manual Road Area</Label>
            <Input type="number" value={formData.osrManualRoadArea || ""} onChange={(e) => handleChange("osrManualRoadArea", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Percentage(%)</Label>
            <Input type="number" value={formData.osrPercentage || "10"} readOnly className="bg-gray-100 cursor-not-allowed" />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">TNEB</Label>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Manual Road Area</Label>
            <Input type="number" value={formData.tnebManualRoadArea || ""} onChange={(e) => handleChange("tnebManualRoadArea", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Percentage(%)</Label>
            <Input type="number" value={formData.tnebPercentage || "0.5"} readOnly className="bg-gray-100 cursor-not-allowed" />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Local Body Deduction</Label>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Manual Road Area</Label>
            <Input type="number" value={formData.localBodyManualRoadArea || ""} onChange={(e) => handleChange("localBodyManualRoadArea", e.target.value)} disabled={viewMode} className={viewMode ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"} />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Percentage(%)</Label>
            <Input type="number" value={formData.localBodyPercentage || "0.5"} readOnly className="bg-gray-100 cursor-not-allowed" />
          </div>
        </div>
      </div>

      {/* Yield Results */}
      {yieldResult && yieldResult.yieldArea !== undefined && !viewMode && (
        <div className="space-y-3 p-4 bg-green-50 border border-green-200 rounded-md">
          <Label className="text-sm font-medium text-green-800">Yield Calculation Results</Label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-green-600">Yield Area (cents)</Label>
              <div className="p-2 bg-white border border-green-300 rounded text-sm font-medium text-green-800">
                {yieldResult.yieldArea ? yieldResult.yieldArea.toFixed(2) : "0.00"}
              </div>
            </div>
            <div>
              <Label className="text-xs text-green-600">Yield Percentage (%)</Label>
              <div className="p-2 bg-white border border-green-300 rounded text-sm font-medium text-green-800">
                {yieldResult.yieldPercentage ? (yieldResult.yieldPercentage * 100).toFixed(2) : "0.00"}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Calculate Button */}
      {!viewMode && (
        <div>
          <Button
            onClick={handleCalculateYield}
            variant="outline"
            size="sm"
            className="w-full bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
          >
            Calculate Yield
          </Button>
        </div>
      )}
    </div>
  )
}
