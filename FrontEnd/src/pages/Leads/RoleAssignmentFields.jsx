// Role Assignment Fields Component
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, Loader2 } from "lucide-react"

export function RoleAssignmentFields({
  formData,
  viewMode,
  errors,
  handleChange,
  getCurrentUserRole,
  users,
  usersLoading,
  getFilteredStaticRoles,
  canSelectRole,
  canEditLiaison,
  currentLeadStage,
  isFieldEditable
}) {
  const currentRole = getCurrentUserRole()
  const isManagement = currentRole === 'management'
  const isLiaison = currentRole === 'liaison'
  const isLostLead = currentLeadStage && (currentLeadStage.toLowerCase() === 'losts' || currentLeadStage.toLowerCase() === 'lost')

  // Helper function to determine if field should be editable for liaison users
  const isFieldEditableForLiaison = (fieldName) => {
    if (!isLiaison) return false;
    
    // Liaison users can edit lead stage and assignment fields
    const editableFieldsForLiaison = ['lead_stage', 'assignedTo', 'assignToUser'];
    return editableFieldsForLiaison.includes(fieldName);
  };

  // Unified function to check if field should be displayed as editable
  const shouldShowAsEditable = (fieldName) => {
    return !viewMode && 
           (canSelectRole || (isLiaison && isFieldEditableForLiaison(fieldName)) || (isManagement && isLostLead));
  };

  // Unified function to check if field should be disabled
  const shouldDisableField = (fieldName) => {
    return viewMode || 
           (!canSelectRole && (!isLiaison || !isFieldEditableForLiaison(fieldName)) && !(isManagement && isLostLead));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Current Role - Only visible to admin */}
      {currentRole === 'admin' && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Current Role</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {(() => {
                const roleValue = Array.isArray(formData.currentRole) ? formData.currentRole[0]?.role : formData.currentRole;
                return roleValue && typeof roleValue === 'string' ? roleValue.replace(/_/g, ' ') : roleValue || "-";
              })()}
            </div>
          ) : (
            <Input
              value={formData.currentRole && typeof formData.currentRole === 'string' ? formData.currentRole.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : ""}
              onChange={(e) => handleChange("currentRole", e.target.value)}
              disabled
              className="bg-gray-50/50"
              placeholder="Current role (auto-fetched)"
            />
          )}
        </div>
      )}

      {/* Assigned To - Role Dropdown - Hidden for management unless lead is lost */}
      {(!isManagement || isLostLead) && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Assigned To(Role)</Label>
          {!shouldShowAsEditable('assignedTo') ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center capitalize">
              {(() => {
                const roleValue = Array.isArray(formData.assignedTo) ? formData.assignedTo[0]?.role : formData.assignedTo;
                return roleValue ? (typeof roleValue === 'string' ? roleValue.replace(/_/g, ' ') : String(roleValue)) : "-";
              })()}
            </div>
          ) : (
            <Select value={formData.assignedTo} onValueChange={(v) => handleChange("assignedTo", v)}>
<SelectTrigger className="bg-blue-50 border border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">                <SelectValue placeholder="Select Role" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                {getFilteredStaticRoles().map((role) => {
                  const isSameRole = !canSelectRole(role)
                  return (
                    <SelectItem
                      key={role}
                      value={role}
                      disabled={isSameRole}
                      className={isSameRole ? "opacity-50 cursor-not-allowed" : ""}
                    >
                      {isSameRole
                        ? `${role && typeof role === 'string' ? role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown Role'} (Can't select - same role)`
                        : role && typeof role === 'string' ? role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown Role'
                      }
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          )}
        </div>
      )}


      {/* Assign To - User Dropdown based on selected role - Hidden for management unless lead is lost */}
      {(!isManagement || isLostLead) && formData.assignedTo && (
        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Assign To(User) </Label>
          {!shouldShowAsEditable('assignToUser') ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {(() => {
                const assignToUserId = formData.assignToUser;
                if (!assignToUserId) return "-";

                if (typeof assignToUserId === 'string') {
                  const user = users.find(u => (u._id || u.user_id || u.id) === assignToUserId);
                  return user ? user.name : assignToUserId;
                }

                if (typeof assignToUserId === 'object') {
                  return assignToUserId.name || String(assignToUserId._id || assignToUserId.user_id || assignToUserId.id || "-");
                }

                return String(assignToUserId);
              })()}
            </div>
          ) : (
            <Select value={(() => {
              const assignToUser = formData.assignToUser;
              if (!assignToUser) return "";

              if (typeof assignToUser === 'string') {
                return assignToUser;
              }

              if (typeof assignToUser === 'object') {
                const id = String(assignToUser._id || assignToUser.user_id || assignToUser.id || "");
                return id;
              }
//test
              return String(assignToUser);
            })()} onValueChange={(v) => handleChange("assignToUser", v)}>
<SelectTrigger className="bg-blue-50 border border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">                {usersLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <SelectValue placeholder="Loading users..." />
                  </div>
                ) : (
                  <SelectValue placeholder="Select User" />
                )}
              </SelectTrigger>
              <SelectContent className="bg-white z-50 shadow-lg">
                {users
                  .filter(user => user.role === formData.assignedTo).length > 0 ? (
                  users
                    .filter(user => user.role === formData.assignedTo)
                    .map((user) => {
                      const userId = user._id || user.user_id || user.id;
                      return (
                        <SelectItem key={userId} value={String(userId)}>
                          {user.name} ({user.role ? (typeof user.role === 'string' ? user.role.replace(/_/g, ' ') : String(user.role)) : 'No role'})
                        </SelectItem>
                      );
                    })
                ) : (
                  <div className="px-2 py-1 text-sm text-gray-500 italic">
                    No users found for role: {typeof formData.assignedTo === 'string' ? formData.assignedTo : String(formData.assignedTo)}
                  </div>
                )}
              </SelectContent>
            </Select>
          )}
          {errors.assignToUser && !viewMode && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.assignToUser}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
