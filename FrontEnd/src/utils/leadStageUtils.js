/**
 * Lead Stage Color Utilities
 * Centralized color patterns for consistent lead stage display across the application
 */

export const getLeadStageBadge = (stage) => {
  if (!stage) return 'bg-gray-100 text-gray-700';
  
  const normalizedStage = stage.toString().toLowerCase().trim();
  
  const stageColorMap = {
    'enquired': 'bg-blue-100 text-blue-700',
    'lead allocated': 'bg-purple-100 text-purple-700',
    'lead_allocated': 'bg-purple-100 text-purple-700',
    'first called': 'bg-green-100 text-green-700',
    'first_called': 'bg-green-100 text-green-700',
    'site visit': 'bg-emerald-100 text-emerald-700',
    'site_visit': 'bg-emerald-100 text-emerald-700',
    'lost': 'bg-red-100 text-red-700',
    'hold': 'bg-amber-100 text-amber-700',
    'pending': 'bg-orange-100 text-orange-700',
    'hot': 'bg-red-100 text-red-700',
    'warm': 'bg-yellow-100 text-yellow-700',
    'cold': 'bg-blue-100 text-blue-700',
    'management hot': 'bg-red-100 text-red-700',
    'management_hot': 'bg-red-100 text-red-700',
    'step1': 'bg-indigo-100 text-indigo-700',
    'step 1': 'bg-indigo-100 text-indigo-700',
    'approved': 'bg-green-100 text-green-700',
    'purchased': 'bg-blue-100 text-blue-700',
    'rejected': 'bg-red-100 text-red-700'
  };
  
  return stageColorMap[normalizedStage] || 'bg-gray-100 text-gray-700';
};

export const getLeadStageDisplay = (stage) => {
  if (!stage) return '—';
  
  // Convert underscores and camelCase to readable format
  return stage
    .toString()
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
};
