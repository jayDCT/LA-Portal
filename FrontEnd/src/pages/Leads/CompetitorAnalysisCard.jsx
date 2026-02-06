// Competitor Analysis Card Component
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

export function CompetitorAnalysisCard({ formData, viewMode, handleChange }) {
  return (
    <Card className="border-0 mt-4 shadow-md bg-white">
      <CardHeader>
        <CardTitle className="text-xl text-gray-800">Competitor Analysis</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Developer Name</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorDeveloperName || "-"}
            </div>
          ) : (
            <Input value={formData.competitorDeveloperName} onChange={(e) => handleChange("competitorDeveloperName", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Project Name</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorProjectName || "-"}
            </div>
          ) : (
            <Input value={formData.competitorProjectName} onChange={(e) => handleChange("competitorProjectName", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Product Type</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorProductType || "-"}
            </div>
          ) : (
            <Input value={formData.competitorProductType} onChange={(e) => handleChange("competitorProductType", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorLocation || "-"}
            </div>
          ) : (
            <Input value={formData.competitorLocation} onChange={(e) => handleChange("competitorLocation", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Plot / Unit Size</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorPlotSize || "-"}
            </div>
          ) : (
            <Input value={formData.competitorPlotSize} onChange={(e) => handleChange("competitorPlotSize", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Land Extent</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorLandExtent || "-"}
            </div>
          ) : (
            <Input value={formData.competitorLandExtent} onChange={(e) => handleChange("competitorLandExtent", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Price Range</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorPriceRange || "-"}
            </div>
          ) : (
            <Input value={formData.competitorPriceRange} onChange={(e) => handleChange("competitorPriceRange", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Approx Price</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorApproxPrice || "-"}
            </div>
          ) : (
            <Input value={formData.competitorApproxPrice} onChange={(e) => handleChange("competitorApproxPrice", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Approx Price Cent</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorApproxPriceCent || "-"}
            </div>
          ) : (
            <Input value={formData.competitorApproxPriceCent} onChange={(e) => handleChange("competitorApproxPriceCent", e.target.value)} />
          )}
        </div>
        <div className="space-y-2">
          <Label>Total Plots / Units</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorTotalUnits || "-"}
            </div>
          ) : (
            <Input value={formData.competitorTotalUnits} onChange={(e) => handleChange("competitorTotalUnits", e.target.value)} />
          )}
        </div>
        <div className="md:col-span-2 space-y-2">
          <Label>Key Amenities (comma separated)</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.competitorKeyAmenities || "-"}
            </div>
          ) : (
            <Input value={formData.competitorKeyAmenities} onChange={(e) => handleChange("competitorKeyAmenities", e.target.value)} />
          )}
        </div>
        <div className="md:col-span-3 space-y-2">
          <Label>USP / Positioning</Label>
          {viewMode ? (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[80px]">
              {formData.competitorUSP || "-"}
            </div>
          ) : (
            <Textarea value={formData.competitorUSP} onChange={(e) => handleChange("competitorUSP", e.target.value)} rows={2} />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
