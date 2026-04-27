import { useAuthStore } from '../store/authStore'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

async function apiFetch(path: string, init?: RequestInit) {
  const token = useAuthStore.getState().token

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  })

  const body = await response.json().catch(() => null)

  if (!response.ok || body?.success === false) {
    throw new Error(body?.message || `Request failed: ${response.status}`)
  }

  return body?.data ?? body
}

export type AdminCustomer = {
  id: number
  firstName: string
  lastName: string
  phone: string
  email: string | null
  addressLine1: string
  addressLine2: string | null
  city: string
  state: string
  postalCode: string
  notes: string | null
  createdAt: string
  updatedAt: string | null
  orderCount: number
  totalSpent: number
  lastOrderAt: string | null
}

export type AdminCustomerFilters = {
  startDate?: string | null
  endDate?: string | null
}

export async function getCustomers(filters: AdminCustomerFilters = {}) {
  const params = new URLSearchParams()

  if (filters.startDate) {
    params.set('startDate', filters.startDate)
  }

  if (filters.endDate) {
    params.set('endDate', filters.endDate)
  }

  const query = params.toString()

  return apiFetch(`/api/admin/customers${query ? `?${query}` : ''}`) as Promise<AdminCustomer[]>
}