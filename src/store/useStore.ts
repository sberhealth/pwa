import { create } from 'zustand'
import {
  getSettings,
  updateSettings as updateSettingsDB,
  getMonthConsultations,
  setConsultation,
  migrateFromLocalStorage,
  type Settings,
  type ConsultationRecord,
} from '../lib/db'

interface MonthSummary {
  total: number
  fullConsult: number
  incompleteConsult: number
}

interface AppState {
  // Settings
  settings: Settings | null
  isLoading: boolean
  error: string | null

  // Current selection
  selectedYear: number
  selectedMonth: number

  // Consultations data
  monthConsultations: ConsultationRecord[]
  yearSummaries: Map<number, MonthSummary>

  // Actions
  initialize: () => Promise<void>
  loadSettings: () => Promise<void>
  updateSettings: (settings: Partial<Omit<Settings, 'id'>>) => Promise<void>
  setSelectedYear: (year: number) => void
  setSelectedMonth: (month: number) => void
  loadMonthConsultations: () => Promise<void>
  updateConsultation: (day: number, consultations: number, incomplete: number) => Promise<void>
  calculateYearSummaries: () => Promise<void>
}

const currentDate = new Date()

export const useStore = create<AppState>((set, get) => ({
  settings: null,
  isLoading: true,
  error: null,
  selectedYear: currentDate.getFullYear(),
  selectedMonth: currentDate.getMonth(),
  monthConsultations: [],
  yearSummaries: new Map(),

  initialize: async () => {
    try {
      set({ isLoading: true, error: null })
      
      // Migrate data from localStorage if needed
      await migrateFromLocalStorage()
      
      // Load settings
      const settings = await getSettings()
      set({ settings })
      
      // Load current month data
      await get().loadMonthConsultations()
      await get().calculateYearSummaries()
      
      set({ isLoading: false })
    } catch (error) {
      console.error('Failed to initialize:', error)
      set({ error: 'Ошибка инициализации приложения', isLoading: false })
    }
  },

  loadSettings: async () => {
    const settings = await getSettings()
    set({ settings })
  },

  updateSettings: async (newSettings) => {
    const settings = await updateSettingsDB(newSettings)
    set({ settings })
  },

  setSelectedYear: (year) => {
    set({ selectedYear: year })
    get().loadMonthConsultations()
    get().calculateYearSummaries()
  },

  setSelectedMonth: (month) => {
    set({ selectedMonth: month })
    get().loadMonthConsultations()
  },

  loadMonthConsultations: async () => {
    const { selectedYear, selectedMonth } = get()
    const consultations = await getMonthConsultations(selectedYear, selectedMonth)
    set({ monthConsultations: consultations })
  },

  updateConsultation: async (day, consultations, incomplete) => {
    const { selectedYear, selectedMonth } = get()
    await setConsultation(selectedYear, selectedMonth, day, consultations, incomplete)
    await get().loadMonthConsultations()
    await get().calculateYearSummaries()
  },

  calculateYearSummaries: async () => {
    const { selectedYear } = get()
    const summaries = new Map<number, MonthSummary>()

    for (let month = 0; month < 12; month++) {
      const consultations = await getMonthConsultations(selectedYear, month)
      
      let total = 0
      let incompleteConsult = 0

      for (const record of consultations) {
        total += record.consultations
        incompleteConsult += record.incomplete
      }

      summaries.set(month, {
        total,
        fullConsult: total - incompleteConsult,
        incompleteConsult,
      })
    }

    set({ yearSummaries: summaries })
  },
}))
