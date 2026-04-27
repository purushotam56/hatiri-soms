import { login as loginRequest, logout as logoutRequest, signup as signupRequest } from '../services/authApi'
import { useUserAuthStore } from '../store/userAuthStore'
import { useAuthStore } from '../store/authStore'

export function useUserAuth() {
  const setLoading = useUserAuthStore((state) => state.setLoading)
  const setError = useUserAuthStore((state) => state.setError)
  const login = useUserAuthStore((state) => state.login)
  const logout = useUserAuthStore((state) => state.logout)
  const authLogin = useAuthStore((state) => state.login)
  const authLogout = useAuthStore((state) => state.logout)

  const userLogin = async (email: string, password: string) => {
    setLoading(true)
    setError(null)

    try {
      const data = await loginRequest({ email, password })

      if (data?.user && data?.token) {
        localStorage.clear()
        login(data.user, data.token)
        authLogin(data.user, data.token)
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

  const userSignup = async (email: string, fullName: string, password: string, passwordConfirmation: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true)
    setError(null)

    try {
      const data = await signupRequest({ email, fullName, password, passwordConfirmation })

      if (data?.user && data?.token) {
        localStorage.clear()
        login(data.user, data.token)
        authLogin(data.user, data.token)
        return { success: true }
      }

      setError('Invalid response from server')
      return { success: false, error: 'Invalid response from server' }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  const userLogout = async () => {
    setLoading(true)
    setError(null)

    try {
      const token = useAuthStore.getState().token

      if (token) {
        await logoutRequest(token)
      }

      logout()
      authLogout()
      localStorage.clear()
      return true
    } catch (err) {
      console.error('Logout failed:', err)
      logout()
      authLogout()
      localStorage.clear()
      return true
    } finally {
      setLoading(false)
    }
  }

  return {
    login: userLogin,
    signup: userSignup,
    logout: userLogout,
  }
}
