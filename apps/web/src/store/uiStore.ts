import { create } from 'zustand'

interface UIStore {
  // Global loading state
  isLoading: boolean
  setLoading: (loading: boolean) => void

  // Global error state
  error: string | null
  setError: (error: string | null) => void

  // Modal states
  showModal: (id: string) => void
  hideModal: (id: string) => void
  openModals: Set<string>
}

export const useUIStore = create<UIStore>((set) => ({
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),

  error: null,
  setError: (error) => set({ error }),

  openModals: new Set(),
  showModal: (id) =>
    set((state) => ({
      openModals: new Set([...state.openModals, id]),
    })),
  hideModal: (id) =>
    set((state) => {
      const next = new Set(state.openModals)
      next.delete(id)
      return { openModals: next }
    }),
}))
