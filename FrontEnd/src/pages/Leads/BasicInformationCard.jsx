// Basic Information Card Component - Part 1
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BasicInfoFields } from "./BasicInfoFields"
import { Label } from "@/components/ui/label"
import { RoleAssignmentFields } from "./RoleAssignmentFields"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getTheme } from "@/utils/authStorage";
export function BasicInformationCard({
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
  users,
  usersLoading,
  masters,
  formLoading,
  getOptions,
  getFilteredStaticRoles,
  canSelectRole,
  canEditBasicInfo,
  canEditLiaison,
  currentLeadStage
}) {
  const theme = getTheme();
  return (
    <Card className="border-0 shadow-md bg-white overflow-hidden">
      <div  style={{ backgroundColor: theme }} className="h-1 w-full" />
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl text-gray-800">Basic Information</CardTitle>
            <CardDescription>Primary contact and property details.</CardDescription>
          </div>
          <div className="shrink-0 w-full sm:w-auto">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-gray-900">Lead Status</Label>
              <Select 
                value={formData.leadStatus || ""} 
                onValueChange={(v) => handleChange("leadStatus", v)} 
                disabled={!canEditBasicInfo}
              >
                <SelectTrigger className="w-full xs:w-[80px]">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50 shadow-lg">
                  <SelectItem value="Warm">Warm</SelectItem>
                  <SelectItem value="Hot">Hot</SelectItem>
                  <SelectItem value="Cold">Cold</SelectItem>
                  <SelectItem value="ManagementHot">Management Hot</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <BasicInfoFields
          formData={formData}
          viewMode={viewMode}
          errors={errors}
          handleChange={handleChange}
          handleMultipleChanges={handleMultipleChanges}
          handleLocationChange={handleLocationChange}
          handleZoneChange={handleZoneChange}
          handleContactNumberChange={handleContactNumberChange}
          mediatorFetchLoading={mediatorFetchLoading}
          isFieldEditable={isFieldEditable}
          getCurrentUserRole={getCurrentUserRole}
          canViewField={canViewField}
          mediators={mediators}
          mediatorsLoading={mediatorsLoading}
          masters={masters}
          formLoading={formLoading}
          getOptions={getOptions}
          canEditBasicInfo={canEditBasicInfo}
          canEditLiaison={canEditLiaison}
        />

        <RoleAssignmentFields
          formData={formData}
          viewMode={viewMode}
          errors={errors}
          handleChange={handleChange}
          getCurrentUserRole={getCurrentUserRole}
          users={users}
          usersLoading={usersLoading}
          getFilteredStaticRoles={getFilteredStaticRoles}
          canSelectRole={canSelectRole}
          canEditLiaison={canEditLiaison}
          currentLeadStage={currentLeadStage}
          isFieldEditable={isFieldEditable}
        />
      </CardContent>
    </Card>
  )
}
