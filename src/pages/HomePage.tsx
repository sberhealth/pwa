import { YearSelector } from '../components/YearSelector'
import { MonthSelector } from '../components/MonthSelector'
import { SummaryPanel } from '../components/SummaryPanel'
import { ConsultationTable } from '../components/ConsultationTable'
import { useStore } from '../store/useStore'
import { Loader2 } from 'lucide-react'

export function HomePage() {
  const { isLoading, error } = useStore()
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={40} />
        <p className="text-slate-500">Загрузка...</p>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="card p-6 text-center">
        <p className="text-red-600 font-medium">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary mt-4"
        >
          Перезагрузить
        </button>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <YearSelector />
      <MonthSelector />
      <SummaryPanel />
      <ConsultationTable />
    </div>
  )
}
