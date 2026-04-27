import type User from '#models/user'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    adminUser?: User
    client?: {
      id: number
      hatiriStoreId: string
      apiKey: string
    }
  }
}
