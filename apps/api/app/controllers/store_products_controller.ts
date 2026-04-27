import type { HttpContext } from '@adonisjs/core/http'
import ShopProduct from '#models/shop_product'
import { serializeShopProduct } from '#services/shop_product_serializer'

export default class StoreProductsController {
  async index({ request }: HttpContext) {
    const featuredOnly = request.input('featured') === 'true'

    const query = ShopProduct.query()
      .where('is_active', true)
      .preload('bannerUpload')
      .preload('productImages', (builder) => {
        builder.preload('upload').orderBy('sort_order', 'asc').orderBy('id', 'asc')
      })
      .orderBy('sort_order', 'asc')
      .orderBy('id', 'asc')

    if (featuredOnly) {
      query.where('is_featured', true)
    }

    const products = await query

    return {
      success: true,
      data: products.map(serializeShopProduct),
    }
  }

  async show({ params, response }: HttpContext) {
    const product = await ShopProduct.query()
      .where('slug', params.slug)
      .where('is_active', true)
      .preload('bannerUpload')
      .preload('productImages', (builder) => {
        builder.preload('upload').orderBy('sort_order', 'asc').orderBy('id', 'asc')
      })
      .first()

    if (!product) {
      return response.notFound({
        success: false,
        message: 'Shop product not found',
      })
    }

    return {
      success: true,
      data: serializeShopProduct(product),
    }
  }
}