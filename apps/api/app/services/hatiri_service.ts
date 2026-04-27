import env from '#start/env'
import logger from '@adonisjs/core/services/logger'

export interface HatiriProduct {
  id: number
  name: string
  description?: string
  price?: string
  currency?: string | null
  categoryId?: number
  category?: {
    id: number
    organisationId: number
    name: string
    slug: string
    description?: string | null
    emoji?: string
    isActive: boolean
    createdAt: string
    updatedAt: string
  }
  imageUrl?: string | null
  bannerImage?: string | null
  images?: any[]
  organisationId: number
  isActive: boolean
  stock?: number
  stockUnit?: string | null
  variants?: any[]
  [key: string]: any
}

export default class HatiriService {
  private baseUrl = env.get('HATIRI_BASE_URL')
  private organisationId = env.get('HATIRI_ORGANISATION_ID')

  async fetchProducts(page: number = 1, limit: number = 50): Promise<{
    products: HatiriProduct[]
    total: number
    page: number
    limit: number
  }> {
    try {
      const url = new URL('/api/products', this.baseUrl)
      url.searchParams.append('organisationId', this.organisationId)
      url.searchParams.append('type', 'single')
      url.searchParams.append('page', page.toString())
      url.searchParams.append('limit', limit.toString())

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Hatiri API returned ${response.status}`)
      }

      const data:any = await response.json()

      logger.info({ page, limit }, 'Fetched products from Hatiri')

      // Extract products from nested data.data structure
      const products = data.data?.data || []
      const total = data.data?.meta?.total || data.total || 0

      return {
        products,
        total,
        page,
        limit,
      }
    } catch (error) {
      logger.error({ error }, 'Failed to fetch products from Hatiri')
      throw error
    }
  }
}
