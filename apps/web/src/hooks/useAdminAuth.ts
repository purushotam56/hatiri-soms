import { tuyau } from '../services/tuyauClient'
import { useAuthStore } from '../store/authStore'

export function useAdminAuth() {
  const setLoading = useAuthStore((state) => state.setLoading)
  const setError = useAuthStore((state) => state.setError)
  const login = useAuthStore((state) => state.login)
  const logout = useAuthStore((state) => state.logout)

  const adminLogin = async (email: string, password: string) => {
    setLoading(true)
    setError(null)

    try {
      const [data, error] = await tuyau.api.adminAuth.login({
        body: { email, password },
      }).safe()

      if (error) {
        setError(error.message || 'Failed to login')
        return false
      }

      if (data?.user && data?.token) {
        localStorage.clear()
        login(data.user as any, data.token)
        return true
      }

      setError('Invalid response from server')
      return false
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      return false
    } finally {
      setLoading(false)
    }
  }

  const adminLogout = async () => {
    setLoading(true)
    setError(null)

    try {
      const [, error] = await (tuyau.api.adminAuth.logout as any)({}).safe()

      if (error) {
        console.error('Logout error:', error.message)
      }

      logout()
      localStorage.clear()
      return true
    } catch (err) {
      console.error('Logout failed:', err)
      logout()
      localStorage.clear()
      return true
    } finally {
      setLoading(false)
    }
  }

  return {
    login: adminLogin,
    logout: adminLogout,
  }
}
