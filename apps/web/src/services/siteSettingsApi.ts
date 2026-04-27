import { useAuthStore } from '../store/authStore'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

async function apiFetch(path: string, init?: RequestInit) {
  const token = useAuthStore.getState().token
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  })
  return response.json()
}

export type SiteSettings = {
  headScript: string | null
  facebookPixelId: string | null
  facebookAccessToken: string | null
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const res = await apiFetch('/api/admin/site-settings')
  return res.data ?? { headScript: null, facebookPixelId: null, facebookAccessToken: null }
}

export async function updateSiteSettings(data: SiteSettings): Promise<SiteSettings> {
  const res = await apiFetch('/api/admin/site-settings', {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
  return res.data ?? { headScript: null, facebookPixelId: null, facebookAccessToken: null }
}
