import { useStore } from '../store/useStore'
import { getAvailableYears, cn } from '../lib/utils'

export function YearSelector() {
  const { settings, selectedYear, setSelectedYear } = useStore()
  
  if (!settings) return null
  
  const years = getAvailableYears(settings.startYear)
  
  return (
    <div className="flex justify-center gap-2 mb-4">
      {years.map((year) => (
        <button
          key={year}
          onClick={() => setSelectedYear(year)}
          className={cn(
            'px-5 py-1.5 rounded-full text-sm font-medium transition-all',
            year === selectedYear
              ? 'bg-slate-800 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          )}
        >
          {year}
        </button>
      ))}
    </div>
  )
}
