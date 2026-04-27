import { useEffect, useMemo, useState } from 'react'
import { Download, Eye, PackageCheck, RefreshCw, Search, ShoppingBag, WalletCards, X } from 'lucide-react'
import { Chip, Table, toast } from '@heroui/react'

import { DateRangeFilter } from '../../components/DateRangeFilter'
import { Pagination } from '../../components/Pagination'
import {
  DEFAULT_DATE_RANGE_FILTER,
  getFilterSummary,
  resolveFilterRange,
  type DateRangeFilter as DateRangeFilterValue,
} from '../../lib/dateRangeFilter'
import { exportOrdersCsv, getOrders, updateOrder, type AdminOrder, type AdminOrderListResponse } from '../../services/shopOrdersApi'

const formatMoney = (value: number) => `Rs. ${value.toLocaleString('en-IN')}`

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export default function OrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [appliedFilter, setAppliedFilter] = useState<DateRangeFilterValue>(DEFAULT_DATE_RANGE_FILTER)
  const [meta, setMeta] = useState<AdminOrderListResponse['meta']>({
    total: 0,
    perPage: 10,
    currentPage: 1,
    lastPage: 1,
  })

  const loadOrders = async (nextPage = page, nextSearch = search, filter = appliedFilter) => {
    try {
      setLoading(true)
      setError(null)
      const range = resolveFilterRange(filter)
      const result = await getOrders(nextPage, meta.perPage, {
        search: nextSearch,
        startDate: range.startDate,
        endDate: range.endDate,
      })
      setOrders(result.data)
      setMeta(result.meta)
      setPage(result.meta.currentPage)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load orders'
      setError(message)
      toast.danger(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders(page, search, appliedFilter)
  }, [page, appliedFilter])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setPage(1)
      loadOrders(1, search, appliedFilter)
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [search, appliedFilter])

  useEffect(() => {
    if (!selectedOrder) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [selectedOrder])

  const pendingCount = useMemo(() => orders.filter((order) => order.status === 'pending').length, [orders])
  const paidCount = useMemo(() => orders.filter((order) => order.paymentStatus === 'paid').length, [orders])
  const visibleRevenue = useMemo(() => orders.reduce((sum, order) => sum + order.total, 0), [orders])
  const filterSummary = getFilterSummary(appliedFilter)

  const summaryCards = [
    {
      title: 'Order Volume',
      value: meta.total,
      note: `${filterSummary} range`,
      icon: ShoppingBag,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Pending Review',
      value: pendingCount,
      note: `${paidCount} marked paid`,
      icon: PackageCheck,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Page Revenue',
      value: formatMoney(visibleRevenue),
      note: `${filterSummary} on this page`,
      icon: WalletCards,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ]

  const syncOrder = (updated: AdminOrder) => {
    setOrders((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)))
    setSelectedOrder((current) => (current?.id === updated.id ? updated : current))
  }

  const openOrderModal = (order: AdminOrder) => {
    setSelectedOrder(order)
    setNotesDraft(order.notes ?? '')
  }

  const closeOrderModal = () => {
    setSelectedOrder(null)
    setNotesDraft('')
  }

  const handleOrderUpdate = async (
    order: AdminOrder,
    payload: Partial<Pick<AdminOrder, 'status' | 'paymentStatus' | 'notes'>>
  ) => {
    try {
      setSavingId(order.id)
      const updated = await updateOrder(order.id, payload)
      syncOrder(updated)
      toast.success('Order updated')
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to update order')
    } finally {
      setSavingId(null)
    }
  }

  const handleNotesSave = async () => {
    if (!selectedOrder) {
      return
    }

    await handleOrderUpdate(selectedOrder, { notes: notesDraft })
  }

  const handleExport = async () => {
    try {
      setExporting(true)
      const range = resolveFilterRange(appliedFilter)
      await exportOrdersCsv({
        search,
        startDate: range.startDate,
        endDate: range.endDate,
      })
      toast.success('Orders exported successfully')
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to export orders')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="min-h-full bg-[#f3f4f6] p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6">
        <div className="rounded-[28px] border border-white/70 bg-gradient-to-b from-[#f0f0f2] to-[#e6e7ea] p-4 shadow-[0_12px_32px_rgba(15,23,42,0.08)] lg:p-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <PackageCheck className="h-8 w-8 text-gray-900" />
                  <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
                </div>
                <p className="mt-2 text-gray-600">Track storefront COD orders with backend pagination and quick actions.</p>
                <p className="mt-2 text-sm font-medium text-blue-700">Current filter: {filterSummary}</p>
              </div>

              <div className="flex items-center gap-3">
                <DateRangeFilter
                  value={appliedFilter}
                  onApply={(filter) => {
                    setPage(1)
                    setAppliedFilter(filter)
                  }}
                />
                <button
                  type="button"
                  onClick={() => loadOrders(page, search, appliedFilter)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {exporting ? 'Exporting...' : 'Export CSV'}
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
                  placeholder="Search order number or customer"
                  className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>
        </div>

        {error ? <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        <div className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Storefront orders" className="min-w-[1180px]">
                <Table.Header>
                  <Table.Column isRowHeader>Order</Table.Column>
                  <Table.Column>Customer</Table.Column>
                  <Table.Column>Items</Table.Column>
                  <Table.Column>Total</Table.Column>
                  <Table.Column>Status</Table.Column>
                  <Table.Column>Payment</Table.Column>
                  <Table.Column>Placed</Table.Column>
                  <Table.Column>Actions</Table.Column>
                </Table.Header>
                <Table.Body>
                  {loading ? (
                    <Table.Row>
                      <Table.Cell>Loading orders...</Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                    </Table.Row>
                  ) : orders.length === 0 ? (
                    <Table.Row>
                      <Table.Cell>No orders found.</Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                      <Table.Cell></Table.Cell>
                    </Table.Row>
                  ) : (
                    orders.map((order) => (
                      <Table.Row key={order.id} id={String(order.id)}>
                        <Table.Cell>
                          <div className="py-2">
                            <div className="font-semibold text-gray-900">{order.orderNumber}</div>
                            <div className="text-xs font-medium uppercase text-gray-500">{order.paymentMethod}</div>
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="text-sm text-gray-700">
                            <div className="font-medium text-gray-900">
                              {order.customer.firstName} {order.customer.lastName}
                            </div>
                            <div>{order.customer.phone}</div>
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="text-sm text-gray-600">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="font-semibold text-gray-900">{formatMoney(order.total)}</div>
                        </Table.Cell>
                        <Table.Cell>
                          <Chip className={order.status === 'cancelled' ? 'bg-rose-50 text-rose-600' : order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'} variant="soft" size="sm">
                            {order.status}
                          </Chip>
                        </Table.Cell>
                        <Table.Cell>
                          <Chip className={order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'} variant="soft" size="sm">
                            {order.paymentStatus}
                          </Chip>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="text-sm text-gray-600">{formatDate(order.createdAt)}</div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openOrderModal(order)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
                            >
                              <Eye className="h-4 w-4" />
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
              <Pagination
                currentPage={meta.currentPage}
                lastPage={meta.lastPage}
                total={meta.total}
                perPage={meta.perPage}
                loading={loading}
                onPageChange={setPage}
                itemLabel="orders"
              />
            </Table.Footer>
          </Table>
        </div>

        {selectedOrder ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
            <div className="absolute inset-0" onClick={closeOrderModal} />
            <div className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
              <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedOrder.orderNumber}</h2>
                  <p className="mt-1 text-sm text-gray-500">Review items, update statuses, and save order notes.</p>
                </div>
                <button type="button" onClick={closeOrderModal} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-800">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-y-auto px-6 py-6">
                <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                  <div className="space-y-4">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                        <img src={item.imageUrl} alt={item.productName} className="h-20 w-16 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-gray-900">{item.productName}</div>
                          <div className="mt-1 text-sm text-gray-600">Size: {item.size} · Qty: {item.quantity}</div>
                          <div className="mt-1 text-xs font-medium uppercase text-gray-500">{item.productSlug}</div>
                        </div>
                        <div className="text-sm font-semibold text-gray-900">{formatMoney(item.lineTotal)}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div>
                      <div className="text-sm font-medium text-gray-600">Customer</div>
                      <div className="mt-2 text-base font-semibold text-gray-900">
                        {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
                      </div>
                      <div className="mt-1 text-sm text-gray-600">{selectedOrder.customer.phone}</div>
                      {selectedOrder.customer.email ? <div className="text-sm text-gray-600">{selectedOrder.customer.email}</div> : null}
                      <div className="mt-2 text-sm text-gray-600">
                        {selectedOrder.customer.addressLine1}
                        {selectedOrder.customer.addressLine2 ? `, ${selectedOrder.customer.addressLine2}` : ''}, {selectedOrder.customer.city}, {selectedOrder.customer.state} {selectedOrder.customer.postalCode}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="text-sm font-medium text-gray-700">
                        <span className="mb-1 block">Order status</span>
                        <select
                          value={selectedOrder.status}
                          disabled={savingId === selectedOrder.id}
                          onChange={(event) => handleOrderUpdate(selectedOrder, { status: event.target.value as AdminOrder['status'] })}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </label>

                      <label className="text-sm font-medium text-gray-700">
                        <span className="mb-1 block">Payment status</span>
                        <select
                          value={selectedOrder.paymentStatus}
                          disabled={savingId === selectedOrder.id}
                          onChange={(event) => handleOrderUpdate(selectedOrder, { paymentStatus: event.target.value as AdminOrder['paymentStatus'] })}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                        </select>
                      </label>
                    </div>

                    <label className="block text-sm font-medium text-gray-700">
                      <span className="mb-1 block">Notes</span>
                      <textarea
                        value={notesDraft}
                        onChange={(event) => setNotesDraft(event.target.value)}
                        rows={4}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
                      />
                    </label>

                    <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
                      <div className="flex items-center justify-between">
                        <span>Subtotal</span>
                        <span>{formatMoney(selectedOrder.subtotal)}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between font-semibold text-gray-900">
                        <span>Total</span>
                        <span>{formatMoney(selectedOrder.total)}</span>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">Placed {formatDate(selectedOrder.createdAt)}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button type="button" onClick={closeOrderModal} className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleNotesSave}
                  disabled={savingId === selectedOrder.id}
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingId === selectedOrder.id ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}