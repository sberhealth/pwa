import { useState, useCallback } from 'react'
import { useStore } from '../store/useStore'
import { getDaysInMonth, formatDate, getDayStatus, cn } from '../lib/utils'
import { Edit3, Check, X } from 'lucide-react'

interface EditingCell {
  day: number
  field: 'consultations' | 'incomplete'
  value: string
}

export function ConsultationTable() {
  const { selectedYear, selectedMonth, monthConsultations, updateConsultation } = useStore()
  const [editing, setEditing] = useState<EditingCell | null>(null)
  
  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth)
  
  const getConsultationForDay = useCallback(
    (day: number) => {
      return monthConsultations.find((c) => c.day === day)
    },
    [monthConsultations]
  )
  
  const handleCellClick = (day: number, field: 'consultations' | 'incomplete') => {
    const record = getConsultationForDay(day)
    const currentValue = record ? record[field] : 0
    setEditing({ day, field, value: String(currentValue) })
  }
  
  const handleSave = async () => {
    if (!editing) return
    
    const newValue = Math.max(0, parseInt(editing.value, 10) || 0)
    const record = getConsultationForDay(editing.day)
    
    let consultations = record?.consultations || 0
    let incomplete = record?.incomplete || 0
    
    if (editing.field === 'consultations') {
      consultations = newValue
      if (incomplete > consultations) {
        incomplete = consultations
      }
    } else {
      incomplete = Math.min(newValue, consultations)
    }
    
    await updateConsultation(editing.day, consultations, incomplete)
    setEditing(null)
  }
  
  const handleCancel = () => {
    setEditing(null)
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }
  
  // Calculate totals
  const totals = monthConsultations.reduce(
    (acc, record) => ({
      consultations: acc.consultations + record.consultations,
      incomplete: acc.incomplete + record.incomplete,
    }),
    { consultations: 0, incomplete: 0 }
  )
  
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-blue-500 text-white">
              <th className="px-3 py-3 text-left font-medium">Дата</th>
              <th className="px-3 py-3 text-center font-medium">Консультации</th>
              <th className="px-3 py-3 text-center font-medium">Неполные</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const record = getConsultationForDay(day)
              const status = getDayStatus(selectedYear, selectedMonth, day)
              
              return (
                <tr
                  key={day}
                  className={cn(
                    'border-b border-slate-100 last:border-0',
                    status === 'today' && 'bg-blue-50',
                    status === 'past' && 'bg-slate-50/50 text-slate-500',
                    status === 'future' && 'bg-emerald-50/30'
                  )}
                >
                  <td className="px-3 py-2.5 font-medium">
                    {formatDate(selectedYear, selectedMonth, day)}
                    {status === 'today' && (
                      <span className="ml-2 text-xs text-blue-600 font-semibold">Сегодня</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {editing?.day === day && editing.field === 'consultations' ? (
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          min="0"
                          value={editing.value}
                          onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                          onKeyDown={handleKeyDown}
                          className="w-16 px-2 py-1 text-center border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                        <button
                          onClick={handleSave}
                          className="p-1 text-emerald-600 hover:bg-emerald-100 rounded"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={handleCancel}
                          className="p-1 text-red-600 hover:bg-red-100 rounded"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleCellClick(day, 'consultations')}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded hover:bg-slate-100 transition-colors group"
                      >
                        <span className="font-medium">{record?.consultations || 0}</span>
                        <Edit3
                          size={14}
                          className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </button>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {editing?.day === day && editing.field === 'incomplete' ? (
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max={record?.consultations || 0}
                          value={editing.value}
                          onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                          onKeyDown={handleKeyDown}
                          className="w-16 px-2 py-1 text-center border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                        <button
                          onClick={handleSave}
                          className="p-1 text-emerald-600 hover:bg-emerald-100 rounded"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={handleCancel}
                          className="p-1 text-red-600 hover:bg-red-100 rounded"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleCellClick(day, 'incomplete')}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded hover:bg-slate-100 transition-colors group"
                      >
                        <span className="font-medium">{record?.incomplete || 0}</span>
                        <Edit3
                          size={14}
                          className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-semibold">
              <td className="px-3 py-3">Итого</td>
              <td className="px-3 py-3 text-center">{totals.consultations}</td>
              <td className="px-3 py-3 text-center">{totals.incomplete}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
