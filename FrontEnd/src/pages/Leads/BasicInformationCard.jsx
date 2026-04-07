// Basic Information Card Component - Part 1
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BasicInfoFields } from "./BasicInfoFields"
import { RoleAssignmentFields } from "./RoleAssignmentFields"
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
  canEditLiaison
}) {
  const theme = getTheme();
  return (
    <Card className="border-0 shadow-md bg-white overflow-hidden">
      <div  style={{ backgroundColor: theme }} className="h-1 w-full" />
      <CardHeader>
        <CardTitle className="text-xl text-gray-800">Basic Information</CardTitle>
        <CardDescription>Primary contact and property details.</CardDescription>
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
        />
      </CardContent>
    </Card>
  )
}
