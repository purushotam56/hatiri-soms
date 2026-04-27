import { useEffect, useMemo, useState } from 'react'
import { Boxes, Package2, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2, WalletCards, X } from 'lucide-react'
import { Chip, Table, toast } from '@heroui/react'
import { RichTextEditor } from '../../components/RichTextEditor'

import {
  createShopProduct,
  deleteShopProduct,
  getShopProducts,
  updateShopProduct,
  type ShopProduct,
  type ShopProductListResponse,
  type ShopProductPayload,
  type UploadRecord,
  uploadShopProductFile,
} from '../../services/shopProductsApi'

type FormState = {
  name: string
  slug: string
  description: string
  categoryLabel: string
  ctaLabel: string
  enableCartButton: boolean
  cartButtonText: string
  enableOrderButton: boolean
  orderButtonText: string
  orderButtonSubText: string
  shippingBadge: string
  estimatedDeliveryText: string
  returnPolicyText: string
  viewerCount: string
  detailItems: string
  bannerUploadId: number | null
  bannerUrl: string
  productImages: UploadRecord[]
  sizes: string[]
  price: string
  compareAtPrice: string
  saleLabel: string
  isFeatured: boolean
  isActive: boolean
  sortOrder: string
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  description: '',
  categoryLabel: 'Best Sellers',
  ctaLabel: 'Add To Cart',
  enableCartButton: false,
  cartButtonText: 'Add To Cart',
  enableOrderButton: true,
  orderButtonText: 'Order Now - Cash on Delivery',
  orderButtonSubText: '',
  shippingBadge: 'FREE SHIPPING PAN INDIA | CASH ON DELIVERY AVAILABLE',
  estimatedDeliveryText: '',
  returnPolicyText: '7 Days Easy Returns',
  viewerCount: '12',
  detailItems: '',
  bannerUploadId: null,
  bannerUrl: '',
  productImages: [],
  sizes: [],
  price: '',
  compareAtPrice: '',
  saleLabel: '',
  isFeatured: true,
  isActive: true,
  sortOrder: '0',
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const COMMON_SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL']

const toFormState = (product: ShopProduct): FormState => ({
  name: product.name,
  slug: product.slug,
  description: product.description ?? '',
  categoryLabel: product.categoryLabel ?? '',
  ctaLabel: product.ctaLabel ?? '',
  enableCartButton: product.enableCartButton,
  cartButtonText: product.cartButtonText ?? product.ctaLabel ?? 'Add To Cart',
  enableOrderButton: product.enableOrderButton,
  orderButtonText: product.orderButtonText ?? '',
  shippingBadge: product.shippingBadge ?? '',
  estimatedDeliveryText: product.estimatedDeliveryText ?? '',
  returnPolicyText: product.returnPolicyText ?? '',
  viewerCount: product.viewerCount == null ? '' : String(product.viewerCount),
  detailItems: (product.detailItems ?? []).map((item) => `${item.label}: ${item.value}`).join('\n'),
  bannerUploadId: product.bannerUploadId,
  bannerUrl: product.bannerUrl || product.imageUrl || '',
  productImages: product.productImages
    .filter((image) => Boolean(image.url))
    .map((image) => ({
      id: image.uploadId,
      disk: 'local',
      bucket: null,
      directory: '',
      filename: '',
      originalName: image.url ?? `Upload ${image.uploadId}`,
      mimeType: null,
      size: 0,
      url: image.url ?? '',
      createdAt: '',
      updatedAt: null,
    })),
  sizes: product.sizes,
  price: String(product.price),
  compareAtPrice: product.compareAtPrice == null ? '' : String(product.compareAtPrice),
  saleLabel: product.saleLabel ?? '',
  isFeatured: product.isFeatured,
  isActive: product.isActive,
  sortOrder: String(product.sortOrder),
  orderButtonSubText: product.orderButtonSubText ?? '',
})

const formatMoney = (value: number) => `Rs. ${value.toLocaleString('en-IN')}`

const buildSku = (product: ShopProduct) => `AFF-${String(product.id).padStart(4, '0')}`

const parseDetailItems = (value: string) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [label, ...rest] = item.split(':')
      return {
        label: label?.trim() ?? '',
        value: rest.join(':').trim(),
      }
    })
    .filter((item) => item.label && item.value)

function buildPayload(form: FormState): ShopProductPayload {
  return {
    name: form.name.trim(),
    slug: slugify(form.slug || form.name),
    description: form.description.trim(),
    categoryLabel: form.categoryLabel.trim() || null,
    ctaLabel: form.cartButtonText.trim() || null,
    enableCartButton: form.enableCartButton,
    cartButtonText: form.cartButtonText.trim() || null,
    enableOrderButton: form.enableOrderButton,
    orderButtonText: form.orderButtonText.trim() || null,
    shippingBadge: form.shippingBadge.trim() || null,
    estimatedDeliveryText: form.estimatedDeliveryText.trim() || null,
    returnPolicyText: form.returnPolicyText.trim() || null,
    viewerCount: form.viewerCount.trim() ? Number(form.viewerCount) : null,
    detailItems: parseDetailItems(form.detailItems),
    bannerUploadId: form.bannerUploadId,
    productImageUploadIds: form.productImages.map((image) => image.id),
    sizes: form.sizes,
    price: Number(form.price),
    compareAtPrice: form.compareAtPrice.trim() ? Number(form.compareAtPrice) : null,
    saleLabel: form.saleLabel.trim(),
    isFeatured: form.isFeatured,
    isActive: form.isActive,
    sortOrder: Number(form.sortOrder || 0),
    orderButtonSubText: form.orderButtonSubText.trim() || null,
  }
}

function validateForm(form: FormState) {
  const name = form.name.trim()
  const slug = slugify(form.slug || form.name)
  const price = Number(form.price)

  if (!name) {
    return 'Product name is required'
  }

  if (!slug) {
    return 'Product slug is required'
  }

  if (!form.bannerUploadId) {
    return 'Banner image is required'
  }

  if (!form.price.trim() || !Number.isFinite(price) || price < 0) {
    return 'Product price is required'
  }

  return null
}

export default function ShopProductsPage() {
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [form, setForm] = useState<FormState>(emptyForm)
  const [customSize, setCustomSize] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draggingImageId, setDraggingImageId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState<ShopProductListResponse['meta']>({
    total: 0,
    perPage: 10,
    currentPage: 1,
    lastPage: 1,
  })

  const loadProducts = async (nextPage = page, nextSearch = search) => {
    try {
      setLoading(true)
      setError(null)
      const result = await getShopProducts(nextPage, meta.perPage, nextSearch)
      setProducts(result.data)
      setMeta(result.meta)
      setPage(result.meta.currentPage)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load shop products'
      setError(message)
      toast.danger(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts(page, search)
  }, [page])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setPage(1)
      loadProducts(1, search)
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [search])

  useEffect(() => {
    if (!showForm) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [showForm])

  const resetForm = () => {
    setForm(emptyForm)
    setCustomSize('')
    setEditingId(null)
    setShowForm(false)
  }

  const openCreateModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setCustomSize('')
    setError(null)
    setShowForm(true)
  }

  const handleChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (uploadingBanner || uploadingGallery) {
      const message = 'Wait for image uploads to finish before saving the product'
      setError(message)
      toast.danger(message)
      return
    }

    const formError = validateForm(form)
    if (formError) {
      setError(formError)
      toast.danger(formError)
      return
    }

    try {
      setSaving(true)
      setError(null)
      const payload = buildPayload(form)

      if (editingId) {
        await updateShopProduct(editingId, payload)
        toast.success('Shop product updated')
      } else {
        await createShopProduct(payload)
        toast.success('Shop product created')
      }

      resetForm()
      await loadProducts(page, search)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save product'
      setError(message)
      toast.danger(message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (product: ShopProduct) => {
    setEditingId(product.id)
    setForm(toFormState(product))
    setCustomSize('')
    setError(null)
    setShowForm(true)
  }

  const sizeOptions = useMemo(
    () => [...new Set([...COMMON_SIZE_OPTIONS, ...form.sizes.map((size) => size.trim()).filter(Boolean)])],
    [form.sizes]
  )

  const toggleSize = (size: string) => {
    setForm((current) => ({
      ...current,
      sizes: current.sizes.includes(size)
        ? current.sizes.filter((entry) => entry !== size)
        : [...current.sizes, size],
    }))
  }

  const addCustomSize = () => {
    const normalized = customSize.trim()

    if (!normalized) {
      return
    }

    setForm((current) => ({
      ...current,
      sizes: current.sizes.includes(normalized) ? current.sizes : [...current.sizes, normalized],
    }))
    setCustomSize('')
  }

  const removeSize = (size: string) => {
    setForm((current) => ({
      ...current,
      sizes: current.sizes.filter((entry) => entry !== size),
    }))
  }

  const handleDelete = async (product: ShopProduct) => {
    if (!window.confirm(`Delete ${product.name}?`)) {
      return
    }

    try {
      await deleteShopProduct(product.id)
      toast.success('Shop product deleted')
      if (editingId === product.id) {
        resetForm()
      }
      await loadProducts(page, search)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete product'
      setError(message)
      toast.danger(message)
    }
  }

  const handleBannerUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      setUploadingBanner(true)
      const upload = await uploadShopProductFile(file)
      setForm((current) => ({
        ...current,
        bannerUploadId: upload.id,
        bannerUrl: upload.url,
      }))
      toast.success('Banner uploaded')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload banner'
      setError(message)
      toast.danger(message)
    } finally {
      setUploadingBanner(false)
      event.target.value = ''
    }
  }

  const handleGalleryUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])

    if (!files.length) {
      return
    }

    try {
      setUploadingGallery(true)
      const uploads = await Promise.all(files.map((file) => uploadShopProductFile(file)))
      setForm((current) => ({
        ...current,
        productImages: [...current.productImages, ...uploads],
      }))
      toast.success('Product images uploaded')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload product images'
      setError(message)
      toast.danger(message)
    } finally {
      setUploadingGallery(false)
      event.target.value = ''
    }
  }

  const removeGalleryImage = (uploadId: number) => {
    setForm((current) => ({
      ...current,
      productImages: current.productImages.filter((image) => image.id !== uploadId),
    }))
  }

  const moveGalleryImage = (fromImageId: number, toImageId: number) => {
    if (fromImageId === toImageId) {
      return
    }

    setForm((current) => {
      const fromIndex = current.productImages.findIndex((image) => image.id === fromImageId)
      const toIndex = current.productImages.findIndex((image) => image.id === toImageId)

      if (fromIndex < 0 || toIndex < 0) {
        return current
      }

      const nextImages = [...current.productImages]
      const [movedImage] = nextImages.splice(fromIndex, 1)
      nextImages.splice(toIndex, 0, movedImage)

      return {
        ...current,
        productImages: nextImages,
      }
    })
  }

  const catalogValue = useMemo(() => products.reduce((sum, product) => sum + product.price, 0), [products])
  const featuredCount = useMemo(() => products.filter((product) => product.isFeatured).length, [products])
  const inactiveCount = useMemo(() => products.filter((product) => !product.isActive).length, [products])

  const summaryCards = [
    {
      title: 'Catalog Size',
      value: meta.total,
      note: 'Total products in catalog',
      icon: Boxes,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Featured Items',
      value: featuredCount,
      note: `${inactiveCount} inactive products`,
      icon: Sparkles,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Page Value',
      value: formatMoney(catalogValue),
      note: 'Value of visible page inventory',
      icon: WalletCards,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ]

  return (
    <div className="min-h-full bg-[#f3f4f6] p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6">
        <div className="rounded-[28px] border border-white/70 bg-gradient-to-b from-[#f0f0f2] to-[#e6e7ea] p-4 shadow-[0_12px_32px_rgba(15,23,42,0.08)] lg:p-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <Package2 className="h-8 w-8 text-gray-900" />
                  <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                </div>
                <p className="mt-2 text-gray-600">Manage the products rendered by the Alpha Full Fill storefront.</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => loadProducts(page, search)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="bg-violet-300 px-5 text-gray-900"
                >
                  <span className="inline-flex items-center gap-2 rounded-lg px-0 py-2.5 text-sm font-medium">
                    <Plus className="h-4 w-4" />
                  Add Product
                  </span>
                </button>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              {summaryCards.map((card) => {
                const Icon = card.icon

                return (
                  <article key={card.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-gray-600">{card.title}</div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">{card.value}</div>
                        <div className="mt-2 text-sm text-gray-500">{card.note}</div>
                      </div>
                      <div className={`rounded-xl px-3 py-2 ${card.tone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="max-w-xs">
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                <Search className="h-4 w-4 text-gray-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by product name or SKU"
                  className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>
        </div>

        {showForm ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
            <div className="absolute inset-0" onClick={resetForm} />
            <form onSubmit={handleSubmit} className="relative z-10 flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
              <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{editingId ? 'Edit product' : 'Add product'}</h2>
                  <p className="mt-1 text-sm text-gray-500">Create or update storefront products in a popup without leaving the product list.</p>
                </div>
                <div className="flex items-center gap-3">
                  {editingId ? (
                    <button type="button" onClick={openCreateModal} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                      Create new
                    </button>
                  ) : null}
                  <button type="button" onClick={resetForm} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-800">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto px-6 py-6">
                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">Name</span>
                <input value={form.name} onChange={(e) => handleChange('name', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" required />
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">Slug</span>
                <input value={form.slug} onChange={(e) => handleChange('slug', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="auto-generated from name if left blank" />
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">Category Label</span>
                <input value={form.categoryLabel} onChange={(e) => handleChange('categoryLabel', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="Best Sellers" />
              </label>

              <div className="rounded-lg border border-gray-200 p-4">
                <span className="mb-2 block text-sm font-medium text-gray-700">Banner Image</span>
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="block w-full text-sm text-gray-600" />
                <p className="mt-2 text-xs text-gray-500">Upload the main product banner image.</p>
                {uploadingBanner ? <p className="mt-2 text-sm text-blue-600">Uploading banner...</p> : null}
                {form.bannerUrl ? (
                  <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-2">
                    <img src={form.bannerUrl} alt="Banner preview" className="h-32 w-full rounded-lg object-cover" />
                  </div>
                ) : null}
              </div>

              <div className="rounded-lg border border-gray-200 p-4 lg:col-span-2">
                <span className="mb-2 block text-sm font-medium text-gray-700">Product Images</span>
                <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="block w-full text-sm text-gray-600" />
                <p className="mt-2 text-xs text-gray-500">Upload one or more gallery images for this product. Drag and drop cards to change the sequence.</p>
                {uploadingGallery ? <p className="mt-2 text-sm text-blue-600">Uploading product images...</p> : null}
                {form.productImages.length ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {form.productImages.map((image, index) => (
                      <div
                        key={image.id}
                        draggable
                        onDragStart={() => setDraggingImageId(image.id)}
                        onDragEnd={() => setDraggingImageId(null)}
                        onDragOver={(event) => {
                          event.preventDefault()
                        }}
                        onDrop={(event) => {
                          event.preventDefault()
                          if (draggingImageId !== null) {
                            moveGalleryImage(draggingImageId, image.id)
                          }
                          setDraggingImageId(null)
                        }}
                        className={`overflow-hidden rounded-xl border bg-gray-50 p-2 transition ${draggingImageId === image.id ? 'border-blue-400 opacity-60' : 'border-gray-200'}`}
                      >
                        <img src={image.url} alt="Product upload" className="h-28 w-full rounded-lg object-cover" />
                        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-500">
                          <span>Position #{index + 1}</span>
                          <span className="cursor-grab font-medium text-gray-400 active:cursor-grabbing">Drag</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-gray-500">Upload #{image.id}</span>
                          <button type="button" onClick={() => removeGalleryImage(image.id)} className="text-xs font-medium text-red-600 hover:text-red-700">
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Price</span>
                  <input type="number" min="0" value={form.price} onChange={(e) => handleChange('price', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" required />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Compare At</span>
                  <input type="number" min="0" value={form.compareAtPrice} onChange={(e) => handleChange('compareAtPrice', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Sale Label</span>
                  <input value={form.saleLabel} onChange={(e) => handleChange('saleLabel', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="-60%" />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Sort Order</span>
                  <input type="number" value={form.sortOrder} onChange={(e) => handleChange('sortOrder', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:col-span-2 xl:col-span-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Cart Button Text</span>
                  <input value={form.cartButtonText} onChange={(e) => handleChange('cartButtonText', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="Add To Cart" />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Viewer Count</span>
                  <input type="number" min="0" value={form.viewerCount} onChange={(e) => handleChange('viewerCount', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="12" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:col-span-2 xl:col-span-3">
                <label className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700">
                  <input type="checkbox" checked={form.enableCartButton} onChange={(e) => handleChange('enableCartButton', e.target.checked)} />
                  Enable cart button
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700">
                  <input type="checkbox" checked={form.enableOrderButton} onChange={(e) => handleChange('enableOrderButton', e.target.checked)} />
                  Enable order button
                </label>
              </div>

              <label className="block lg:col-span-2 xl:col-span-3">
                <span className="mb-1 block text-sm font-medium text-gray-700">Order Button Text</span>
                <input value={form.orderButtonText} onChange={(e) => handleChange('orderButtonText', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="Order Now - Cash on Delivery" />
              </label>

               <label className="block lg:col-span-2 xl:col-span-3">
                <span className="mb-1 block text-sm font-medium text-gray-700">Order Button Sub Text</span>
                <input value={form.orderButtonSubText} onChange={(e) => handleChange('orderButtonSubText', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="Order Now - Cash on Delivery" />
              </label>

              <label className="block lg:col-span-2 xl:col-span-3">
                <span className="mb-1 block text-sm font-medium text-gray-700">Shipping Badge</span>
                <input value={form.shippingBadge} onChange={(e) => handleChange('shippingBadge', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="FREE SHIPPING PAN INDIA | CASH ON DELIVERY AVAILABLE" />
              </label>

              <div className="grid grid-cols-2 gap-4 lg:col-span-2 xl:col-span-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Estimated Delivery</span>
                  <input value={form.estimatedDeliveryText} onChange={(e) => handleChange('estimatedDeliveryText', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="Estimated Delivery: Apr 21 - Apr 27" />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Return Policy</span>
                  <input value={form.returnPolicyText} onChange={(e) => handleChange('returnPolicyText', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="7 Days Easy Returns" />
                </label>
              </div>

              <label className="block lg:col-span-2 xl:col-span-3">
                <span className="mb-1 block text-sm font-medium text-gray-700">Sizes</span>
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((size) => {
                      const selected = form.sizes.includes(size)

                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSize(size)}
                          className={`rounded-full border px-3 py-2 text-sm font-medium transition ${
                            selected
                              ? 'border-gray-900 bg-gray-900 text-white'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                          }`}
                        >
                          {size}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      value={customSize}
                      onChange={(event) => setCustomSize(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          addCustomSize()
                        }
                      }}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
                      placeholder="Add custom size like XS (28)"
                    />
                    <button
                      type="button"
                      onClick={addCustomSize}
                      className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Add Size
                    </button>
                  </div>

                  {form.sizes.length ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {form.sizes.map((size) => (
                        <span key={size} className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700">
                          {size}
                          <button
                            type="button"
                            onClick={() => removeSize(size)}
                            className="text-gray-500 hover:text-red-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-gray-500">Select one or more sizes.</p>
                  )}
                </div>
              </label>

              <label className="block lg:col-span-2 xl:col-span-3">
                <RichTextEditor
                  label="Description"
                  value={form.description}
                  onChange={(value) => handleChange('description', value)}
                  placeholder="Add formatted product copy with headings, paragraphs, lists, and links"
                  onImageUpload={async (file) => {
                    const upload = await uploadShopProductFile(file)
                    return upload.url
                  }}
                />
              </label>

              {/* <label className="block lg:col-span-2 xl:col-span-3">
                <span className="mb-1 block text-sm font-medium text-gray-700">Detail Items</span>
                <textarea value={form.detailItems} onChange={(e) => handleChange('detailItems', e.target.value)} rows={5} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500" placeholder="Fabric: Cotton Blend&#10;Fit: Regular Fit&#10;Pack Of: 3" />
              </label> */}

              <div className="grid grid-cols-2 gap-4 lg:col-span-2 xl:col-span-3">
                <label className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => handleChange('isFeatured', e.target.checked)} />
                  Featured on homepage
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => handleChange('isActive', e.target.checked)} />
                  Active in storefront
                </label>
              </div>

              {error ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 lg:col-span-2 xl:col-span-3">{error}</div> : null}

                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button type="button" onClick={resetForm} className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                  Cancel
                </button>
                <button type="submit" disabled={saving || uploadingBanner || uploadingGallery} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
                  <Plus className="h-4 w-4" />
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Storefront products" className="min-w-[1120px]">
                <Table.Header>
                  <Table.Column>SKU</Table.Column>
                  <Table.Column isRowHeader>Product</Table.Column>
                  <Table.Column>Category</Table.Column>
                  <Table.Column>Unit</Table.Column>
                  <Table.Column>Purchase Price</Table.Column>
                  <Table.Column>Sales Price</Table.Column>
                  <Table.Column>Status</Table.Column>
                  <Table.Column>Actions</Table.Column>
                </Table.Header>
                <Table.Body>
                  {loading ? (
                    <Table.Row>
                      <Table.Cell>Loading products...</Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                    </Table.Row>
                  ) : products.length === 0 ? (
                    <Table.Row>
                      <Table.Cell>No products found.</Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                    </Table.Row>
                  ) : (
                    products.map((product) => (
                      <Table.Row key={product.id} id={String(product.id)}>
                        <Table.Cell>
                          <div className="text-sm font-semibold text-gray-700">{buildSku(product)}</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex items-center gap-3 py-2">
                            <img src={product.imageUrl} alt={product.name} className="h-14 w-12 rounded-xl object-cover" />
                            <div>
                              <div className="font-semibold uppercase tracking-[0.01em] text-gray-900">{product.name}</div>
                              <div className="text-xs font-medium uppercase text-gray-500">{product.slug}</div>
                            </div>
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="text-sm font-medium text-gray-600">Storefront</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="text-sm font-medium text-gray-600">PCS</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="font-semibold text-gray-900">{formatMoney(product.compareAtPrice ?? product.price)}</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="font-semibold text-gray-900">{formatMoney(product.price)}</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex flex-wrap gap-2">
                            {product.isActive ? (
                              <Chip className="bg-emerald-50 text-emerald-700" variant="soft" size="sm">
                                In Stock
                              </Chip>
                            ) : (
                              <Chip className="bg-rose-50 text-rose-600" variant="soft" size="sm">
                                Inactive
                              </Chip>
                            )}
                            {product.isFeatured ? (
                              <Chip className="bg-amber-50 text-amber-700" variant="soft" size="sm">
                                Featured
                              </Chip>
                            ) : null}
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => handleEdit(product)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100">
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => handleDelete(product)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))
                  )}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
            <Table.Footer>
              <div className="flex w-full flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500">
                  Showing {products.length} products on page {meta.currentPage} of {meta.lastPage}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={loading || meta.currentPage <= 1}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="min-w-20 text-center text-sm font-medium text-gray-600">
                    {meta.currentPage} / {meta.lastPage}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.min(meta.lastPage, current + 1))}
                    disabled={loading || meta.currentPage >= meta.lastPage}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </Table.Footer>
          </Table>
        </div>
      </div>
    </div>
  )
}