import type { HttpContext } from '@adonisjs/core/http'
import ProductMapping from '#models/product_mapping'

export default class ProductMappingsController {
  /**
   * Get all product mappings
   * GET /api/admin/product-mappings
   */
  async index({ }: HttpContext) {
    const mappings = await ProductMapping.all()
    return {
      success: true,
      data: mappings,
    }
  }

  /**
   * Get single product mapping
   * GET /api/admin/product-mappings/:id
   */
  async show({ params }: HttpContext) {
    const mapping = await ProductMapping.find(params.id)

    if (!mapping) {
      return {
        success: false,
        message: 'Product mapping not found',
      }
    }

    return {
      success: true,
      data: mapping,
    }
  }

  /**
   * Create product mapping
   * POST /api/admin/product-mappings
   */
  async store({ request }: HttpContext) {
    const data = request.only([
      'hatiriProductId',
      'hatiriProductName',
      'tags',
      'vataScore',
      'pittaScore',
      'kaphaScore',
      'bestMatch',
    ])

    // Validate required fields
    if (!data.hatiriProductId || !data.hatiriProductName) {
      return {
        success: false,
        message: 'hatiriProductId and hatiriProductName are required',
      }
    }

    // Validate bestMatch enum
    if (!['vata', 'pitta', 'kapha'].includes(data.bestMatch)) {
      return {
        success: false,
        message: 'bestMatch must be one of: vata, pitta, kapha',
      }
    }

    // Validate scores
    const scores = [data.vataScore, data.pittaScore, data.kaphaScore]
    if (scores.some((s) => typeof s !== 'number' || s < 0 || s > 100)) {
      return {
        success: false,
        message: 'Scores must be numbers between 0 and 100',
      }
    }

    // Check if product already has a mapping
    const existingMapping = await ProductMapping.query()
      .where('hatiri_product_id', data.hatiriProductId)
      .first()
    
    if (existingMapping) {
      return {
        success: false,
        message: 'This product already has a mapping. Each product can only have one mapping.',
      }
    }
    
    const mapping = await ProductMapping.create({
      hatiriProductId: data.hatiriProductId,
      hatiriProductName: data.hatiriProductName,
      tags: data.tags || [],
      vataScore: data.vataScore,
      pittaScore: data.pittaScore,
      kaphaScore: data.kaphaScore,
      bestMatch: data.bestMatch,
    })

    return {
      success: true,
      data: mapping,
    }
  }

  /**
   * Update product mapping
   * PATCH /api/admin/product-mappings/:id
   */
  async update({ params, request }: HttpContext) {
    const data = request.only([
      'hatiriProductName',
      'tags',
      'vataScore',
      'pittaScore',
      'kaphaScore',
      'bestMatch',
    ])

    const mapping = await ProductMapping.find(params.id)

    if (!mapping) {
      return {
        success: false,
        message: 'Product mapping not found',
      }
    }

    // Validate bestMatch enum if provided
    if (data.bestMatch && !['vata', 'pitta', 'kapha'].includes(data.bestMatch)) {
      return {
        success: false,
        message: 'bestMatch must be one of: vata, pitta, kapha',
      }
    }

    // Validate scores if provided
    const scores = [data.vataScore, data.pittaScore, data.kaphaScore].filter(
      (s) => s !== undefined
    )
    if (scores.some((s) => typeof s !== 'number' || s < 0 || s > 100)) {
      return {
        success: false,
        message: 'Scores must be numbers between 0 and 100',
      }
    }

    mapping.merge(data)
    await mapping.save()

    return {
      success: true,
      data: mapping,
    }
  }

  /**
   * Delete product mapping
   * DELETE /api/admin/product-mappings/:id
   */
  async destroy({ params }: HttpContext) {
    const mapping = await ProductMapping.find(params.id)

    if (!mapping) {
      return {
        success: false,
        message: 'Product mapping not found',
      }
    }

    await mapping.delete()

    return {
      success: true,
      message: 'Product mapping deleted successfully',
    }
  }
}
