import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: number
  email: string
  fullName?: string | null
  initials?: string
  role?: 'super_admin' | 'staff'
  isActive?: boolean
}

interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  login: (user: User, token: string) => void
  logout: () => void
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: localStorage.getItem('access_token'),
      isAuthenticated: !!localStorage.getItem('access_token'),
      isLoading: false,
      error: null,

      setUser: (user) => set({ user }),
      setToken: (token) => {
        set({ token })
        if (token) {
          localStorage.setItem('access_token', token)
          set({ isAuthenticated: true })
        } else {
          localStorage.removeItem('access_token')
          set({ isAuthenticated: false })
        }
      },
      login: (user, token) => {
        set({ user, token, isAuthenticated: true, error: null })
        localStorage.setItem('access_token', token)
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false, error: null })
        localStorage.removeItem('access_token')
      },
      setError: (error) => set({ error }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
    }
  )
)
