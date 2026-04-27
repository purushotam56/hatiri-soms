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

export type AdminState = {
  id: number
  name: string
  code: string
  isActive: boolean
  createdAt: string
  updatedAt: string | null
}

export type AdminPincode = {
  id: number
  stateId: number
  code: string
  isActive: boolean
  createdAt: string
  updatedAt: string | null
}

export type AdminPincodeImportResult = {
  importedCount: number
  duplicateCount: number
  invalidCount: number
  totalRows: number
  invalidRows?: Array<{
    rowNumber: number
    rowData: string
    reason: string
  }>
}

export async function getAdminStates() {
  return apiFetch('/api/admin/locations/states') as Promise<AdminState[]>
}

export async function updateAdminStateStatus(id: number, isActive: boolean) {
  return apiFetch(`/api/admin/locations/states/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  }) as Promise<AdminState>
}

export async function getAdminPincodes(stateId: number) {
  return apiFetch(`/api/admin/locations/pincodes?stateId=${stateId}`) as Promise<AdminPincode[]>
}

export async function createAdminPincode(stateId: number, code: string, isActive = true) {
  return apiFetch('/api/admin/locations/pincodes', {
    method: 'POST',
    body: JSON.stringify({ stateId, code, isActive }),
  }) as Promise<AdminPincode>
}

export async function importAdminPincodesCsv(stateId: number | null, file: File) {
  const token = useAuthStore.getState().token
  const formData = new FormData()
  if (stateId) {
    formData.append('stateId', String(stateId))
  }
  formData.append('file', file)

  const response = await fetch(`${baseUrl}/api/admin/locations/pincodes/import`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  })

  const body = await response.json().catch(() => null)

  if (!response.ok || body?.success === false) {
    throw new Error(body?.message || `Request failed: ${response.status}`)
  }

  return (body?.data ?? body) as AdminPincodeImportResult
}

export async function updateAdminPincode(id: number, payload: { code?: string; isActive?: boolean }) {
  return apiFetch(`/api/admin/locations/pincodes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }) as Promise<AdminPincode>
}

export async function updateAdminPincodeStatus(id: number, isActive: boolean) {
  return apiFetch(`/api/admin/locations/pincodes/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  }) as Promise<AdminPincode>
}

export async function deleteAdminPincode(id: number) {
  return apiFetch(`/api/admin/locations/pincodes/${id}`, {
    method: 'DELETE',
  }) as Promise<{ message: string }>
}
