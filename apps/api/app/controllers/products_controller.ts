import type { HttpContext } from '@adonisjs/core/http'
import HatiriService from '#services/hatiri_service'

export default class ProductsController {
  /**
   * Get products from Hatiri API with optional search
   * GET /api/v1/products?search=query&page=1&limit=20
   */
  async index({ request }: HttpContext) {
    try {
      const page = request.input('page', 1)
      const limit = request.input('limit', 20)

      const hatiriService = new HatiriService()
      const result = await hatiriService.fetchProducts(page, limit)

      return {
        success: true,
        data: result.products || [],
        total: result.total || 0,
        page: result.page || page,
        limit: result.limit || limit,
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch products',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }
}
