import { createTuyau } from '@tuyau/core/client'
import { useAuthStore } from '../store/authStore'
import {registry} from '@hatirisoms/api/registry'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

export const tuyau = createTuyau({
  baseUrl,
  registry,
  headers: { Accept: 'application/json' },
  hooks: {
    beforeRequest: [
      (request) => {
        const token = useAuthStore.getState().token
        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`)
        }
      },
    ],
  },
})

/**
 * Type helpers for Tuyau responses
 */
// export type { InferRequestType, InferResponseType, InferErrorType } from '@tuyau/client'
