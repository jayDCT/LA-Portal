// Shared Section Header Component
export function SectionHeader({ title, icon: Icon }) {
  return (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
      {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
      <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
    </div>
  )
}
