// Custom hook for role-based logic
import { useLeads } from "../../context/LeadsContext.jsx"

export function useLeadRoles() {
  const { getCurrentUserRole } = useLeads()

  const getEffectiveRole = (role) => {
    if (!role) return role
    if (role === "analytics_team" || role === "field_study") return "feasibility_team"
    return role
  }

  const canViewSection = (sectionKey) => {
    const role = getEffectiveRole(getCurrentUserRole())

    if (role === "admin") return true

    // if (sectionKey === "call_history") {
    //   return ["tele_caller", "land_executive", "management", "liaison"].includes(role)
    // }

    // if (sectionKey === "notes_calls") {
    //   return ["tele_caller", "land_executive", "management", "liaison"].includes(role)
    // }

    return true
  }

  const canViewField = (fieldKey) => {
    const role = getEffectiveRole(getCurrentUserRole())

    if (role === "admin") return true

    if (fieldKey === "contactNumber") {
      return ["tele_caller", "land_executive", "management"].includes(role)
    }

    if (fieldKey === "mediatorName") {
      return ["tele_caller", "land_executive", "management"].includes(role)
    }

    return true
  }

  const STATIC_ROLES = [
    "tele_caller",
    "land_executive",
    // "analytics_team",
    "feasibility_team",
    "field_study",
    "l1_md",
    "cmo_cro",
    "legal",
    "liaison",
    "finance",
    "management",
    "admin"
  ]

  const roleHierarchy = {
    'tele_caller': 1,
    'land_executive': 2,
    // 'analytics_team': 3,
    'feasibility_team': 3,
    'field_study': 4,
    'l1_md': 5,
    'cmo_cro': 6,
    'legal': 7,
    'liaison': 8,
    'finance': 9,
    'management': 10,
    'admin': 11
  }

  const getFilteredStaticRoles = () => {
    const currentUserRole = getCurrentUserRole()
    const currentUserLevel = roleHierarchy[currentUserRole] || 1

    if (currentUserRole === 'admin') {
      return STATIC_ROLES
        .filter(role => role !== 'admin')
        .sort((a, b) => (roleHierarchy[a] || 12) - (roleHierarchy[b] || 12))
    }

    const filteredRoles = STATIC_ROLES
      .filter(role => (roleHierarchy[role] || 12) > currentUserLevel)
      .sort((a, b) => (roleHierarchy[a] || 12) - (roleHierarchy[b] || 12))
      .slice(0, 1)

    return filteredRoles
  }

  const canSelectRole = (role) => {
    const currentUserRole = getCurrentUserRole()
    return role !== currentUserRole
  }

  return {
    STATIC_ROLES,
    roleHierarchy,
    getFilteredStaticRoles,
    canSelectRole,
    getEffectiveRole,
    canViewSection,
    canViewField
  }
}
