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

export type StaffUser = {
  id: number
  email: string
  fullName: string | null
  role: 'super_admin' | 'staff'
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string | null
}

export type CreateStaffPayload = {
  email: string
  fullName: string
  password: string
  role?: 'super_admin' | 'staff'
  isActive?: boolean
}

export type UpdateStaffPayload = {
  fullName?: string
  password?: string
  role?: 'super_admin' | 'staff'
  isActive?: boolean
}

export async function getStaffUsers() {
  return apiFetch('/api/admin/staff') as Promise<StaffUser[]>
}

export async function createStaffUser(payload: CreateStaffPayload) {
  return apiFetch('/api/admin/staff', {
    method: 'POST',
    body: JSON.stringify(payload),
  }) as Promise<StaffUser>
}

export async function updateStaffUser(id: number, payload: UpdateStaffPayload) {
  return apiFetch(`/api/admin/staff/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }) as Promise<StaffUser>
}

export async function deleteStaffUser(id: number) {
  return apiFetch(`/api/admin/staff/${id}`, {
    method: 'DELETE',
  }) as Promise<{ message: string }>
}
