import type { Route } from '@tuyau/core/types'
import { useAuthStore } from '../store/authStore'
import { tuyau } from './tuyauClient'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

const resolveAssetUrl = (value?: string | null) => {
  if (!value) {
    return ''
  }

  if (/^https?:\/\//i.test(value)) {
    return value
  }

  return new URL(value.startsWith('/') ? value : `/${value}`, baseUrl).toString()
}

const normalizeUploadRecord = (upload: UploadRecord): UploadRecord => ({
  ...upload,
  url: resolveAssetUrl(upload.url),
})

type ShopProductResponse = {
  id: number
  name: string
  slug: string
  description?: string | null
  categoryLabel?: string | null
  ctaLabel?: string | null
  enableCartButton?: boolean
  cartButtonText?: string | null
  enableOrderButton?: boolean
  orderButtonText?: string | null
  shippingBadge?: string | null
  estimatedDeliveryText?: string | null
  returnPolicyText?: string | null
  viewerCount?: number | null
  detailItems?: Array<{ label: string; value: string }>
  bannerUploadId?: number | null
  imageUrl?: string | null
  secondaryImageUrl?: string | null
  gallery?: string[]
  sizes?: string[]
  price: number
  compareAtPrice?: number | null
  saleLabel?: string | null
  isFeatured: boolean
  isActive: boolean
  sortOrder: number
  bannerUrl?: string | null
  productImages?: Array<{
    id: number
    productId: number
    uploadId: number
    sortOrder: number
    url: string | null
  }>
  createdAt: string | { toString(): string }
  updatedAt?: string | { toString(): string } | null
  orderButtonSubText?: string | null
}

const normalizeShopProduct = (product: ShopProductResponse): ShopProduct => ({
  ...product,
  description: product.description ?? null,
  bannerUploadId: product.bannerUploadId ?? null,
  productImageUploadIds: product.productImages?.map((image) => image.uploadId) ?? [],
  enableCartButton: product.enableCartButton ?? false,
  cartButtonText: product.cartButtonText ?? product.ctaLabel ?? 'Add To Cart',
  enableOrderButton: product.enableOrderButton ?? true,
  orderButtonText: product.orderButtonText ?? 'Order Now - Cash on Delivery',
  imageUrl: resolveAssetUrl(product.imageUrl),
  secondaryImageUrl: product.secondaryImageUrl ? resolveAssetUrl(product.secondaryImageUrl) : undefined,
  gallery: (product.gallery ?? []).map((imageUrl) => resolveAssetUrl(imageUrl)),
  sizes: product.sizes ?? [],
  compareAtPrice: product.compareAtPrice ?? null,
  saleLabel: product.saleLabel ?? null,
  bannerUrl: resolveAssetUrl(product.bannerUrl ?? product.imageUrl),
  productImages: (product.productImages ?? []).map((image) => ({
    ...image,
    url: image.url ? resolveAssetUrl(image.url) : null,
  })),
  createdAt: typeof product.createdAt === 'string' ? product.createdAt : product.createdAt.toString(),
  updatedAt:
    !product.updatedAt ? null : typeof product.updatedAt === 'string' ? product.updatedAt : product.updatedAt.toString(),
  orderButtonSubText: product.orderButtonSubText ?? null,
})

async function apiFetch(path: string, init?: RequestInit) {
  const token = useAuthStore.getState().token
  const isFormData = init?.body instanceof FormData

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  })

  const body = await response.json().catch(() => null)

  if (!response.ok || body?.success === false) {
    throw new Error(body?.message || `Request failed: ${response.status}`)
  }

  return body?.data ?? body
}

export type ShopProductPayload = {
  name: string
  slug: string
  description?: string | null
  categoryLabel?: string | null
  ctaLabel?: string | null
  enableCartButton: boolean
  cartButtonText?: string | null
  enableOrderButton: boolean
  orderButtonText?: string | null
  shippingBadge?: string | null
  estimatedDeliveryText?: string | null
  returnPolicyText?: string | null
  viewerCount?: number | null
  detailItems?: Array<{ label: string; value: string }>
  bannerUploadId: number | null
  productImageUploadIds?: number[]
  imageUrl?: string
  secondaryImageUrl?: string
  gallery?: string[]
  sizes: string[]
  price: number
  compareAtPrice: number | null
  saleLabel?: string | null
  isFeatured: boolean
  isActive: boolean
  sortOrder: number
  orderButtonSubText?: string | null
}

export type ShopProduct = ShopProductPayload & {
  id: number
  bannerUrl: string
  productImages: Array<{
    id: number
    productId: number
    uploadId: number
    sortOrder: number
    url: string | null
  }>
  createdAt: string
  updatedAt: string | null
}

export type UploadRecord = {
  id: number
  disk: string
  bucket: string | null
  directory: string
  filename: string
  originalName: string
  mimeType: string | null
  size: number
  url: string
  createdAt: string
  updatedAt: string | null
}

export type ShopProductListResponse = {
  data: ShopProduct[]
  meta: {
    total: number
    perPage: number
    currentPage: number
    lastPage: number
  }
}

type AdminShopProductsIndexResponse = Route.Response<'admin_shop_products.index'>
type AdminShopProductsIndexItem = NonNullable<AdminShopProductsIndexResponse['data']>[number]

export async function getShopProducts(page = 1, perPage = 10, search = '') {
  const query: Record<string, string | number> = {
    page,
    perPage,
  }

  if (search.trim()) {
    query.search = search.trim()
  }

  const [response, error] = await (tuyau.api.adminShopProducts.index as any)({ query }).safe()

  if (error) {
    throw new Error(error.message || 'Failed to fetch shop products')
  }

  const body = (response ?? {}) as AdminShopProductsIndexResponse

  return {
    data: (body.data ?? []).map((product: AdminShopProductsIndexItem) => normalizeShopProduct(product)),
    meta: body.meta ?? {
      total: 0,
      perPage,
      currentPage: page,
      lastPage: 1,
    },
  } as ShopProductListResponse
}

export async function createShopProduct(payload: ShopProductPayload) {
  const product = (await apiFetch('/api/admin/shop-products', {
    method: 'POST',
    body: JSON.stringify(payload),
  })) as ShopProduct

  return normalizeShopProduct(product)
}

export async function updateShopProduct(id: number, payload: Partial<ShopProductPayload>) {
  const product = (await apiFetch(`/api/admin/shop-products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })) as ShopProduct

  return normalizeShopProduct(product)
}

export async function deleteShopProduct(id: number) {
  return apiFetch(`/api/admin/shop-products/${id}`, {
    method: 'DELETE',
  }) as Promise<{ message: string }>
}

export async function uploadShopProductFile(file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const upload = (await apiFetch('/api/admin/uploads', {
    method: 'POST',
    body: formData,
  })) as UploadRecord

  return normalizeUploadRecord(upload)
}