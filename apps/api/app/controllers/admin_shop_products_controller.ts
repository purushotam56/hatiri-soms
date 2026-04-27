import type { HttpContext } from '@adonisjs/core/http'
import ShopProduct from '#models/shop_product'
import ShopProductImage from '#models/shop_product_image'
import Upload from '#models/upload'
import { serializeShopProduct } from '#services/shop_product_serializer'

type ShopProductPayload = {
  name?: string
  slug?: string
  description?: string | null
  categoryLabel?: string | null
  ctaLabel?: string | null
  enableCartButton?: boolean
  cartButtonText?: string | null
  enableOrderButton?: boolean
  orderButtonText?: string | null
  orderButtonSubText?: string | null
  shippingBadge?: string | null
  estimatedDeliveryText?: string | null
  returnPolicyText?: string | null
  viewerCount?: number | null
  detailItems?: Array<{ label: string; value: string }>
  bannerUploadId?: number | null
  productImageUploadIds?: number[]
  imageUrl?: string
  secondaryImageUrl?: string | null
  gallery?: string[]
  sizes?: string[]
  price?: number
  compareAtPrice?: number | null
  saleLabel?: string | null
  isFeatured?: boolean
  isActive?: boolean
  sortOrder?: number
}

const parseStringList = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }

  return []
}

const parseDetailItems = (value: unknown) => {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null
      }

      const record = item as Record<string, unknown>
      const label = typeof record.label === 'string' ? record.label.trim() : ''
      const itemValue = typeof record.value === 'string' ? record.value.trim() : ''

      if (!label || !itemValue) {
        return null
      }

      return { label, value: itemValue }
    })
    .filter((item): item is { label: string; value: string } => Boolean(item))
}

const parseNumberList = (value: unknown) => {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item) && item > 0)
}

const normalizePayload = (input: Record<string, unknown>): ShopProductPayload => ({
  name: typeof input.name === 'string' ? input.name.trim() : undefined,
  slug: typeof input.slug === 'string' ? input.slug.trim() : undefined,
  description: typeof input.description === 'string' ? input.description.trim() || null : null,
  categoryLabel: typeof input.categoryLabel === 'string' ? input.categoryLabel.trim() || null : null,
  ctaLabel: typeof input.ctaLabel === 'string' ? input.ctaLabel.trim() || null : null,
  enableCartButton: typeof input.enableCartButton === 'boolean' ? input.enableCartButton : false,
  cartButtonText: typeof input.cartButtonText === 'string' ? input.cartButtonText.trim() || null : null,
  enableOrderButton: typeof input.enableOrderButton === 'boolean' ? input.enableOrderButton : true,
  orderButtonText: typeof input.orderButtonText === 'string' ? input.orderButtonText.trim() || null : null,
  orderButtonSubText:
    typeof input.orderButtonSubText === 'string' ? input.orderButtonSubText.trim() || null : null,
  shippingBadge: typeof input.shippingBadge === 'string' ? input.shippingBadge.trim() || null : null,
  estimatedDeliveryText:
    typeof input.estimatedDeliveryText === 'string' ? input.estimatedDeliveryText.trim() || null : null,
  returnPolicyText:
    typeof input.returnPolicyText === 'string' ? input.returnPolicyText.trim() || null : null,
  viewerCount: typeof input.viewerCount === 'number' ? input.viewerCount : null,
  detailItems: parseDetailItems(input.detailItems),
  bannerUploadId:
    Object.prototype.hasOwnProperty.call(input, 'bannerUploadId')
      ? typeof input.bannerUploadId === 'number'
        ? input.bannerUploadId
        : null
      : undefined,
  productImageUploadIds:
    Object.prototype.hasOwnProperty.call(input, 'productImageUploadIds')
      ? parseNumberList(input.productImageUploadIds)
      : undefined,
  imageUrl: typeof input.imageUrl === 'string' ? input.imageUrl.trim() : undefined,
  secondaryImageUrl:
    typeof input.secondaryImageUrl === 'string' ? input.secondaryImageUrl.trim() || null : null,
  gallery: parseStringList(input.gallery),
  sizes: parseStringList(input.sizes),
  price: typeof input.price === 'number' ? input.price : undefined,
  compareAtPrice: typeof input.compareAtPrice === 'number' ? input.compareAtPrice : null,
  saleLabel: typeof input.saleLabel === 'string' ? input.saleLabel.trim() || null : null,
  isFeatured: typeof input.isFeatured === 'boolean' ? input.isFeatured : false,
  isActive: typeof input.isActive === 'boolean' ? input.isActive : true,
  sortOrder: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
})

async function ensureUniqueSlug(slug: string, ignoreId?: number) {
  const query = ShopProduct.query().where('slug', slug)

  if (ignoreId) {
    query.whereNot('id', ignoreId)
  }

  const existing = await query.first()
  return !existing
}

async function validateUploadIds(payload: ShopProductPayload) {
  const uploadIds = [
    ...(payload.bannerUploadId ? [payload.bannerUploadId] : []),
    ...(payload.productImageUploadIds ?? []),
  ]

  const uniqueUploadIds = [...new Set(uploadIds)]

  if (uniqueUploadIds.length === 0) {
    return null
  }

  const uploads = await Upload.query().whereIn('id', uniqueUploadIds)

  if (uploads.length !== uniqueUploadIds.length) {
    return 'one or more uploads do not exist'
  }

  return null
}

async function syncProductImages(product: ShopProduct, uploadIds: number[]) {
  await ShopProductImage.query().where('product_id', product.id).delete()

  if (!uploadIds.length) {
    return
  }

  await ShopProductImage.createMany(
    uploadIds.map((uploadId, index) => ({
      productId: product.id,
      uploadId,
      sortOrder: index,
    }))
  )
}

async function preloadProductMedia(product: ShopProduct) {
  await product.load('bannerUpload')
  await product.load('productImages', (query) => {
    query.preload('upload').orderBy('sort_order', 'asc').orderBy('id', 'asc')
  })

  return product
}

function validatePayload(payload: ShopProductPayload, partial = false) {
  if (!partial) {
    if (!payload.name || !payload.slug || (!payload.imageUrl && !payload.bannerUploadId) || payload.price === undefined) {
      return 'name, slug, banner image and price are required'
    }
  }

  if (
    payload.bannerUploadId !== null &&
    payload.bannerUploadId !== undefined &&
    (!Number.isInteger(payload.bannerUploadId) || payload.bannerUploadId <= 0)
  ) {
    return 'bannerUploadId must be a valid upload id'
  }

  if (payload.price !== undefined && (!Number.isFinite(payload.price) || payload.price < 0)) {
    return 'price must be a non-negative number'
  }

  if (
    payload.compareAtPrice !== null &&
    payload.compareAtPrice !== undefined &&
    (!Number.isFinite(payload.compareAtPrice) || payload.compareAtPrice < 0)
  ) {
    return 'compareAtPrice must be a non-negative number'
  }

  if (payload.sortOrder !== undefined && !Number.isFinite(payload.sortOrder)) {
    return 'sortOrder must be a valid number'
  }

  if (
    payload.viewerCount !== null &&
    payload.viewerCount !== undefined &&
    (!Number.isInteger(payload.viewerCount) || payload.viewerCount < 0)
  ) {
    return 'viewerCount must be a non-negative integer'
  }

  return null
}

export default class AdminShopProductsController {
  async index({ request }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const perPage = Math.min(50, Math.max(1, Number(request.input('perPage', 10)) || 10))
    const search = String(request.input('search', '') || '').trim()

    const baseQuery = ShopProduct.query()

    if (search) {
      baseQuery.where((query) => {
        query
          .whereILike('name', `%${search}%`)
          .orWhereILike('slug', `%${search}%`)
      })
    }

    const totalResult = await baseQuery.clone().count('* as total').first()
    const total = Number(totalResult?.$extras.total || 0)
    const lastPage = Math.max(1, Math.ceil(total / perPage))
    const currentPage = Math.min(page, lastPage)
    const offset = (currentPage - 1) * perPage

    const products = await baseQuery
      .clone()
      .preload('bannerUpload')
      .preload('productImages', (query) => {
        query.preload('upload').orderBy('sort_order', 'asc').orderBy('id', 'asc')
      })
      .orderBy('sort_order', 'asc')
      .orderBy('id', 'asc')
      .offset(offset)
      .limit(perPage)

    return {
      success: true,
      data: products.map(serializeShopProduct),
      meta: {
        total,
        perPage,
        currentPage,
        lastPage,
      },
    }
  }

  async show({ params, response }: HttpContext) {
    const product = await ShopProduct.query()
      .where('id', params.id)
      .preload('bannerUpload')
      .preload('productImages', (query) => {
        query.preload('upload').orderBy('sort_order', 'asc').orderBy('id', 'asc')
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

  async store({ request, response }: HttpContext) {
    const payload = normalizePayload(request.all())
    const validationError = validatePayload(payload)

    if (validationError) {
      return response.badRequest({ success: false, message: validationError })
    }

    const uploadValidationError = await validateUploadIds(payload)
    if (uploadValidationError) {
      return response.badRequest({ success: false, message: uploadValidationError })
    }

    const isUnique = await ensureUniqueSlug(payload.slug!)
    if (!isUnique) {
      return response.conflict({ success: false, message: 'slug must be unique' })
    }

    const product = await ShopProduct.create({
      name: payload.name!,
      slug: payload.slug!,
      description: payload.description ?? null,
      categoryLabel: payload.categoryLabel ?? null,
      ctaLabel: payload.ctaLabel ?? null,
      enableCartButton: payload.enableCartButton ?? false,
      cartButtonText: payload.cartButtonText ?? null,
      enableOrderButton: payload.enableOrderButton ?? true,
      orderButtonText: payload.orderButtonText ?? null,
      orderButtonSubText: payload.orderButtonSubText ?? null,
      shippingBadge: payload.shippingBadge ?? null,
      estimatedDeliveryText: payload.estimatedDeliveryText ?? null,
      returnPolicyText: payload.returnPolicyText ?? null,
      viewerCount: payload.viewerCount ?? null,
      detailItems: payload.detailItems ?? [],
      imageUrl: payload.imageUrl ?? '',
      bannerUploadId: payload.bannerUploadId ?? null,
      secondaryImageUrl: payload.secondaryImageUrl ?? null,
      gallery: payload.gallery ?? [],
      sizes: payload.sizes ?? [],
      price: payload.price!,
      compareAtPrice: payload.compareAtPrice ?? null,
      saleLabel: payload.saleLabel ?? null,
      isFeatured: payload.isFeatured ?? false,
      isActive: payload.isActive ?? true,
      sortOrder: payload.sortOrder ?? 0,
    })

    await syncProductImages(product, payload.productImageUploadIds ?? [])
    await preloadProductMedia(product)

    return response.created({
      success: true,
      data: serializeShopProduct(product),
    })
  }

  async update({ params, request, response }: HttpContext) {
    const product = await ShopProduct.find(params.id)

    if (!product) {
      return response.notFound({ success: false, message: 'Shop product not found' })
    }

    const payload = normalizePayload(request.all())
    const validationError = validatePayload(payload, true)

    if (validationError) {
      return response.badRequest({ success: false, message: validationError })
    }

    const uploadValidationError = await validateUploadIds(payload)
    if (uploadValidationError) {
      return response.badRequest({ success: false, message: uploadValidationError })
    }

    if (payload.slug) {
      const isUnique = await ensureUniqueSlug(payload.slug, product.id)
      if (!isUnique) {
        return response.conflict({ success: false, message: 'slug must be unique' })
      }
    }

    product.merge({
      ...(payload.name !== undefined ? { name: payload.name } : {}),
      ...(payload.slug !== undefined ? { slug: payload.slug } : {}),
      ...(payload.description !== undefined ? { description: payload.description } : {}),
      ...(payload.categoryLabel !== undefined ? { categoryLabel: payload.categoryLabel } : {}),
      ...(payload.ctaLabel !== undefined ? { ctaLabel: payload.ctaLabel } : {}),
      ...(payload.enableCartButton !== undefined ? { enableCartButton: payload.enableCartButton } : {}),
      ...(payload.cartButtonText !== undefined ? { cartButtonText: payload.cartButtonText } : {}),
      ...(payload.enableOrderButton !== undefined ? { enableOrderButton: payload.enableOrderButton } : {}),
      ...(payload.orderButtonText !== undefined ? { orderButtonText: payload.orderButtonText } : {}),
      ...(payload.orderButtonSubText !== undefined ? { orderButtonSubText: payload.orderButtonSubText } : {}),
      ...(payload.shippingBadge !== undefined ? { shippingBadge: payload.shippingBadge } : {}),
      ...(payload.estimatedDeliveryText !== undefined ? { estimatedDeliveryText: payload.estimatedDeliveryText } : {}),
      ...(payload.returnPolicyText !== undefined ? { returnPolicyText: payload.returnPolicyText } : {}),
      ...(payload.viewerCount !== undefined ? { viewerCount: payload.viewerCount } : {}),
      ...(payload.detailItems !== undefined ? { detailItems: payload.detailItems } : {}),
      ...(payload.bannerUploadId !== undefined ? { bannerUploadId: payload.bannerUploadId } : {}),
      ...(payload.imageUrl !== undefined ? { imageUrl: payload.imageUrl } : {}),
      ...(payload.secondaryImageUrl !== undefined ? { secondaryImageUrl: payload.secondaryImageUrl } : {}),
      ...(payload.gallery !== undefined ? { gallery: payload.gallery } : {}),
      ...(payload.sizes !== undefined ? { sizes: payload.sizes } : {}),
      ...(payload.price !== undefined ? { price: payload.price } : {}),
      ...(payload.compareAtPrice !== undefined ? { compareAtPrice: payload.compareAtPrice } : {}),
      ...(payload.saleLabel !== undefined ? { saleLabel: payload.saleLabel } : {}),
      ...(payload.isFeatured !== undefined ? { isFeatured: payload.isFeatured } : {}),
      ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
      ...(payload.sortOrder !== undefined ? { sortOrder: payload.sortOrder } : {}),
    })

    await product.save()

    if (payload.productImageUploadIds !== undefined) {
      await syncProductImages(product, payload.productImageUploadIds)
    }

    await preloadProductMedia(product)

    return {
      success: true,
      data: serializeShopProduct(product),
    }
  }

  async destroy({ params, response }: HttpContext) {
    const product = await ShopProduct.find(params.id)

    if (!product) {
      return response.notFound({ success: false, message: 'Shop product not found' })
    }

    await product.delete()

    return {
      success: true,
      message: 'Shop product deleted successfully',
    }
  }
}