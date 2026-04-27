import env from '#start/env'
import { Redis } from 'ioredis'

export type HatiriProduct = {
  id: number
  name: string
  tags: string[]
  priority?: number
}

type CacheEntry = {
  expiresAt: number
  value: HatiriProduct[]
}

export default class ProductIntegrationService {
  private static inMemoryCache = new Map<string, CacheEntry>()
  private redis: Redis | null = null

  constructor() {
    const redisUrl = env.get('REDIS_URL')
    if (redisUrl) {
      this.redis = new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
      })
    }
  }

  async fetchProducts(storeId: string) {
    const cacheKey = `hatiri:products:${storeId}`

    const fromCache = await this.getFromCache(cacheKey)
    if (fromCache) {
      return fromCache
    }

    const baseUrl = env.get('HATIRI_BASE_URL')
    const endpoint = `${baseUrl}/products?store_id=${encodeURIComponent(storeId)}`
    const response = await fetch(endpoint)

    if (!response.ok) {
      throw new Error(`Hatiri product API failed with status ${response.status}`)
    }

    const data = (await response.json()) as HatiriProduct[]
    await this.setCache(cacheKey, data)

    return data
  }

  private async getFromCache(key: string): Promise<HatiriProduct[] | null> {
    if (this.redis) {
      try {
        await this.redis.connect()
        const value = await this.redis.get(key)
        if (value) {
          return JSON.parse(value) as HatiriProduct[]
        }
      } catch {
        this.redis = null
      }
    }

    const cached = ProductIntegrationService.inMemoryCache.get(key)
    if (!cached || cached.expiresAt <= Date.now()) {
      ProductIntegrationService.inMemoryCache.delete(key)
      return null
    }

    return cached.value
  }

  private async setCache(key: string, value: HatiriProduct[]) {
    const ttlSeconds = 300

    if (this.redis) {
      try {
        await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds)
        return
      } catch {
        this.redis = null
      }
    }

    ProductIntegrationService.inMemoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    })
  }
}
