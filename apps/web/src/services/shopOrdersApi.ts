import { useAuthStore } from '../store/authStore'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

const resolveAssetUrl = (value?: string | null) => {
  if (!value) {
    return ''
  }

  if (/^https?:\/\//i.test(value)) {
    return value
  }

  return new URL(value.startsWith('/') ? value : `/${value}`, baseUrl).toString()
}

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

async function apiFetchResponse(path: string, init?: RequestInit) {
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

  return body
}

export type AdminOrderItem = {
  id: number
  orderId: number
  shopProductId: number | null
  productName: string
  productSlug: string
  imageUrl: string
  size: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export type AdminOrderCustomer = {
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
}

export type AdminOrder = {
  id: number
  orderNumber: string
  customerId: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  paymentMethod: 'cod'
  paymentStatus: 'pending' | 'paid'
  subtotal: number
  total: number
  currency: string
  notes: string | null
  createdAt: string
  updatedAt: string | null
  customer: AdminOrderCustomer
  items: AdminOrderItem[]
}

export type AdminOrderListResponse = {
  data: AdminOrder[]
  meta: {
    total: number
    perPage: number
    currentPage: number
    lastPage: number
  }
}

export type AdminOrderFilters = {
  search?: string
  startDate?: string | null
  endDate?: string | null
}

function normalizeOrder(order: AdminOrder): AdminOrder {
  return {
    ...order,
    items: order.items.map((item) => ({
      ...item,
      imageUrl: resolveAssetUrl(item.imageUrl),
    })),
  }
}

export async function getOrders(page = 1, perPage = 10, filters: AdminOrderFilters | string = '') {
  const normalizedFilters = typeof filters === 'string' ? { search: filters } : filters
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
  })

  if (normalizedFilters.search?.trim()) {
    params.set('search', normalizedFilters.search.trim())
  }

  if (normalizedFilters.startDate) {
    params.set('startDate', normalizedFilters.startDate)
  }

  if (normalizedFilters.endDate) {
    params.set('endDate', normalizedFilters.endDate)
  }

  const response = await apiFetchResponse(`/api/admin/orders?${params.toString()}`)

  return {
    data: (response.data ?? []).map((order: AdminOrder) => normalizeOrder(order)),
    meta: response.meta ?? {
      total: 0,
      perPage,
      currentPage: page,
      lastPage: 1,
    },
  } as AdminOrderListResponse
}

export async function updateOrder(
  id: number,
  payload: Partial<Pick<AdminOrder, 'status' | 'paymentStatus' | 'notes'>>
) {
  const order = (await apiFetch(`/api/admin/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })) as AdminOrder

  return normalizeOrder(order)
}

export async function exportOrdersCsv(filters: AdminOrderFilters = {}) {
  const token = useAuthStore.getState().token
  const params = new URLSearchParams()

  if (filters.search?.trim()) {
    params.set('search', filters.search.trim())
  }

  if (filters.startDate) {
    params.set('startDate', filters.startDate)
  }

  if (filters.endDate) {
    params.set('endDate', filters.endDate)
  }

  const query = params.toString()
  const response = await fetch(`${baseUrl}/api/admin/orders/export${query ? `?${query}` : ''}`, {
    headers: {
      Accept: 'text/csv',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.message || `Export failed: ${response.status}`)
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}