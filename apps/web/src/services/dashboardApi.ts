import { useAuthStore } from '../store/authStore'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

export type DashboardStats = {
  orders: number
  customers: number
  products: number
  activeProducts: number
  revenue: number
}

export type DashboardRecentOrder = {
  id: number
  orderNumber: string
  customerName: string
  status: string
  total: number
  createdAt: string
  itemCount: number
}

export type DashboardTopCustomer = {
  id: number
  firstName: string
  lastName: string
  phone: string
  totalSpent: number
  orderCount: number
}

export type DashboardStateSummary = {
  state: string
  orderCount: number
  orderShare: number
}

export type DashboardResponse = {
  stats: DashboardStats
  recentOrders: DashboardRecentOrder[]
  topCustomers: DashboardTopCustomer[]
  stateSummaries: DashboardStateSummary[]
}

export type DashboardFilters = {
  startDate?: string | null
  endDate?: string | null
}

export async function getDashboard(filters: DashboardFilters = {}): Promise<DashboardResponse> {
  const token = useAuthStore.getState().token
  const params = new URLSearchParams()

  if (filters.startDate) {
    params.set('startDate', filters.startDate)
  }

  if (filters.endDate) {
    params.set('endDate', filters.endDate)
  }

  const query = params.toString()
  const response = await fetch(`${baseUrl}/api/admin/dashboard${query ? `?${query}` : ''}`, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  const body = await response.json().catch(() => null)

  if (!response.ok || body?.success === false) {
    throw new Error(body?.message || `Request failed: ${response.status}`)
  }

  return (body?.data ?? {
    stats: { orders: 0, customers: 0, products: 0, activeProducts: 0, revenue: 0 },
    recentOrders: [],
    topCustomers: [],
    stateSummaries: [],
  }) as DashboardResponse
}
