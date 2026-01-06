import { useStore } from '../store/useStore'
import { MONTHS_SHORT, cn } from '../lib/utils'

export function MonthSelector() {
  const { selectedMonth, setSelectedMonth, yearSummaries } = useStore()
  
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-4">
      {MONTHS_SHORT.map((month, index) => {
        const summary = yearSummaries.get(index)
        const hasData = summary && summary.total > 0
        
        return (
          <button
            key={index}
            onClick={() => setSelectedMonth(index)}
            className={cn(
              'relative px-2 py-2 rounded-lg text-sm font-medium transition-all',
              index === selectedMonth
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            )}
          >
            <span>{month}</span>
            {hasData && (
              <span
                className={cn(
                  'absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full text-xs flex items-center justify-center font-semibold',
                  index === selectedMonth
                    ? 'bg-white text-blue-600'
                    : 'bg-blue-500 text-white'
                )}
              >
                {summary.total}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
