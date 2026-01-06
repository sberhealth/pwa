import { useState, useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import { Save, Settings, RefreshCw, Upload } from 'lucide-react'
import { importFromJson, type ExportData } from '../lib/db'

export function SettingsPage() {
  const { settings, updateSettings, isLoading, loadMonthConsultations, calculateYearSummaries } = useStore()
  
  const [fullPrice, setFullPrice] = useState('')
  const [incompletePrice, setIncompletePrice] = useState('')
  const [startYear, setStartYear] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  useEffect(() => {
    if (settings) {
      setFullPrice(String(settings.fullConsultationPrice))
      setIncompletePrice(String(settings.incompleteConsultationPrice))
      setStartYear(String(settings.startYear))
    }
  }, [settings])
  
  const handleSave = async () => {
    setIsSaving(true)
    setSaved(false)
    
    try {
      await updateSettings({
        fullConsultationPrice: Math.max(0, parseInt(fullPrice, 10) || 0),
        incompleteConsultationPrice: Math.max(0, parseInt(incompletePrice, 10) || 0),
        startYear: Math.max(2000, parseInt(startYear, 10) || 2025),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setIsSaving(false)
    }
  }
  
  const handleReset = () => {
    if (settings) {
      setFullPrice(String(settings.fullConsultationPrice))
      setIncompletePrice(String(settings.incompleteConsultationPrice))
      setStartYear(String(settings.startYear))
    }
  }
  
  const handleImportClick = () => {
    fileInputRef.current?.click()
  }
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setIsImporting(true)
    setImportResult(null)
    setImportError(null)
    
    try {
      const text = await file.text()
      const data = JSON.parse(text) as ExportData
      const result = await importFromJson(data)
      setImportResult(result)
      
      // Refresh data after import
      await loadMonthConsultations()
      await calculateYearSummaries()
    } catch (error) {
      console.error('Import failed:', error)
      setImportError(error instanceof Error ? error.message : 'Ошибка импорта данных')
    } finally {
      setIsImporting(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }
  
  if (isLoading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin text-blue-500">
          <RefreshCw size={32} />
        </div>
      </div>
    )
  }
  
  const hasChanges =
    fullPrice !== String(settings.fullConsultationPrice) ||
    incompletePrice !== String(settings.incompleteConsultationPrice) ||
    startYear !== String(settings.startYear)
  
  return (
    <div className="space-y-6">
      <div className="card p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
            <Settings className="text-slate-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Настройки</h2>
            <p className="text-sm text-slate-500">Параметры расчёта оплаты</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Цена полной консультации (₽)
            </label>
            <input
              type="number"
              min="0"
              value={fullPrice}
              onChange={(e) => setFullPrice(e.target.value)}
              className="input"
              placeholder="350"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Цена неполной консультации (₽)
            </label>
            <input
              type="number"
              min="0"
              value={incompletePrice}
              onChange={(e) => setIncompletePrice(e.target.value)}
              className="input"
              placeholder="175"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Начальный год учёта
            </label>
            <input
              type="number"
              min="2000"
              max={new Date().getFullYear()}
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
              className="input"
              placeholder="2025"
            />
          </div>
        </div>
      </div>
      
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={!hasChanges || isSaving}
          className="btn-primary flex-1"
        >
          {isSaving ? (
            <RefreshCw className="animate-spin mr-2" size={18} />
          ) : (
            <Save className="mr-2" size={18} />
          )}
          {saved ? 'Сохранено!' : 'Сохранить'}
        </button>
        
        <button
          onClick={handleReset}
          disabled={!hasChanges}
          className="btn-secondary"
        >
          Сбросить
        </button>
      </div>
      
      {saved && (
        <div className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-lg text-sm font-medium text-center">
          Настройки успешно сохранены
        </div>
      )}
      
      <div className="card p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <Upload className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Импорт данных</h2>
            <p className="text-sm text-slate-500">Восстановление из резервной копии</p>
          </div>
        </div>
        
        <p className="text-sm text-slate-600 mb-4">
          Импортируйте данные консультаций из JSON-файла, экспортированного из старой версии приложения.
          Существующие записи будут перезаписаны.
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
        
        <button
          onClick={handleImportClick}
          disabled={isImporting}
          className="btn-secondary w-full"
        >
          {isImporting ? (
            <>
              <RefreshCw className="animate-spin mr-2" size={18} />
              Импорт...
            </>
          ) : (
            <>
              <Upload className="mr-2" size={18} />
              Выбрать файл
            </>
          )}
        </button>
        
        {importResult && (
          <div className="mt-4 bg-emerald-50 text-emerald-700 px-4 py-3 rounded-lg text-sm">
            <p className="font-medium">Импорт завершён</p>
            <p>Импортировано записей: {importResult.imported}</p>
            {importResult.skipped > 0 && (
              <p>Пропущено: {importResult.skipped}</p>
            )}
          </div>
        )}
        
        {importError && (
          <div className="mt-4 bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
            <p className="font-medium">Ошибка импорта</p>
            <p>{importError}</p>
          </div>
        )}
      </div>
    </div>
  )
}
