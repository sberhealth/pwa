import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import { YearSelector } from '../components/YearSelector'
import { MONTHS, formatCurrency } from '../lib/utils'
import { TrendingUp, Calendar, Banknote } from 'lucide-react'

export function StatsPage() {
  const { settings, selectedYear, yearSummaries, isLoading } = useStore()
  
  const yearStats = useMemo(() => {
    if (!settings) return null
    
    let totalConsultations = 0
    let totalFull = 0
    let totalIncomplete = 0
    
    yearSummaries.forEach((summary) => {
      totalConsultations += summary.total
      totalFull += summary.fullConsult
      totalIncomplete += summary.incompleteConsult
    })
    
    const totalAmount =
      totalFull * settings.fullConsultationPrice +
      totalIncomplete * settings.incompleteConsultationPrice
    
    const monthsWithData = Array.from(yearSummaries.values()).filter(
      (s) => s.total > 0
    ).length
    
    const avgPerMonth = monthsWithData > 0 ? Math.round(totalConsultations / monthsWithData) : 0
    
    return {
      totalConsultations,
      totalFull,
      totalIncomplete,
      totalAmount,
      monthsWithData,
      avgPerMonth,
    }
  }, [settings, yearSummaries])
  
  if (isLoading || !settings || !yearStats) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse text-slate-400">Загрузка...</div>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <YearSelector />
      
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <Calendar size={18} />
            <span className="text-sm">Консультаций</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {yearStats.totalConsultations}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            за {selectedYear} год
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <Banknote size={18} />
            <span className="text-sm">Заработано</span>
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            {formatCurrency(yearStats.totalAmount)} ₽
          </div>
          <div className="text-xs text-slate-500 mt-1">
            за {selectedYear} год
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <TrendingUp size={18} />
            <span className="text-sm">В среднем</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {yearStats.avgPerMonth}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            консультаций/мес
          </div>
        </div>
        
        <div className="card p-4">
          <div className="text-sm text-slate-500 mb-2">Статистика</div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Полных:</span>
              <span className="font-medium">{yearStats.totalFull}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Неполных:</span>
              <span className="font-medium">{yearStats.totalIncomplete}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="card overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">По месяцам</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {MONTHS.map((month, index) => {
            const summary = yearSummaries.get(index)
            if (!summary || summary.total === 0) return null
            
            const amount =
              summary.fullConsult * settings.fullConsultationPrice +
              summary.incompleteConsult * settings.incompleteConsultationPrice
            
            return (
              <div key={index} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium text-slate-800">{month}</div>
                  <div className="text-xs text-slate-500">
                    {summary.fullConsult} полных, {summary.incompleteConsult} неполных
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-slate-800">
                    {summary.total} конс.
                  </div>
                  <div className="text-sm text-emerald-600 font-medium">
                    {formatCurrency(amount)} ₽
                  </div>
                </div>
              </div>
            )
          })}
          
          {yearStats.totalConsultations === 0 && (
            <div className="px-4 py-8 text-center text-slate-500">
              Нет данных за {selectedYear} год
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
