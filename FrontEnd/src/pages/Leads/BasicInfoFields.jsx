// Basic Information Form Fields Component
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Loader2 } from "lucide-react"
import { getTheme } from "@/utils/authStorage"

export function BasicInfoFields({
  formData,
  viewMode,
  errors,
  handleChange,
  handleMultipleChanges,
  handleLocationChange,
  handleZoneChange,
  handleContactNumberChange,
  mediatorFetchLoading,
  isFieldEditable,
  getCurrentUserRole,
  canViewField,
  mediators,
  mediatorsLoading,
  masters,
  formLoading,
  getOptions,
  canEditBasicInfo,
  canEditLiaison
}) {
  const theme = getTheme();

  // Helper function to determine if field is editable for liaison users
  const isFieldEditableForLiaison = (fieldName) => {
    if (!canEditLiaison) return false;
    
    // Liaison users can only edit specific fields
    const editableFieldsForLiaison = ['lead_stage'];
    // For basic info, liaison users can only edit lead stage
    return editableFieldsForLiaison.includes(fieldName);
  };

  // Helper function to determine if field is editable for l1_md and finance users
  const isFieldEditableForL1MdAndFinance = (fieldName) => {
    const currentRole = getCurrentUserRole();
    
    // l1_md and finance users can only edit lead_stage field
    if (currentRole === 'l1_md' || currentRole === 'finance') {
      const editableFieldsForL1MdAndFinance = ['lead_stage'];
      return editableFieldsForL1MdAndFinance.includes(fieldName);
    }
    
    return false;
  };

  // Unified function to check if field should be displayed as editable
  const shouldShowAsEditable = (fieldName) => {
    return !viewMode && 
           isFieldEditable(fieldName) && 
           (canEditBasicInfo || isFieldEditableForL1MdAndFinance(fieldName)) && 
           (!canEditLiaison || isFieldEditableForLiaison(fieldName));
  };

  // Unified function to check if field should be disabled
  const shouldDisableField = (fieldName) => {
    return viewMode || 
           !isFieldEditable(fieldName) || 
           (!canEditBasicInfo && !isFieldEditableForL1MdAndFinance(fieldName)) || 
           (canEditLiaison && !isFieldEditableForLiaison(fieldName));
  };

  const propertyTypes = masters?.propertyTypes ?? [];
  const propertyTypeValue = formData.propertyType || "";
  const propertyTypeInMasterList = propertyTypes.some((p) => p.name === propertyTypeValue);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Lead Type */}
      <div className="space-y-2">
        <Label className="text-gray-700">Lead Type</Label>
        {!shouldShowAsEditable('leadType') ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
            {formData.leadType || "-"}
          </div>
        ) : (
          <div className="flex gap-2 p-1 bg-gray-100 rounded-lg w-fit">
            {["mediator", "owner"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  const changes = { leadType: type };
                  if (formData.leadType !== type) {
                    changes.mediatorName = "";
                  }
                  handleMultipleChanges(changes);
                }}
                disabled={shouldDisableField('leadType')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${formData.leadType === type
                  ? "text-white shadow-sm"
                  : "bg-transparent text-gray-600 hover:bg-gray-200"
                  }`}
                style={formData.leadType === type ? { background: theme } : {}}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contact Number */}
      {/* {canViewField("contactNumber") && (
        <div className="space-y-2">
          <Label>Contact Number <span className="text-red-500">*</span></Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.contactNumber || "-"}
            </div>
          ) : (
            <>
              <Input
                type="number"
                max ={10}
                min ={10}
                pattern="[0-9]{10}"
                value={formData.contactNumber}
                onChange={(e) => handleContactNumberChange ? handleContactNumberChange("contactNumber", e.target.value) : handleChange("contactNumber", e.target.value)}
                className={errors.contactNumber ? "border-red-500 focus:border-red-500" : ""}
                placeholder="+91 XXXXX XXXXX"
                disabled={!canEditBasicInfo || mediatorFetchLoading}
              />
              {mediatorFetchLoading && (
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Fetching mediator details...
                </div>
              )}
            </>
          )}
          {errors.contactNumber && !viewMode && canEditBasicInfo && errors.contactNumber.trim() && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.contactNumber}
            </p>
          )}
          {errors.mediatorNotFound && !viewMode && canEditBasicInfo && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.mediatorNotFound}
            </p>
          )}
        </div>
      )} */}

      {canViewField("contactNumber") && (
  <div className="space-y-2">
   
    <Label>{formData.leadType === "owner" ? "Owner Contact Number" : "Mediator Contact Number"}<span className="text-red-500">*</span></Label>

    {/* VIEW MODE */}
    {viewMode || !canEditBasicInfo ? (
      <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
        {formData.contactNumber || "-"}
      </div>
    ) : (
      <>
        {/* INPUT FIELD */}
        <Input
          type="text"
          inputMode="numeric"
          maxLength={10}
          value={formData.contactNumber || ""}
          onChange={(e) => {
            let value = e.target.value.replace(/\D/g, "").slice(0, 10);
            
            if (handleContactNumberChange) {
              handleContactNumberChange("contactNumber", value);
            } else {
              handleChange("contactNumber", value);
            }
          }}
          className={`${
            errors.contactNumber
              ? "border-red-500 focus:border-red-500"
              : ""
          }`}
          placeholder="Enter 10-digit number"
          disabled={!canEditBasicInfo || mediatorFetchLoading}
        />

        {/* LOADING */}
        {mediatorFetchLoading && (
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <Loader2 className="h-4 w-4 animate-spin" />
            Fetching mediator details...
          </div>
        )}
      </>
    )}

    {/* ERROR */}
    {errors.contactNumber &&
      !viewMode &&
      canEditBasicInfo &&
      errors.contactNumber.trim() && (
        <p className="text-red-500 text-sm flex items-center gap-1">
          <AlertCircle className="h-4 w-4" />
          {errors.contactNumber}
        </p>
      )}
      
    {/* MEDIATOR NOT FOUND ERROR */}
    {errors.mediatorNotFound && !viewMode && canEditBasicInfo && (
      <p className="text-red-500 text-sm flex items-center gap-1">
        <AlertCircle className="h-4 w-4" />
        {errors.mediatorNotFound}
      </p>
    )}
  </div>
)}
      

      {/* Mediator/Owner Name */}
      {canViewField("mediatorName") && (
        <div className="space-y-2">
          <Label>{formData.leadType === "owner" ? "Owner Name" : "Mediator Name"}</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.mediatorName || "-"}
            </div>
          ) : formData.leadType === "owner" ? (
            <Input
              disabled={false}
              value={formData.mediatorName || ""}
              onChange={(e) => handleChange("mediatorName", e.target.value)}
              className={errors.mediatorName ? "border-red-500 focus:border-red-500" : ""}
              placeholder="Enter owner name"
            />
          ) : formData.mediatorId ? (
            // Show disabled input when mediator is auto-fetched
            <Input
              disabled={true}
              value={formData.mediatorName}
              className={errors.mediatorName ? "border-red-500 focus:border-red-500" : ""}
              placeholder="Mediator name will appear here"
            />
          ) : (
            // Show enabled input for manual mediator entry
            <Input
              disabled={false}
              value={formData.mediatorName || ""}
              onChange={(e) => handleChange("mediatorName", e.target.value)}
              className={errors.mediatorName ? "border-red-500 focus:border-red-500" : ""}
              placeholder="Enter mediator name"
            />

            //  <Select value={formData.mediatorName || ""} onValueChange={(v) => handleChange("mediatorName", v)} disabled={!canEditBasicInfo}>
            //   <SelectTrigger className={errors.mediatorName ? "border-red-500 focus:border-red-500" : ""}>
            //     {mediatorsLoading ? (
            //       <div className="flex items-center gap-2">
            //         <Loader2 className="h-4 w-4 animate-spin" />
            //         <SelectValue placeholder="Loading..." />
            //       </div>
            //     ) : (
            //       <SelectValue placeholder="Select Mediator" />
            //     )}
            //   </SelectTrigger>
            //   <SelectContent className="bg-white z-50 shadow-lg">
            //     {mediators.map((m) => (
            //       <SelectItem key={m._id || m.id} value={m.name}>
            //         {m.name}
            //       </SelectItem>
            //     ))}
            //   </SelectContent>
            // </Select>
          )}
          {errors.mediatorName && !viewMode && canEditBasicInfo && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.mediatorName}
            </p>
          )}
        </div>
      )}

      {/* Location */}
      {!["finance"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Location <span className="text-red-500">*</span></Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.location || "-"}
            </div>
          ) : (
            <Select value={formData.location || ""} onValueChange={handleLocationChange} disabled={formLoading.locations || !canEditBasicInfo}>
              <SelectTrigger className={`bg-gray-50/50 ${errors.location ? "border-red-500 focus:border-red-500" : ""}`}>
                {formLoading.locations ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <SelectValue placeholder="Loading..." />
                  </div>
                ) : (
                  <SelectValue placeholder="Select location" />
                )}
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-xl border-gray-200 max-h-96" side="bottom" align="start">
                {getOptions("location").length > 0 ? (
                  getOptions("location").map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))
                ) : (
                  <div className="px-2 py-1 text-sm text-gray-500 italic">
                    Locations not found
                  </div>
                )}
              </SelectContent>
            </Select>
          )}
          {errors.location && !viewMode && canEditBasicInfo && errors.location && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.location}
            </p>
          )}
        </div>
      )}

      {/* Zone */}
      <div className="space-y-2">
        <Label className="text-gray-700 font-medium">Zone</Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
            {formData.zone || "-"}
          </div>
        ) : (
          <Select value={formData.zone || ""} onValueChange={handleZoneChange} disabled={!formData.location || formLoading.regions || !canEditBasicInfo}>
            <SelectTrigger className={`bg-gray-50/50 ${errors.zone ? "border-red-500 focus:border-red-500" : ""}`}>
              {formLoading.regions ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <SelectValue placeholder="Loading..." />
                </div>
              ) : (
                <SelectValue placeholder="Select zone" />
              )}
            </SelectTrigger>
            <SelectContent className="bg-white z-50 shadow-xl border-gray-200">
              {getOptions("region").length > 0 ? (
                getOptions("region").map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))
              ) : (
                <div className="px-2 py-1 text-sm text-gray-500 italic">
                  Zones not found
                </div>
              )}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Area */}
      <div className="space-y-2">
        <Label className="text-gray-700 font-medium">Area</Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
            {formData.area && typeof formData.area === 'object'
              ? `${formData.area.value || 0} ${formData.area.unit || 'cents'}`
              : formData.area || "-"
            }
          </div>
        ) : (
          <Select value={formData.area || ""} onValueChange={(val) => handleChange("area", val)} disabled={!formData.zone || formLoading.zones || !canEditBasicInfo}>
            <SelectTrigger className={`bg-gray-50/50 ${errors.area ? "border-red-500 focus:border-red-500" : ""}`}>
              {formLoading.zones ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <SelectValue placeholder="Loading..." />
                </div>
              ) : (
                <SelectValue placeholder="Select area" />
              )}
            </SelectTrigger>
            <SelectContent className="bg-white z-50 shadow-xl border-gray-200">
              {getOptions("zone").length > 0 ? (
                getOptions("zone").map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))
              ) : (
                <div className="px-2 py-1 text-sm text-gray-500 italic">
                  Areas not found
                </div>
              )}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Land Name */}
      <div className="space-y-2">
        <Label>Land Name <span className="text-red-500">*</span></Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
            {formData.landName || "-"}
          </div>
        ) : (
          <Input value={formData.landName} onChange={(e) => handleChange("landName", e.target.value)} className={errors.landName ? "border-red-500 focus:border-red-500" : ""} disabled={!canEditBasicInfo} />
        )}
        {errors.landName && !viewMode && canEditBasicInfo && errors.landName.trim() && (
          <p className="text-red-500 text-sm flex items-center gap-1">
            <AlertCircle className="h-4 w-4" />
            {errors.landName}
          </p>
        )}
      </div>

      {/* Source Category */}
      {!["feasibility_team", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label>Source Category <span className="text-red-500">*</span></Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {formData.sourceCategory || "-"}
            </div>
          ) : (
            <Select value={formData.sourceCategory || ""} onValueChange={(v) => handleChange("sourceCategory", v)} disabled={!canEditBasicInfo}>
              <SelectTrigger className={errors.sourceCategory ? "border-red-500 focus:border-red-500" : ""}>
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                {masters?.sourceCategories?.map((category) => (
                  <SelectItem key={category.id} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {errors.sourceCategory && !viewMode && canEditBasicInfo && errors.sourceCategory.trim() && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.sourceCategory}
            </p>
          )}
        </div>
      )}

      {/* Source */}
      {!["feasibility_team", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label>Source <span className="text-red-500">*</span></Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {formData.source || "-"}
            </div>
          ) : (
            <Select value={formData.source || ""} onValueChange={(v) => handleChange("source", v)} disabled={!canEditBasicInfo}>
              <SelectTrigger className={errors.source ? "border-red-500 focus:border-red-500" : ""}>
                <SelectValue placeholder="Select Source" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                {masters?.sources?.map((source) => (
                  <SelectItem key={source.id} value={source.name}>
                    {source.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {errors.source && !viewMode && canEditBasicInfo && errors.source.trim() && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.source}
            </p>
          )}
        </div>
      )}

      {/* Extent */}
      <div className="space-y-2">
        <Label className="text-gray-700 font-medium">Extent</Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
            {formData.extent || "-"}
          </div>
        ) : (
          <Input type="number" value={formData.extent} onChange={(e) => handleChange("extent", e.target.value)} className="bg-gray-50/50" disabled={!canEditBasicInfo} />
        )}
      </div>

      {/* Unit */}
      <div className="space-y-2">
        <Label className="text-gray-700 font-medium">Unit</Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
            {formData.unit || "-"}
          </div>
        ) : (
          <Select value={formData.unit || ""} onValueChange={(v) => handleChange("unit", v)} disabled={!canEditBasicInfo}>
            <SelectTrigger className="bg-gray-50/50">
              <SelectValue placeholder="Unit" />
            </SelectTrigger>
            <SelectContent className="bg-white z-50 shadow-lg">
              <SelectItem value="Acre">Acre</SelectItem>
              <SelectItem value="Sqft">Sqft</SelectItem>
              <SelectItem value="Ground">Ground</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Property Type */}
      <div className="space-y-2">
        <Label className="text-gray-700 font-medium">Property Type</Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
            {formData.propertyType || "-"}
          </div>
        ) : (
          <Select value={propertyTypeValue} onValueChange={(v) => handleChange("propertyType", v)} disabled={!canEditBasicInfo}>
            <SelectTrigger className="bg-gray-50/50">
              <SelectValue placeholder={propertyTypes.length ? "Select type" : "Add types in Masters"} />
            </SelectTrigger>
            <SelectContent className="bg-white z-50 shadow-lg">
              {!propertyTypeInMasterList && propertyTypeValue ? (
                <SelectItem value={propertyTypeValue}>{propertyTypeValue}</SelectItem>
              ) : null}
              {propertyTypes.map((pt) => (
                <SelectItem key={pt.id} value={pt.name}>
                  {pt.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

       {/* Landmark */}
       {!["legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Landmark</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.landmark || "-"}
            </div>
          ) : (
            <Input value={formData.landmark} onChange={(e) => handleChange("landmark", e.target.value)} className="bg-gray-50/50" disabled={!canEditBasicInfo} />
          )}
        </div>
      )}

       {/* Frontage */}
       {!["finance"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Frontage</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.frontage ? `${formData.frontage} ${formData.frontageUnit || 'feet'}` : "-"}
            </div>
          ) : (
            <div className="flex gap-2">
              <Input type="number" value={formData.frontage} onChange={(e) => handleChange("frontage", e.target.value)} className="bg-gray-50/50 flex-1" disabled={!canEditBasicInfo} />
              <Select value={formData.frontageUnit || "feet"} onValueChange={(value) => handleChange("frontageUnit", value)} disabled={!canEditBasicInfo}>
                <SelectTrigger className="w-32 bg-gray-50/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white z-50 shadow-lg">
                  <SelectItem value="feet">Feet</SelectItem>
                  <SelectItem value="meters">Meters</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}

 {/* Road Width */}
 {!["finance"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Road Width</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.roadWidth ? `${formData.roadWidth} ${formData.roadWidthUnit || 'feet'}` : "-"}
            </div>
          ) : (
            <div className="flex gap-2">
              <Input type="number" value={formData.roadWidth} onChange={(e) => handleChange("roadWidth", e.target.value)} className="bg-gray-50/50 flex-1" disabled={!canEditBasicInfo} />
              <Select value={formData.roadWidthUnit || "feet"} onValueChange={(value) => handleChange("roadWidthUnit", value)} disabled={!canEditBasicInfo}>
                <SelectTrigger className="w-32 bg-gray-50/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white z-50 shadow-lg">
                  <SelectItem value="feet">Feet</SelectItem>
                  <SelectItem value="meters">Meters</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}


{/* Rate */}
{!["feasibility_team", "legal", "liaison"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Rate</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.rate ? `${formData.rate} ${formData.rateUnit || 'per sq.ft'}` : "-"}
            </div>
          ) : (
            <div className="flex gap-2">
              <Input type="number" value={formData.rate} onChange={(e) => handleChange("rate", e.target.value)} className="bg-gray-50/50 flex-1" disabled={!canEditBasicInfo} />
              <Select value={formData.rateUnit || "per sq.ft"} onValueChange={(value) => handleChange("rateUnit", value)} disabled={!canEditBasicInfo}>
                <SelectTrigger className="w-30 bg-gray-50/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white z-50 shadow-lg">
                  <SelectItem value="per sq.ft">Per sq.ft</SelectItem>
                  <SelectItem value="per sq.m">Per sq.m</SelectItem>
                  <SelectItem value="per cent">Per cent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}

      

      {/* Transaction Type */}
      {!["feasibility_team", "legal", "liaison"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Transaction Type</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.transactionType || "-"}
            </div>
          ) : (
            <Select value={formData.transactionType || ""} onValueChange={(v) => handleChange("transactionType", v)} disabled={!canEditBasicInfo}>
              <SelectTrigger className="bg-gray-50/50">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                {masters?.transactionTypes?.map((type) => (
                  <SelectItem key={type.id} value={type.name}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}


{/* Builder Share */}
{!["feasibility_team"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Builder Share (%)</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.builderShare || "-"}
            </div>
          ) : (
            <Input type="number" value={formData.builderShare} onChange={(e) => handleChange("builderShare", e.target.value)} className="bg-gray-50/50" disabled={!canEditBasicInfo} />
          )}
        </div>
      )}
      

      {/* Refundable Deposit */}
      {!["feasibility_team"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Refundable Deposit</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.refundable || "-"}
            </div>
          ) : (
            <Input type="number" value={formData.refundable} onChange={(e) => handleChange("refundable", e.target.value)} className="bg-gray-50/50" disabled={!canEditBasicInfo} />
          )}
        </div>
      )}

      {/* Non-Refundable Deposit */}
      {!["feasibility_team"].includes(getCurrentUserRole()) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Non-Refundable Deposit</Label>
          {viewMode || !canEditBasicInfo ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.nonRefundable || "-"}
            </div>
          ) : (
            <Input type="number" value={formData.nonRefundable} onChange={(e) => handleChange("nonRefundable", e.target.value)} className="bg-gray-50/50" disabled={!canEditBasicInfo} />
          )}
        </div>
      )}

     

     

     

      {/* SSPDE */}
      {/* <div className="space-y-2">
        <Label className="text-gray-700 font-medium">SSPDE</Label>
        {viewMode ? (
          <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
            {formData.sspde || "-"}
          </div>
        ) : (
          <Select value={formData.sspde || ""} onValueChange={(v) => handleChange("sspde", v)} disabled={!canEditBasicInfo}>
            <SelectTrigger className="bg-gray-50/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white z-50 shadow-lg">
              <SelectItem value="Yes">Yes</SelectItem>
              <SelectItem value="No">No</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div> */}

      {/* Lead Stage */}
      {/* <div className="space-y-2">
        <Label className="text-gray-700 font-medium">Lead Stage <span className="text-red-500">*</span></Label>
        {!isFieldEditable('lead_stage') ? (
          <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
            {formData.lead_stage || "-"}
          </div>
        ) : (
          <Select value={formData.lead_stage} onValueChange={(v) => handleChange("lead_stage", v)} disabled={!canEditBasicInfo}>
            <SelectTrigger className="bg-white border-gray-300" data-editable="true">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white z-50 shadow-lg">
              {formData.lead_stage === "Approved" ? (
                <SelectItem value="Purchased">Purchased</SelectItem>
              ) : (
                <>
                  {masters.stages && masters.stages.length > 0 ? (
                    <>
                      {masters.stages.map((stage) => (
                        <SelectItem key={stage.id || stage.stage_id} value={stage.name}>
                          {stage.name}
                        </SelectItem>
                      ))}
                      {formData.lead_stage === "Purchased" && (
                        <SelectItem value="Purchased">Purchased</SelectItem>
                      )}
                    </>
                  ) : null}
                </>
              )}
            </SelectContent>
          </Select>
        )}
      </div> */}

<div className="space-y-2">
  <Label className="text-gray-700 font-medium">
    Lead Stage <span className="text-red-500">*</span>
  </Label>

  {/* {!shouldShowAsEditable("lead_stage") ? (
    <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
      {formData.lead_stage || "-"}
    </div>
  ) : ( */}
    <Select
      value={formData.lead_stage || ""}
      onValueChange={(value) => handleChange("lead_stage", value)}
    >
      <SelectTrigger className="bg-white border-gray-300" data-editable="true">
        <SelectValue placeholder="Select Lead Stage" />
      </SelectTrigger>

      <SelectContent className="bg-white z-50 shadow-lg">

        {/* If user is management and lead is Lost, show Enquired and Reflect options */}
        {getCurrentUserRole() === 'management' && (formData.lead_stage === 'Losts' || formData.lead_stage === 'Lost') ? (
          <>
            {masters?.stages?.map((stage) => (
              <SelectItem
                key={stage.id || stage.stage_id}
                value={stage.name}
              >
                {stage.name}
              </SelectItem>
            ))}
          </>
        ) : getCurrentUserRole() === 'management' ? (
          <SelectItem value="Approved">Approved</SelectItem>
        ) : formData.isApprovedLead ? (
          <SelectItem value="Purchased">Purchased</SelectItem>
        ) : (
          <>
            {masters?.stages?.map((stage) => (
              <SelectItem
                key={stage.id || stage.stage_id}
                value={stage.name}
              >
                {stage.name}
              </SelectItem>
            ))}
          </>
        )}

      </SelectContent>
    </Select>
  {/* )} */}
</div>

      {/* Lost Message - only show when Lead Stage is "Lost" or "Losts" */}
      {(formData.lead_stage === "Lost" || formData.lead_stage === "Losts") && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Lost Message <span className="text-red-500">*</span></Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[80px]">
              {formData.lost_message || "-"}
            </div>
          ) : (
            <Textarea
              value={formData.lost_message || ""}
              onChange={(e) => handleChange("lost_message", e.target.value)}
              className={errors.lost_message ? "border-red-500 focus:border-red-500" : ""}
              placeholder="Enter reason for lost lead..."
              disabled={!canEditBasicInfo}
              rows={3}
            />
          )}
          {errors.lost_message && !viewMode && errors.lost_message.trim() && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.lost_message}
            </p>
          )}
        </div>
      )}

      {/* Inquired By - only show when Lead Stage is "Enquired" */}
      {formData.lead_stage === "Enquired" && (
        <div className="space-y-4">
          <Label className="text-gray-700 font-medium">Sub Stage </Label>
          {!isFieldEditable('inquiredBy') ? (
            <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {formData.inquiredBy || "-"}
            </div>
          ) : (
            <Select value={formData.inquiredBy || ""} onValueChange={(v) => handleChange("inquiredBy", v)} disabled={!canEditBasicInfo}>
              <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                <SelectValue placeholder="Select inquiry status" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                <SelectItem value="qualified_by_land_team">Qualified by Land Team</SelectItem>
                <SelectItem value="rejected_by_land_team">Rejected by Land Team</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      )}

      {/* L1 Qualification - only show when Lead Stage is "L1_Qualification" */}
      {formData.lead_stage === "L1_Qualification" && (
        <div className="space-y-2">
          <Label className="text-gray-700">L1_Qualification</Label>
          {!isFieldEditable('L1_Qualification') ? (
            <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {formData.L1_Qualification || "-"}
            </div>
          ) : (
            <Select value={formData.L1_Qualification || ""} onValueChange={(v) => handleChange("L1_Qualification", v)} disabled={!canEditBasicInfo}>
              <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                <SelectValue placeholder="Select L1_Qualification status" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                <SelectItem value="eligible_for_sv">eligible for SV</SelectItem>
                <SelectItem value="rejected_for_sv">rejected for SV</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      )}

      {/* Director SV Status - only show when Lead Stage is "director_sv" */}
      {formData.lead_stage === "director_sv" && (
        <div className="space-y-2">
          <Label className="text-gray-700">Director SV Status</Label>
          {!isFieldEditable('directorSVStatus') ? (
            <div className="p-2 bg-white border border-gray-300 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {formData.directorSVStatus || "-"}
            </div>
          ) : (
            <Select value={formData.directorSVStatus || ""} onValueChange={(v) => handleChange("directorSVStatus", v)} disabled={!canEditBasicInfo}>
              <SelectTrigger className="bg-white border-gray-300" data-editable="true">
                <SelectValue placeholder="Select Director SV status" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                <SelectItem value="sv_pending">SV Pending</SelectItem>
                <SelectItem value="sv_rejected">SV Rejected</SelectItem>
                <SelectItem value="sv_done">SV Done</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      )}
    </div>
  )
}
