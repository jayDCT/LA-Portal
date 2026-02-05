// Custom hook for role-based logic
import { useLeads } from "../../context/LeadsContext.jsx"

export function useLeadRoles() {
  const { getCurrentUserRole } = useLeads()

  const STATIC_ROLES = [
    "tele_caller",
    "land_executive",
    "analytics_team",
    "feasibility_team",
    "field_study_product_team",
    "l1_md",
    "cmo_cro",
    "legal",
    "liaison",
    "finance",
    "management_md_1st_level",
    "admin"
  ]

  const roleHierarchy = {
    'tele_caller': 1,
    'land_executive': 2,
    'analytics_team': 3,
    'feasibility_team': 4,
    'field_study_product_team': 5,
    'l1_md': 6,
    'cmo_cro': 7,
    'legal': 8,
    'liaison': 9,
    'finance': 10,
    'management_md_1st_level': 11,
    'admin': 12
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
    canSelectRole
  }
}
