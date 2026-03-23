// Competitor Analysis Card Component (supports multiple cards with add / cancel)
import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { leadsAPI } from "@/services/api"
import toast from "react-hot-toast"

const emptyCompetitor = {
  developerName: "",
  projectName: "",
  productType: "",
  location: "",
  plotUnitSize: "",
  landExtent: "",
  priceRange: "",
  approxPrice: "",
  approxPriceCent: "",
  totalPlotsUnits: "",
  keyAmenities: "",
  uspPositioning: "",
}

export function CompetitorAnalysisCard({ formData, viewMode, handleChange, leadId }) {
  console.log('🎯 CompetitorAnalysisCard render:', {
    formData,
    competitorAnalysis: formData.competitorAnalysis,
    competitorAnalysisType: typeof formData.competitorAnalysis,
    competitorAnalysisLength: formData.competitorAnalysis?.length,
    viewMode,
    leadId
  })
  
  const [competitors, setCompetitors] = useState([emptyCompetitor])
  const [isInitializing, setIsInitializing] = useState(true)
  const isUpdatingParent = useRef(false)
  const prevLeadIdRef = useRef(leadId)

  // Helper to build competitors from formData
  const buildCompetitorsFromFormData = () => {
    if (Array.isArray(formData.competitorAnalysis) && formData.competitorAnalysis.length > 0) {
      return formData.competitorAnalysis.map((c) => ({
        developerName: c.developerName || "",
        projectName: c.projectName || "",
        productType: c.productType || "",
        location: c.location || "",
        plotUnitSize: c.plotUnitSize || "",
        landExtent: c.landExtent || "",
        priceRange: c.priceRange || "",
        approxPrice: c.approxPrice || "",
        approxPriceCent: c.approxPriceCent || "",
        totalPlotsUnits: c.totalPlotsUnits || "",
        keyAmenities: Array.isArray(c.keyAmenities) ? c.keyAmenities.join(", ") : (c.keyAmenities || ""),
        uspPositioning: c.uspPositioning || "",
      }))
    }
    if (
      formData.competitorDeveloperName ||
      formData.competitorProjectName ||
      formData.competitorProductType ||
      formData.competitorLocation
    ) {
      return [{
        developerName: formData.competitorDeveloperName || "",
        projectName: formData.competitorProjectName || "",
        productType: formData.competitorProductType || "",
        location: formData.competitorLocation || "",
        plotUnitSize: formData.competitorPlotSize || "",
        landExtent: formData.competitorLandExtent || "",
        priceRange: formData.competitorPriceRange || "",
        approxPrice: formData.competitorApproxPrice || "",
        approxPriceCent: formData.competitorApproxPriceCent || "",
        totalPlotsUnits: formData.competitorTotalUnits || "",
        keyAmenities: formData.competitorKeyAmenities || "",
        uspPositioning: formData.competitorUSP || "",
      }]
    }
    return [emptyCompetitor]
  }

  // Initialize from formData - sync when formData.competitorAnalysis arrives (fixes edit mode race)
  useEffect(() => {
    console.log('🔄 Initialization useEffect triggered:', {
      isInitializing,
      competitorAnalysis: formData.competitorAnalysis,
      isArray: Array.isArray(formData.competitorAnalysis),
      length: formData.competitorAnalysis?.length,
      hasData: !!(formData.competitorAnalysis && formData.competitorAnalysis.length > 0)
    })
    
    let newCompetitors = [emptyCompetitor]
    
    if (Array.isArray(formData.competitorAnalysis) && formData.competitorAnalysis.length > 0) {
      // In edit mode, show existing API data but allow editing
      // Map ALL competitors from the array, not just the first one
      newCompetitors = formData.competitorAnalysis.map((c, index) => {
        const mapped = {
          developerName: c.developerName || "",
          projectName: c.projectName || "",
          productType: c.productType || "",
          location: c.location || "",
          plotUnitSize: c.plotUnitSize || "",
          landExtent: c.landExtent || "",
          priceRange: c.priceRange || "",
          approxPrice: c.approxPrice || "",
          approxPriceCent: c.approxPriceCent || "",
          totalPlotsUnits: c.totalPlotsUnits || "",
          keyAmenities: Array.isArray(c.keyAmenities) ? c.keyAmenities.join(", ") : (c.keyAmenities || ""),
          uspPositioning: c.uspPositioning || "",
        }
        console.log(`🔄 Mapping competitor ${index}:`, {
          original: c,
          mapped
        })
        return mapped
      })
      console.log('🔄 Initialized competitors from API data:', {
        apiData: formData.competitorAnalysis,
        mappedCompetitors: newCompetitors,
        count: newCompetitors.length
      })
    } else if (
      formData.competitorDeveloperName ||
      formData.competitorProjectName ||
      formData.competitorProductType ||
      formData.competitorLocation
    ) {
      // Handle legacy single field format
      newCompetitors = [{
        developerName: formData.competitorDeveloperName || "",
        projectName: formData.competitorProjectName || "",
        productType: formData.competitorProductType || "",
        location: formData.competitorLocation || "",
        plotUnitSize: formData.competitorPlotSize || "",
        landExtent: formData.competitorLandExtent || "",
        priceRange: formData.competitorPriceRange || "",
        approxPrice: formData.competitorApproxPrice || "",
        approxPriceCent: formData.competitorApproxPriceCent || "",
        totalPlotsUnits: formData.competitorTotalUnits || "",
        keyAmenities: formData.competitorKeyAmenities || "",
        uspPositioning: formData.competitorUSP || "",
      }]
      console.log('🔄 Initialized competitors from legacy fields:', {
        legacyFields: {
          competitorDeveloperName: formData.competitorDeveloperName,
          competitorProjectName: formData.competitorProjectName,
          competitorProductType: formData.competitorProductType,
          competitorLocation: formData.competitorLocation
        },
        mappedCompetitors: newCompetitors
      })
    } else {
      console.log('🔄 Initializing with empty competitor')
    }
    
    console.log('🔄 Setting competitors state:', newCompetitors)
    setCompetitors(newCompetitors)
    setIsInitializing(false)
  }, [formData.competitorAnalysis, formData.competitorDeveloperName, formData.competitorProjectName, formData.competitorProductType, formData.competitorLocation]) // Remove isInitializing dependency to allow re-initialization when data changes

  // Push competitors back into parent form (as competitorAnalysis array) - only when not in viewMode and not initializing
  useEffect(() => {
    if (viewMode || isInitializing || isUpdatingParent.current) return

    const competitorAnalysis = competitors
      .map((c) => ({
        developerName: c.developerName,
        projectName: c.projectName,
        productType: c.productType,
        location: c.location,
        plotUnitSize: c.plotUnitSize,
        landExtent: c.landExtent,
        priceRange: c.priceRange,
        approxPrice: c.approxPrice,
        approxPriceCent: c.approxPriceCent,
        totalPlotsUnits: c.totalPlotsUnits,
        keyAmenities: c.keyAmenities
          ? c.keyAmenities.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        uspPositioning: c.uspPositioning,
      }))
      .filter((c) => Object.values(c).some((v) => {
        if (Array.isArray(v)) return v.length > 0
        return (v ?? "").toString().trim() !== ""
      }))

    // Compare with current formData to avoid unnecessary updates
    const currentAnalysis = formData.competitorAnalysis || []
    const hasChanged = JSON.stringify(competitorAnalysis) !== JSON.stringify(currentAnalysis)
    
    console.log('🔍 CompetitorAnalysis Debug:', {
      competitors,
      competitorAnalysis,
      currentAnalysis,
      hasChanged,
      formDataKeys: Object.keys(formData),
      competitorAnalysisInFormData: formData.competitorAnalysis
    })
    
    if (hasChanged) {
      console.log('📤 CompetitorAnalysis useEffect triggered - updating parent form:', {
        competitorAnalysis,
        currentAnalysis,
        hasChanged
      })
      isUpdatingParent.current = true
      handleChange("competitorAnalysis", competitorAnalysis)
      setTimeout(() => {
        isUpdatingParent.current = false
      }, 0)
    }
  }, [competitors, viewMode, isInitializing, handleChange])

  const addCompetitor = () => {
    console.log('addCompetitor called - current competitors:', competitors)
    setCompetitors((prev) => {
      const newCompetitors = [...prev, emptyCompetitor]
      console.log('addCompetitor - new competitors array:', newCompetitors)
      return newCompetitors
    })
  }

  const deleteCompetitorAnalysis = async (index) => {
    try {
      console.log('deleteCompetitorAnalysis called with index:', index)
      
      const existingCompetitor = formData.competitorAnalysis && formData.competitorAnalysis[index]
      
      console.log('deleteCompetitorAnalysis data:', {
        existingCompetitor,
        leadId,
        index
      })
      
      if (leadId && existingCompetitor) {
        // Use index as analysisId for existing records, or _id if available
        let analysisId = existingCompetitor._id ? existingCompetitor._id.toString() : index.toString()
        
        console.log('Making API call to delete competitor analysis:', {
          leadId,
          analysisId,
          method: existingCompetitor._id ? 'by _id' : 'by index'
        })
        
        // Call API to delete from database
        await leadsAPI.deleteCompetitorAnalysis(leadId, analysisId)
        toast.success('Competitor analysis deleted successfully')
        
        // Update parent form data to reflect the deletion
        const updatedAnalysis = formData.competitorAnalysis.filter((_, i) => i !== index)
        handleChange("competitorAnalysis", updatedAnalysis)
        console.log('Successfully deleted and updated parent form')
      }
      
      // Always remove from local state
      setCompetitors((prev) => {
        const next = prev.filter((_, i) => i !== index)
        return next.length > 0 ? next : [emptyCompetitor]
      })
    } catch (error) {
      console.error('Error deleting competitor analysis:', error)
      toast.error(error.message || 'Failed to delete competitor analysis')
    }
  }

  const removeCompetitor = (index) => {
    const competitorToDelete = competitors[index]
    const existingCompetitor = formData.competitorAnalysis && formData.competitorAnalysis[index]
    
    console.log('removeCompetitor called:', {
      index,
      competitorToDelete,
      existingCompetitor,
      leadId,
      competitorAnalysisKeys: existingCompetitor ? Object.keys(existingCompetitor) : 'none',
      hasIdField: existingCompetitor ? '_id' in existingCompetitor : false,
      idValue: existingCompetitor ? existingCompetitor._id : 'not found'
    })
    
    // Always call deleteCompetitorAnalysis - it will handle both existing and new records
    if (leadId && existingCompetitor) {
      console.log('Calling deleteCompetitorAnalysis for record at index:', index)
      deleteCompetitorAnalysis(index)
    } else {
      // For completely new records (not in formData), just remove from local state
      console.log('Removing new record from local state only')
      setCompetitors((prev) => {
        const next = prev.filter((_, i) => i !== index)
        return next.length > 0 ? next : [emptyCompetitor]
      })
    }
  }

  const updateCompetitor = (index, key, value) => {
    console.log('📝 updateCompetitor called:', { index, key, value })
    setCompetitors((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [key]: value }
      console.log('📝 updateCompetitor - updated competitors:', next)
      return next
    })
  }

  // View-only mode: just render data, no add/cancel
  if (viewMode) {
    const list =
      Array.isArray(formData.competitorAnalysis) && formData.competitorAnalysis.length > 0
        ? formData.competitorAnalysis
        : competitors

    console.log('👁️ View mode rendering:', {
      competitorAnalysis: formData.competitorAnalysis,
      competitors,
      list,
      listLength: list.length
    })

    return (
      <Card className="border-0 mt-4 shadow-md bg-white">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">Competitor Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {list.length === 0 && (
            <div className="text-gray-500 text-sm">No competitor analysis added.</div>
          )}
          {list.map((c, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 bg-gray-50/50 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="space-y-2">
                <Label>Developer Name</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.developerName || formData.competitorDeveloperName || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Project Name</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.projectName || formData.competitorProjectName || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Product Type</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.productType || formData.competitorProductType || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.location || formData.competitorLocation || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Plot / Unit Size</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.plotUnitSize || formData.competitorPlotSize || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Land Extent</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.landExtent || formData.competitorLandExtent || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Price Range</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.priceRange || formData.competitorPriceRange || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Approx Price</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.approxPrice || formData.competitorApproxPrice || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Approx Price Cent</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.approxPriceCent || formData.competitorApproxPriceCent || "-"}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Total Plots / Units</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {c.totalPlotsUnits || formData.competitorTotalUnits || "-"}
                </div>
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Key Amenities (comma separated)</Label>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {Array.isArray(c.keyAmenities)
                    ? c.keyAmenities.join(", ")
                    : c.keyAmenities || formData.competitorKeyAmenities || "-"}
                </div>
              </div>
              <div className="md:col-span-3 space-y-2">
                <Label>USP / Positioning</Label>
                <div className="p-3 bg-white border border-gray-200 rounded-md text-gray-800 min-h-[80px]">
                  {c.uspPositioning || formData.competitorUSP || "-"}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  // Editable mode with Add / Cancel
  console.log('✏️ Edit mode rendering:', {
    competitors,
    competitorsLength: competitors.length,
    viewMode,
    leadId
  })

  return (
    <Card className="border-0 mt-4 shadow-md bg-white">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-xl text-gray-800">Competitor Analysis</CardTitle>
        {!leadId && (
          <Button type="button" variant="outline" size="sm" onClick={addCompetitor}>
            + Add Competitor
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {competitors.map((comp, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-lg p-4 bg-gray-50/50 space-y-4"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-gray-700">
                Competitor {index + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeCompetitor(index)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                Cancel
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Developer Name</Label>
                <Input
                  value={comp.developerName}
                  onChange={(e) => updateCompetitor(index, "developerName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Project Name</Label>
                <Input
                  value={comp.projectName}
                  onChange={(e) => updateCompetitor(index, "projectName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Product Type</Label>
                <Input
                  value={comp.productType}
                  onChange={(e) => updateCompetitor(index, "productType", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  value={comp.location}
                  onChange={(e) => updateCompetitor(index, "location", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Plot / Unit Size</Label>
                <Input
                  value={comp.plotUnitSize}
                  onChange={(e) => updateCompetitor(index, "plotUnitSize", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Land Extent</Label>
                <Input
                  value={comp.landExtent}
                  onChange={(e) => updateCompetitor(index, "landExtent", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Price Range</Label>
                <Input
                  value={comp.priceRange}
                  onChange={(e) => updateCompetitor(index, "priceRange", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Approx Price</Label>
                <Input
                  value={comp.approxPrice}
                  onChange={(e) => updateCompetitor(index, "approxPrice", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Approx Price Cent</Label>
                <Input
                  value={comp.approxPriceCent}
                  onChange={(e) => updateCompetitor(index, "approxPriceCent", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Total Plots / Units</Label>
                <Input
                  value={comp.totalPlotsUnits}
                  onChange={(e) => updateCompetitor(index, "totalPlotsUnits", e.target.value)}
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Key Amenities (comma separated)</Label>
                <Input
                  value={comp.keyAmenities}
                  onChange={(e) => updateCompetitor(index, "keyAmenities", e.target.value)}
                />
              </div>
              <div className="md:col-span-3 space-y-2">
                <Label>USP / Positioning</Label>
                <Textarea
                  value={comp.uspPositioning}
                  onChange={(e) => updateCompetitor(index, "uspPositioning", e.target.value)}
                  rows={2}
                />
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
