import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/utils'
import { Banknote } from 'lucide-react'

export function SummaryPanel() {
  const { settings, selectedMonth, yearSummaries } = useStore()
  
  if (!settings) return null
  
  const summary = yearSummaries.get(selectedMonth)
  
  if (!summary) return null
  
  const fullAmount = summary.fullConsult * settings.fullConsultationPrice
  const incompleteAmount = summary.incompleteConsult * settings.incompleteConsultationPrice
  const totalAmount = fullAmount + incompleteAmount
  
  return (
    <div className="card p-4 mb-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
          <Banknote className="text-blue-600" size={20} />
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-800">
            {formatCurrency(totalAmount)} ₽
          </div>
          <div className="text-sm text-slate-500">Сумма за месяц</div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-emerald-50 rounded-lg p-3">
          <div className="text-emerald-700 font-medium">{formatCurrency(fullAmount)} ₽</div>
          <div className="text-emerald-600/70 text-xs">
            {summary.fullConsult} полных × {settings.fullConsultationPrice}₽
          </div>
        </div>
        <div className="bg-amber-50 rounded-lg p-3">
          <div className="text-amber-700 font-medium">{formatCurrency(incompleteAmount)} ₽</div>
          <div className="text-amber-600/70 text-xs">
            {summary.incompleteConsult} неполных × {settings.incompleteConsultationPrice}₽
          </div>
        </div>
      </div>
    </div>
  )
}
