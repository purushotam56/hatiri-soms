import ProductMapping from '#models/product_mapping'

export default class ProductMappingRepository {
  async create(data: {
    hatiriProductId: number
    hatiriProductName: string
    tags: string[]
    vataScore: number
    pittaScore: number
    kaphaScore: number
    bestMatch: 'vata' | 'pitta' | 'kapha'
  }) {
    return ProductMapping.create(data)
  }

  async findAll() {
    return ProductMapping.query().orderBy('created_at', 'desc')
  }

  async findById(id: number) {
    return ProductMapping.find(id)
  }

  async findByHatiriProductId(hatiriProductId: number) {
    return ProductMapping.query().where('hatiri_product_id', hatiriProductId).first()
  }

  async update(
    id: number,
    data: {
      tags?: string[]
      vataScore?: number
      pittaScore?: number
      kaphaScore?: number
      bestMatch?: 'vata' | 'pitta' | 'kapha'
    }
  ) {
    return ProductMapping.query().where('id', id).update(data)
  }

  async delete(id: number) {
    const mapping = await ProductMapping.find(id)
    if (mapping) {
      await mapping.delete()
      return true
    }
    return false
  }
}
