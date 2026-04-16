// Site Visit Checklist Card Component
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle2, FileText, Upload, AlertCircle } from "lucide-react"
import { SectionHeader } from "./SectionHeader"
import { CheckboxTile } from "./CheckboxTile"

export function SiteVisitChecklistCard({
  formData,
  viewMode,
  errors,
  data,
  handleChange,
  handleCheckboxChange,
  handleFileChange,
  getCurrentUserRole,
  isFieldEditable,
  canEditLiaison
}) {
  // Helper function to determine if field is editable for liaison users
  const isFieldEditableForLiaison = (fieldName) => {
    if (!canEditLiaison) return false;
    
    // Liaison users can edit specific fields in SiteVisitChecklist
    // Note: Checkbox fields are visible but non-editable for liaison users
    const editableFieldsForLiaison = ['lision_stage', 'lision_message'];
    return editableFieldsForLiaison.includes(fieldName);
  };

  // Unified function to check if field should be displayed as editable
  const shouldShowAsEditable = (fieldName) => {
    return !viewMode && 
           isFieldEditable(fieldName) && 
           (!canEditLiaison || isFieldEditableForLiaison(fieldName));
  };

  // Unified function to check if field should be disabled
  const shouldDisableField = (fieldName) => {
    return viewMode || 
           !isFieldEditable(fieldName) || 
           (canEditLiaison && !isFieldEditableForLiaison(fieldName));
  };

  return (
    <Card className="border-0 shadow-md bg-white mt-8">
      <CardHeader className="pb-4 border-b">
        <CardTitle className="flex items-center gap-2 text-xl text-gray-800">
          <CheckCircle2 className="text-green-600" />
          Site Visit Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8 pt-6">
        {/* Land Details Section */}
        {!["finance", "legal", "tele_caller"].includes(getCurrentUserRole()) && (
          <div>
            <SectionHeader title="Land Details" icon={FileText} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2">
                <Label>Land Location</Label>
                {!shouldShowAsEditable('checkLandLocation') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkLandLocation || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkLandLocation} onChange={(e) => handleChange("checkLandLocation", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Land Extent</Label>
                {!shouldShowAsEditable('checkLandExtent') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkLandExtent || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkLandExtent} onChange={(e) => handleChange("checkLandExtent", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Land Zone</Label>
                {!shouldShowAsEditable('checkLandZone') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkLandZone || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkLandZone} onChange={(e) => handleChange("checkLandZone", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Classification of Land</Label>
                {!shouldShowAsEditable('checkLandClassification') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkLandClassification || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkLandClassification} onChange={(e) => handleChange("checkLandClassification", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Google Pin</Label>
                {!shouldShowAsEditable('checkGooglePin') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkGooglePin || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkGooglePin} onChange={(e) => handleChange("checkGooglePin", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Approach Road Width</Label>
                {!shouldShowAsEditable('checkApproachRoadWidth') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkApproachRoadWidth || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkApproachRoadWidth} onChange={(e) => handleChange("checkApproachRoadWidth", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Road Width</Label>
                {!shouldShowAsEditable('checkRoadWidth') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkRoadWidth || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkRoadWidth} onChange={(e) => handleChange("checkRoadWidth", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Soil Type</Label>
                {!shouldShowAsEditable('checkSoilType') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkSoilType || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkSoilType} onChange={(e) => handleChange("checkSoilType", e.target.value)} />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Valuation & Pricing Section */}
        {!["finance", "legal", "tele_caller","land_executive"].includes(getCurrentUserRole()) && (
          <div>
            <SectionHeader title="Valuation & Pricing" icon={FileText} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="space-y-2">
                <Label>Total Land Area</Label>
                {!shouldShowAsEditable('checkSellingPrice') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkSellingPrice || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkSellingPrice} onChange={(e) => handleChange("checkSellingPrice", e.target.value)} />
                )}
              </div>
             
              <div className="space-y-2">
                <Label>Location Selling Price</Label>
                {!shouldShowAsEditable('checkLocationSellingPrice') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkLocationSellingPrice || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkLocationSellingPrice} onChange={(e) => handleChange("checkLocationSellingPrice", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Guideline Value</Label>
                {!shouldShowAsEditable('checkGuidelineValue') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkGuidelineValue || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkGuidelineValue} onChange={(e) => handleChange("checkGuidelineValue", e.target.value)} />
                )}
              </div>
             
              <div className="space-y-2">
                <Label>Buying Price</Label>
                {!shouldShowAsEditable('checkTotalSaleableArea') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkTotalSaleableArea || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkTotalSaleableArea} onChange={(e) => handleChange("checkTotalSaleableArea", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Marketing Price</Label>
                {!shouldShowAsEditable('checkMarketingPrice') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkMarketingPrice || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkMarketingPrice} onChange={(e) => handleChange("checkMarketingPrice", e.target.value)} />
                )}
              </div>
            </div>
          </div>
        )}

{/* Features  Section */}
{!["tele_caller", "legal", "finance"].includes(getCurrentUserRole()) && (
          <div>
            <SectionHeader title="Features" icon={CheckCircle2} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <CheckboxTile label="Future Govt Projects" checked={formData.checkFutureGovtProjects} onChange={(c) => handleCheckboxChange("checkFutureGovtProjects", c)} disabled={shouldDisableField('checkFutureGovtProjects')} dataEditable={shouldShowAsEditable('checkFutureGovtProjects')} />
              <CheckboxTile label="Airport Expansion" checked={formData.checkAirportExpansion} onChange={(c) => handleCheckboxChange("checkAirportExpansion", c)} disabled={shouldDisableField('checkAirportExpansion')} dataEditable={shouldShowAsEditable('checkAirportExpansion')} />
              <CheckboxTile label="Road Expansion" checked={formData.checkRoadExpansion} onChange={(c) => handleCheckboxChange("checkRoadExpansion", c)} disabled={shouldDisableField('checkRoadExpansion')} dataEditable={shouldShowAsEditable('checkRoadExpansion')} />
              <CheckboxTile label="School" checked={formData.checkSchool} onChange={(c) => handleCheckboxChange("checkSchool", c)} disabled={shouldDisableField('checkSchool')} dataEditable={shouldShowAsEditable('checkSchool')} />
              <CheckboxTile label="Malls" checked={formData.checkMalls} onChange={(c) => handleCheckboxChange("checkMalls", c)} disabled={shouldDisableField('checkMalls')} dataEditable={shouldShowAsEditable('checkMalls')} />
              <CheckboxTile label="IT Parks" checked={formData.checkITParks} onChange={(c) => handleCheckboxChange("checkITParks", c)} disabled={shouldDisableField('checkITParks')} dataEditable={shouldShowAsEditable('checkITParks')} />
              <CheckboxTile label="Hospitals" checked={formData.checkHospitals} onChange={(c) => handleCheckboxChange("checkHospitals", c)} disabled={shouldDisableField('checkHospitals')} dataEditable={shouldShowAsEditable('checkHospitals')} />
            </div>
          </div>
        )}
        {/* Constraints Section */}
        {!["tele_caller", "legal", "finance"].includes(getCurrentUserRole()) && (
          <div>
            <SectionHeader title="Constraints" icon={CheckCircle2} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <CheckboxTile label="EB Line" checked={formData.checkEBLine} onChange={(c) => handleCheckboxChange("checkEBLine", c)} disabled={shouldDisableField('checkEBLine')} dataEditable={shouldShowAsEditable('checkEBLine')} />
              <CheckboxTile label="Quarry / Crusher" checked={formData.checkQuarryCrusher} onChange={(c) => handleCheckboxChange("checkQuarryCrusher", c)} disabled={shouldDisableField('checkQuarryCrusher')} dataEditable={shouldShowAsEditable('checkQuarryCrusher')} />
              <CheckboxTile label="Govt. Land Acquisition" checked={formData.checkGovtLandAcquisition} onChange={(c) => handleCheckboxChange("checkGovtLandAcquisition", c)} disabled={shouldDisableField('checkGovtLandAcquisition')} dataEditable={shouldShowAsEditable('checkGovtLandAcquisition')} />
              <CheckboxTile label="Railway Track NOC" checked={formData.checkRailwayTrackNOC} onChange={(c) => handleCheckboxChange("checkRailwayTrackNOC", c)} disabled={shouldDisableField('checkRailwayTrackNOC')} dataEditable={shouldShowAsEditable('checkRailwayTrackNOC')} />
              <CheckboxTile label="Bank Issues" checked={formData.checkBankIssues} onChange={(c) => handleCheckboxChange("checkBankIssues", c)} disabled={shouldDisableField('checkBankIssues')} dataEditable={shouldShowAsEditable('checkBankIssues')} />
              <CheckboxTile label="Dumpyard" checked={formData.checkDumpyardQuarry} onChange={(c) => handleCheckboxChange("checkDumpyardQuarry", c)} disabled={shouldDisableField('checkDumpyardQuarry')} dataEditable={shouldShowAsEditable('checkDumpyardQuarry')} />
              <CheckboxTile label="Waterbody Nearby" checked={formData.checkWaterbodyNearby} onChange={(c) => handleCheckboxChange("checkWaterbodyNearby", c)} disabled={shouldDisableField('checkWaterbodyNearby')} dataEditable={shouldShowAsEditable('checkWaterbodyNearby')} />
              <CheckboxTile label="Nearby HT Line" checked={formData.checkNearbyHTLine} onChange={(c) => handleCheckboxChange("checkNearbyHTLine", c)} disabled={shouldDisableField('checkNearbyHTLine')} dataEditable={shouldShowAsEditable('checkNearbyHTLine')} />
              <CheckboxTile label="Temple Land" checked={formData.checkTempleLand} onChange={(c) => handleCheckboxChange("checkTempleLand", c)} disabled={shouldDisableField('checkTempleLand')} dataEditable={shouldShowAsEditable('checkTempleLand')} />
              <CheckboxTile label="Farm Land" checked={formData.checkFarmLand} onChange={(c) => handleCheckboxChange("checkFarmLand", c)} disabled={shouldDisableField('checkFarmLand')} dataEditable={shouldShowAsEditable('checkFarmLand')} />
              <CheckboxTile label="Land Cleaning" checked={formData.checkLandCleaning} onChange={(c) => handleCheckboxChange("checkLandCleaning", c)} disabled={shouldDisableField('checkLandCleaning')} dataEditable={shouldShowAsEditable('checkLandCleaning')} />
              <CheckboxTile label="Sub Division" checked={formData.checkSubDivision} onChange={(c) => handleCheckboxChange("checkSubDivision", c)} disabled={shouldDisableField('checkSubDivision')} dataEditable={shouldShowAsEditable('checkSubDivision')} />
              <CheckboxTile label="Soil Test" checked={formData.checkSoilTest} onChange={(c) => handleCheckboxChange("checkSoilTest", c)} disabled={shouldDisableField('checkSoilTest')} dataEditable={shouldShowAsEditable('checkSoilTest')} />
              <CheckboxTile label="Water List" checked={formData.checkWaterList} onChange={(c) => handleCheckboxChange("checkWaterList", c)} disabled={shouldDisableField('checkWaterList')} dataEditable={shouldShowAsEditable('checkWaterList')} />
            </div>
          </div>
        )}

        {/* Documents Section */}
        <div>
          <SectionHeader title="Documents" icon={Upload} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`border-2 border-dashed rounded-xl p-6 transition-all ${formData.checkFMBSketch ? "border-indigo-400 bg-indigo-50/30" : "border-gray-200 bg-gray-50"}`}>
              <div className="flex items-center gap-3 mb-3">
                <input
                  type="checkbox"
                  checked={formData.checkFMBSketch}
                  onChange={(e) => handleCheckboxChange("checkFMBSketch", e.target.checked)}
                  className="w-5 h-5 text-indigo-600 rounded"
                  disabled={shouldDisableField('checkFMBSketch')}
                  data-editable={shouldShowAsEditable('checkFMBSketch') ? "true" : undefined}
                />
                <span className="font-semibold text-gray-700">FMB Sketch Available</span>
              </div>
              {formData.checkFMBSketch && (
                <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                  {(viewMode || data?.checkListPage?.[0]?.fmbSketchPath) && data?.checkListPage?.[0]?.fmbSketchPath ? (
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">FMB Sketch Document</Label>
                      <div className="p-3 bg-white border border-gray-200 rounded-md">
                        <p className="text-sm text-gray-600 truncate">{data.checkListPage[0].fmbSketchPath}</p>
                        <button
                          className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 underline"
                          onClick={() => window.open(`/${data.checkListPage[0].fmbSketchPath.replace(/\\/g, '/')}`, '_blank')}
                        >
                          View Document
                        </button>
                        {!viewMode && (
                          <div className="mt-3">
                            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Or Upload New File (JPG/PNG, ≤2MB)</Label>
                            <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(e) => handleFileChange("fileFMBSketch", e.target.files?.[0])} className={`bg-white ${errors.fileFMBSketch ? "border-red-500 focus:border-red-500" : ""}`} />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Upload File (JPG/PNG, ≤2MB)</Label>
                      <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(e) => handleFileChange("fileFMBSketch", e.target.files?.[0])} className={`bg-white ${errors.fileFMBSketch ? "border-red-500 focus:border-red-500" : ""}`} />
                      {errors.fileFMBSketch && (
                        <p className="text-red-500 text-sm flex items-center gap-1 mt-2">
                          <AlertCircle className="h-4 w-4" />
                          {errors.fileFMBSketch}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className={`border-2 border-dashed rounded-xl p-6 transition-all ${formData.checkPattaChitta ? "border-indigo-400 bg-indigo-50/30" : "border-gray-200 bg-gray-50"}`}>
              <div className="flex items-center gap-3 mb-3">
                <input
                  type="checkbox"
                  checked={formData.checkPattaChitta}
                  onChange={(e) => handleCheckboxChange("checkPattaChitta", e.target.checked)}
                  className="w-5 h-5 text-indigo-600 rounded"
                  disabled={shouldDisableField('checkPattaChitta')}
                  data-editable={shouldShowAsEditable('checkPattaChitta') ? "true" : undefined}
                />
                <span className="font-semibold text-gray-700">Patta / Chitta Available</span>
              </div>
              {formData.checkPattaChitta && (
                <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                  {(viewMode || data?.checkListPage?.[0]?.pattaChittaPath) && data?.checkListPage?.[0]?.pattaChittaPath ? (
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Patta / Chitta Document</Label>
                      <div className="p-3 bg-white border border-gray-200 rounded-md">
                        <p className="text-sm text-gray-600 truncate">{data.checkListPage[0].pattaChittaPath}</p>
                        <button
                          className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 underline"
                          onClick={() => window.open(`/${data.checkListPage[0].pattaChittaPath.replace(/\\/g, '/')}`, '_blank')}
                        >
                          View Document
                        </button>
                        {!viewMode && (
                          <div className="mt-3">
                            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Or Upload New File (JPG/PNG, ≤2MB)</Label>
                            <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(e) => handleFileChange("filePattaChitta", e.target.files?.[0])} className={`bg-white ${errors.filePattaChitta ? "border-red-500 focus:border-red-500" : ""}`} />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Upload File (JPG/PNG, ≤2MB)</Label>
                      <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(e) => handleFileChange("filePattaChitta", e.target.files?.[0])} className={`bg-white ${errors.filePattaChitta ? "border-red-500 focus:border-red-500" : ""}`} />
                      {errors.filePattaChitta && (
                        <p className="text-red-500 text-sm flex items-center gap-1 mt-2">
                          <AlertCircle className="h-4 w-4" />
                          {errors.filePattaChitta}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Lision Stage Section - Liaison Only */}
        {getCurrentUserRole() === 'liaison' && (
          <div>
            <SectionHeader title="Lision Stage" icon={FileText} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Lision Stage</Label>
                {!shouldShowAsEditable('lision_stage') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
                    {formData.lision_stage || "-"}
                  </div>
                ) : (
                  <Select value={formData.lision_stage || ""} onValueChange={(v) => handleChange("lision_stage", v)} disabled={shouldDisableField('lision_stage')}>
                    <SelectTrigger className="bg-gray-50/50">
                      <SelectValue placeholder="Select lision stage" />
                    </SelectTrigger>
                    <SelectContent className="bg-white z-50 shadow-lg max-h-60 overflow-y-auto">
                      <SelectItem value="SALE_DEED">SALE DEED</SelectItem>
                      <SelectItem value="DIGITAL_SURVEY">DIGITAL SURVEY / GOVT. SURVEY</SelectItem>
                      <SelectItem value="LAYOUT_SKETCH">LAYOUT SKETCH</SelectItem>
                      <SelectItem value="EB">EB</SelectItem>
                      <SelectItem value="SUB_DIVISION">SUB DIVISION</SelectItem>
                      <SelectItem value="PATTA">PATTA</SelectItem>
                      <SelectItem value="REVENUE_DOCUMENTS">REVENUE DOCUMENTS</SelectItem>
                      <SelectItem value="DTCP_APPLICATION">DTCP APPLICATION</SelectItem>
                      <SelectItem value="CONVERSION">CONVERSION</SelectItem>
                      <SelectItem value="GAZZETTE">GAZZETTE</SelectItem>
                      <SelectItem value="LAYOUT_APPLICATION">LAYOUT APPLICATION</SelectItem>
                      <SelectItem value="INSPECTION">INSPECTION</SelectItem>
                      <SelectItem value="DTCP_HEAD_OFFICE">DTCP HEAD OFFICE</SelectItem>
                      <SelectItem value="ROAD_PATTERN">ROAD PATTERN</SelectItem>
                      <SelectItem value="ROAD_HANDOVER">ROAD HANDOVER</SelectItem>
                      <SelectItem value="ROAD_PATTA">ROAD PATTA / SUB DIVISION</SelectItem>
                      <SelectItem value="FEES">FEES</SelectItem>
                      <SelectItem value="DTCP_FEES">DTCP FEES</SelectItem>
                      <SelectItem value="LAYOUT_FINAL_APPROVAL">LAYOUT FINAL APPROVAL</SelectItem>
                      <SelectItem value="LOCAL_BODY_INSPECTION">LOCAL BODY INSPECTION</SelectItem>
                      <SelectItem value="LOCAL_BODY_FEES">LOCAL BODY FEES</SelectItem>
                      <SelectItem value="LOCAL_BODY_APPROVAL">LOCAL BODY APPROVAL</SelectItem>
                      <SelectItem value="RERA_APPLICATION">RERA APPLICATION</SelectItem>
                      <SelectItem value="RERA_QUERY">RERA QUERY</SelectItem>
                      <SelectItem value="RERA_APPROVAL">RERA APPROVAL</SelectItem>
                      <SelectItem value="FIXATION">FIXATION</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              {/* <div className="space-y-2">
                <Label>Lision Message</Label>
                {!shouldShowAsEditable('lision_message') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.lision_message || "-"}
                  </div>
                ) : (
                  <Input 
                    value={formData.lision_message} 
                    onChange={(e) => handleChange("lision_message", e.target.value)} 
                    placeholder="Enter lision message"
                    disabled={shouldDisableField('lision_message')}
                  />
                )}
              </div> */}
            </div>
          </div>
        )}

        {/* Additional Details Section */}
        {!["tele_caller", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
          <div>
            <SectionHeader title="Additional Details" icon={FileText} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Owner Name</Label>
                {!shouldShowAsEditable('checkOwnerName') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkOwnerName || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkOwnerName} onChange={(e) => handleChange("checkOwnerName", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Consultant Name</Label>
                {!shouldShowAsEditable('checkConsultantName') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkConsultantName || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkConsultantName} onChange={(e) => handleChange("checkConsultantName", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Projects</Label>
                {!shouldShowAsEditable('checkProjects') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkProjects || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkProjects} onChange={(e) => handleChange("checkProjects", e.target.value)} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Google Location</Label>
                {!shouldShowAsEditable('checkGoogleLocation') ? (
                  <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                    {formData.checkGoogleLocation || "-"}
                  </div>
                ) : (
                  <Input value={formData.checkGoogleLocation} onChange={(e) => handleChange("checkGoogleLocation", e.target.value)} />
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
