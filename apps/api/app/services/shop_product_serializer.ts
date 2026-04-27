import { appUrl } from '#config/app'
import ShopProduct from '#models/shop_product'

function toAbsoluteAssetUrl(value: string | null | undefined) {
  if (!value) {
    return null
  }

  if (/^https?:\/\//i.test(value)) {
    return value
  }

  return appUrl ? new URL(value.startsWith('/') ? value : `/${value}`, appUrl).toString() : value
}

export function serializeShopProduct(product: ShopProduct) {
  const bannerUrl = toAbsoluteAssetUrl(product.bannerUpload?.url ?? product.imageUrl)
  const productImages = (product.productImages ?? [])
    .slice()
    .sort((left, right) => left.sortOrder - right.sortOrder || left.id - right.id)
    .map((item) => ({
      id: item.id,
      productId: item.productId,
      uploadId: item.uploadId,
      sortOrder: item.sortOrder,
      url: toAbsoluteAssetUrl(item.upload?.url ?? null),
      upload: item.upload ?? null,
    }))

  const gallery = productImages.map((item) => item.url).filter((value): value is string => Boolean(value))
  const secondaryImageUrl = gallery[0] ?? toAbsoluteAssetUrl(product.secondaryImageUrl) ?? bannerUrl

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    categoryLabel: product.categoryLabel,
    ctaLabel: product.ctaLabel,
    enableCartButton: product.enableCartButton,
    cartButtonText: product.cartButtonText,
    enableOrderButton: product.enableOrderButton,
    orderButtonText: product.orderButtonText,
    orderButtonSubText: product.orderButtonSubText,
    shippingBadge: product.shippingBadge,
    estimatedDeliveryText: product.estimatedDeliveryText,
    returnPolicyText: product.returnPolicyText,
    viewerCount: product.viewerCount,
    detailItems: product.detailItems,
    imageUrl: bannerUrl,
    secondaryImageUrl,
    gallery: gallery.length ? gallery : product.gallery.map((item) => toAbsoluteAssetUrl(item) ?? item),
    sizes: product.sizes,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    saleLabel: product.saleLabel,
    isFeatured: product.isFeatured,
    isActive: product.isActive,
    sortOrder: product.sortOrder,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    bannerUploadId: product.bannerUploadId,
    bannerUrl,
    bannerUpload: product.bannerUpload ?? null,
    productImages,
  }
}