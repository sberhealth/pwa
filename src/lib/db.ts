import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

export interface DayData {
  consultations: number
  incomplete: number
}

export interface ConsultationRecord {
  id: string // format: "YYYY_MM_DD"
  year: number
  month: number
  day: number
  consultations: number
  incomplete: number
}

export interface Settings {
  id: 'app_settings'
  fullConsultationPrice: number
  incompleteConsultationPrice: number
  startYear: number
}

interface ConsultationsDB extends DBSchema {
  consultations: {
    key: string
    value: ConsultationRecord
    indexes: {
      'by-year-month': [number, number]
    }
  }
  settings: {
    key: string
    value: Settings
  }
}

const DB_NAME = 'consultations-db'
const DB_VERSION = 1

let dbInstance: IDBPDatabase<ConsultationsDB> | null = null

export async function getDB(): Promise<IDBPDatabase<ConsultationsDB>> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<ConsultationsDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Consultations store
      const consultationsStore = db.createObjectStore('consultations', {
        keyPath: 'id',
      })
      consultationsStore.createIndex('by-year-month', ['year', 'month'])

      // Settings store
      db.createObjectStore('settings', {
        keyPath: 'id',
      })
    },
  })

  return dbInstance
}

// Settings operations
export async function getSettings(): Promise<Settings> {
  const db = await getDB()
  const settings = await db.get('settings', 'app_settings')
  
  if (!settings) {
    const defaultSettings: Settings = {
      id: 'app_settings',
      fullConsultationPrice: 350,
      incompleteConsultationPrice: 175,
      startYear: 2025,
    }
    await db.put('settings', defaultSettings)
    return defaultSettings
  }
  
  return settings
}

export async function updateSettings(settings: Partial<Omit<Settings, 'id'>>): Promise<Settings> {
  const db = await getDB()
  const current = await getSettings()
  const updated: Settings = { ...current, ...settings }
  await db.put('settings', updated)
  return updated
}

// Consultation operations
export function getRecordId(year: number, month: number, day: number): string {
  return `${year}_${month}_${day}`
}

export async function getConsultation(year: number, month: number, day: number): Promise<ConsultationRecord | null> {
  const db = await getDB()
  const id = getRecordId(year, month, day)
  const record = await db.get('consultations', id)
  return record || null
}

export async function setConsultation(
  year: number,
  month: number,
  day: number,
  consultations: number,
  incomplete: number
): Promise<ConsultationRecord> {
  const db = await getDB()
  const id = getRecordId(year, month, day)
  const record: ConsultationRecord = {
    id,
    year,
    month,
    day,
    consultations,
    incomplete,
  }
  await db.put('consultations', record)
  return record
}

export async function getMonthConsultations(year: number, month: number): Promise<ConsultationRecord[]> {
  const db = await getDB()
  return db.getAllFromIndex('consultations', 'by-year-month', [year, month])
}

export async function getAllConsultations(): Promise<ConsultationRecord[]> {
  const db = await getDB()
  return db.getAll('consultations')
}

// Migration from localStorage
export async function migrateFromLocalStorage(): Promise<boolean> {
  const db = await getDB()
  
  // Check if migration already done
  const existingRecords = await db.getAll('consultations')
  if (existingRecords.length > 0) {
    return false // Already has data, skip migration
  }

  let migrated = false
  
  // Iterate through localStorage keys
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith('consultations_')) {
      const parts = key.split('_')
      if (parts.length === 3) {
        const year = parseInt(parts[1], 10)
        const month = parseInt(parts[2], 10)
        
        try {
          const data = JSON.parse(localStorage.getItem(key) || '{}')
          
          for (const [dayStr, dayData] of Object.entries(data)) {
            const day = parseInt(dayStr, 10)
            const { consultations = 0, incomplete = 0 } = dayData as DayData
            
            if (consultations > 0 || incomplete > 0) {
              await setConsultation(year, month, day, consultations, incomplete)
              migrated = true
            }
          }
        } catch {
          console.warn(`Failed to migrate data for key: ${key}`)
        }
      }
    }
  }
  
  return migrated
}

// Export data format interface
export interface ExportData {
  version: number
  exportDate: string
  consultations: Record<string, {
    year: number
    month: number
    day: number
    consultations: number
    incomplete: number
  }>
}

// Import consultations from JSON export file
export async function importFromJson(jsonData: ExportData): Promise<{ imported: number; skipped: number }> {
  if (!jsonData || typeof jsonData !== 'object') {
    throw new Error('Неверный формат файла')
  }
  
  if (!jsonData.consultations || typeof jsonData.consultations !== 'object') {
    throw new Error('Файл не содержит данных консультаций')
  }
  
  let imported = 0
  let skipped = 0
  
  for (const [id, record] of Object.entries(jsonData.consultations)) {
    try {
      const { year, month, day, consultations, incomplete } = record
      
      // Validate data
      if (
        typeof year !== 'number' ||
        typeof month !== 'number' ||
        typeof day !== 'number' ||
        typeof consultations !== 'number' ||
        typeof incomplete !== 'number'
      ) {
        skipped++
        continue
      }
      
      // Skip empty records
      if (consultations <= 0 && incomplete <= 0) {
        skipped++
        continue
      }
      
      await setConsultation(year, month, day, consultations, incomplete)
      imported++
    } catch (error) {
      console.warn(`Failed to import record ${id}:`, error)
      skipped++
    }
  }
  
  return { imported, skipped }
}
