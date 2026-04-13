// Shared Checkbox Tile Component
export function CheckboxTile({ label, checked, onChange, disabled = false, dataEditable = false }) {
  return (
    <div className={`flex items-center space-x-3 p-3 border rounded-lg transition-all ${
      checked 
        ? 'bg-indigo-50 border-indigo-200' 
        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
    } ${disabled && !checked ? 'opacity-50 cursor-not-allowed' : dataEditable ? 'cursor-pointer' : 'cursor-default'}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 focus:ring-2"
      />
      <label className={`text-sm font-medium ${
        checked ? 'text-indigo-900' : 'text-gray-700'
      } ${disabled && !checked ? 'cursor-not-allowed' : dataEditable ? 'cursor-pointer' : 'cursor-default'}`}>
        {label}
      </label>
    </div>
  )
}
