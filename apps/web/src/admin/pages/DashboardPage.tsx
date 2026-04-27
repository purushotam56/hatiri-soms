import { useEffect, useState } from 'react'
import { Boxes, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, PackageCheck, RefreshCw, ShoppingBag, Users } from 'lucide-react'
import { toast } from '@heroui/react'

import {
  getDashboard,
  type DashboardRecentOrder,
  type DashboardResponse,
  type DashboardStateSummary,
  type DashboardTopCustomer,
} from '../../services/dashboardApi'

const formatMoney = (value: number) => `Rs. ${value.toLocaleString('en-IN')}`

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

const emptyState: DashboardResponse = {
  stats: {
    orders: 0,
    customers: 0,
    products: 0,
    activeProducts: 0,
    revenue: 0,
  },
  recentOrders: [],
  topCustomers: [],
  stateSummaries: [],
}

type FilterMode = 'fixed' | 'rolling'

type DashboardPreset =
  | 'today'
  | 'yesterday'
  | 'last_7_days'
  | 'last_30_days'
  | 'last_90_days'
  | 'last_365_days'
  | 'this_month'
  | 'last_month'
  | 'all_time'
  | 'custom'

type DashboardFilter = {
  mode: FilterMode
  preset: DashboardPreset
  startDate: string | null
  endDate: string | null
}

type CalendarDay = {
  value: string
  label: number
  outsideMonth: boolean
}

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

const FILTER_PRESETS: Array<{ key: DashboardPreset; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last_7_days', label: 'Last 7 days' },
  { key: 'last_30_days', label: 'Last 30 days' },
  { key: 'last_90_days', label: 'Last 90 days' },
  { key: 'last_365_days', label: 'Last 365 days' },
  { key: 'this_month', label: 'This month' },
  { key: 'last_month', label: 'Last month' },
  { key: 'all_time', label: 'All time' },
]

const presetLabels = Object.fromEntries(FILTER_PRESETS.map((preset) => [preset.key, preset.label])) as Record<
  DashboardPreset,
  string
>

const getDefaultFilter = (): DashboardFilter => ({
  mode: 'fixed',
  preset: 'today',
  ...getPresetRange('today'),
})

const formatMonthLabel = (value: Date) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(value)

const formatFilterDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))

const toInputDate = (value: Date) => {
  const localValue = new Date(value)
  localValue.setMinutes(localValue.getMinutes() - localValue.getTimezoneOffset())
  return localValue.toISOString().slice(0, 10)
}

const startOfDay = (value = new Date()) => {
  const next = new Date(value)
  next.setHours(0, 0, 0, 0)
  return next
}

const addDays = (value: Date, amount: number) => {
  const next = new Date(value)
  next.setDate(next.getDate() + amount)
  return next
}

const startOfMonth = (value: Date) => new Date(value.getFullYear(), value.getMonth(), 1)

const endOfMonth = (value: Date) => new Date(value.getFullYear(), value.getMonth() + 1, 0)

const shiftMonth = (value: Date, amount: number) => new Date(value.getFullYear(), value.getMonth() + amount, 1)

const getPresetRange = (preset: DashboardPreset) => {
  const today = startOfDay()

  switch (preset) {
    case 'today': {
      const current = toInputDate(today)
      return { startDate: current, endDate: current }
    }
    case 'yesterday': {
      const current = toInputDate(addDays(today, -1))
      return { startDate: current, endDate: current }
    }
    case 'last_7_days':
      return { startDate: toInputDate(addDays(today, -6)), endDate: toInputDate(today) }
    case 'last_30_days':
      return { startDate: toInputDate(addDays(today, -29)), endDate: toInputDate(today) }
    case 'last_90_days':
      return { startDate: toInputDate(addDays(today, -89)), endDate: toInputDate(today) }
    case 'last_365_days':
      return { startDate: toInputDate(addDays(today, -364)), endDate: toInputDate(today) }
    case 'this_month':
      return { startDate: toInputDate(startOfMonth(today)), endDate: toInputDate(today) }
    case 'last_month': {
      const previousMonth = shiftMonth(today, -1)
      return {
        startDate: toInputDate(startOfMonth(previousMonth)),
        endDate: toInputDate(endOfMonth(previousMonth)),
      }
    }
    case 'all_time':
      return { startDate: null, endDate: null }
    default:
      return { startDate: null, endDate: null }
  }
}

const resolveFilterRange = (filter: DashboardFilter) => {
  if (filter.preset === 'all_time') {
    return { startDate: null, endDate: null }
  }

  if (filter.mode === 'rolling' && filter.preset !== 'custom') {
    return getPresetRange(filter.preset)
  }

  return {
    startDate: filter.startDate,
    endDate: filter.endDate,
  }
}

const createFilterFromPreset = (preset: DashboardPreset, mode: FilterMode): DashboardFilter => ({
  mode,
  preset,
  ...getPresetRange(preset),
})

const normalizeRange = (startDate: string | null, endDate: string | null) => {
  if (!startDate || !endDate) {
    return { startDate, endDate }
  }

  if (startDate <= endDate) {
    return { startDate, endDate }
  }

  return { startDate: endDate, endDate: startDate }
}

const buildCalendarDays = (month: Date) => {
  const firstDay = startOfMonth(month)
  const gridStart = addDays(firstDay, -firstDay.getDay())

  return Array.from({ length: 42 }, (_, index) => {
    const current = addDays(gridStart, index)

    return {
      value: toInputDate(current),
      label: current.getDate(),
      outsideMonth: current.getMonth() !== month.getMonth(),
    } as CalendarDay
  })
}

const getFilterSummary = (filter: DashboardFilter) => {
  if (filter.mode === 'rolling' && filter.preset !== 'custom') {
    return presetLabels[filter.preset]
  }

  const { startDate, endDate } = resolveFilterRange(filter)

  if (!startDate || !endDate) {
    return 'All time'
  }

  if (startDate === endDate) {
    return formatFilterDate(startDate)
  }

  return `${formatFilterDate(startDate)} - ${formatFilterDate(endDate)}`
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse>(emptyState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [appliedFilter, setAppliedFilter] = useState<DashboardFilter>(getDefaultFilter)
  const [draftFilter, setDraftFilter] = useState<DashboardFilter>(getDefaultFilter)
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()))

  const loadDashboard = async (filter: DashboardFilter) => {
    try {
      setLoading(true)
      setError(null)

      const range = resolveFilterRange(filter)
      const dashboardData = await getDashboard({
        startDate: range.startDate,
        endDate: range.endDate,
      })

      setData(dashboardData)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard'
      setError(message)
      toast.danger(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard(appliedFilter)
  }, [appliedFilter])

  const recentOrders: DashboardRecentOrder[] = data.recentOrders
  const customerSummaries: DashboardTopCustomer[] = data.topCustomers
  const stateSummaries: DashboardStateSummary[] = data.stateSummaries
  const filterSummary = getFilterSummary(appliedFilter)
  const draftRange = resolveFilterRange(draftFilter)
  const hasIncompleteFixedRange =
    draftFilter.mode === 'fixed' &&
    draftFilter.preset !== 'all_time' &&
    (!draftRange.startDate || !draftRange.endDate)
  const calendarMonths = [visibleMonth, shiftMonth(visibleMonth, 1)]

  const openFilter = () => {
    setDraftFilter(appliedFilter)
    setVisibleMonth(startOfMonth(new Date(resolveFilterRange(appliedFilter).startDate ?? new Date())))
    setFilterOpen(true)
  }

  const applyFilter = () => {
    if (hasIncompleteFixedRange) {
      return
    }

    setAppliedFilter({
      ...draftFilter,
      ...normalizeRange(draftRange.startDate, draftRange.endDate),
    })
    setFilterOpen(false)
  }

  const updateDraftDate = (field: 'startDate' | 'endDate', value: string) => {
    setDraftFilter((current) => {
      const next = {
        ...current,
        mode: 'fixed' as const,
        preset: 'custom' as const,
        [field]: value || null,
      }

      return {
        ...next,
        ...normalizeRange(next.startDate, next.endDate),
      }
    })
  }

  const selectPreset = (preset: DashboardPreset) => {
    setDraftFilter(createFilterFromPreset(preset, draftFilter.mode))

    const range = getPresetRange(preset)
    setVisibleMonth(startOfMonth(new Date(range.startDate ?? new Date())))
  }

  const selectCalendarDate = (value: string) => {
    setDraftFilter((current) => {
      const nextRange = resolveFilterRange(current)

      if (!nextRange.startDate || !nextRange.endDate || nextRange.startDate !== nextRange.endDate) {
        return {
          mode: 'fixed',
          preset: 'custom',
          startDate: value,
          endDate: value,
        }
      }

      return {
        mode: 'fixed',
        preset: 'custom',
        ...normalizeRange(nextRange.startDate, value),
      }
    })
  }

  const stats = [
    {
      title: 'Orders',
      value: data.stats.orders,
      icon: ShoppingBag,
      tone: 'bg-blue-50 text-blue-700',
      note: `${filterSummary} range`,
    },
    {
      title: 'Customers',
      value: data.stats.customers,
      icon: Users,
      tone: 'bg-emerald-50 text-emerald-700',
      note: 'Unique ordering customers in range',
    },
    {
      title: 'Products',
      value: data.stats.products,
      icon: Boxes,
      tone: 'bg-amber-50 text-amber-700',
      note: `${data.stats.activeProducts} active in storefront`,
    },
    {
      title: 'Revenue',
      value: formatMoney(data.stats.revenue),
      icon: PackageCheck,
      tone: 'bg-violet-50 text-violet-700',
      note: 'Total placed COD orders in range',
    },
  ]

  return (
    <div className="min-h-full bg-gray-50 p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-600">Quick view of recent orders and core storefront counts.</p>
            <p className="mt-2 text-sm font-medium text-blue-700">Current filter: {filterSummary}</p>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={openFilter}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100"
            >
              <CalendarDays className="h-4 w-4" />
              {filterSummary}
              <ChevronDown className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => loadDashboard(appliedFilter)}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            {filterOpen ? (
              <div className="absolute right-0 top-[calc(100%+12px)] z-20 w-[min(920px,calc(100vw-5rem))] overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
                <div className="grid lg:grid-cols-[190px_minmax(0,1fr)]">
                  <aside className="border-b border-gray-200 bg-gray-50/80 p-3 lg:border-b-0 lg:border-r">
                    <div className="space-y-1">
                      {FILTER_PRESETS.map((preset) => {
                        const isActive = draftFilter.preset === preset.key

                        return (
                          <button
                            key={preset.key}
                            type="button"
                            onClick={() => selectPreset(preset.key)}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                              isActive ? 'bg-blue-50 font-semibold text-blue-700' : 'text-gray-700 hover:bg-white'
                            }`}
                          >
                            <span>{preset.label}</span>
                            {isActive ? <span className="text-base">✓</span> : null}
                          </button>
                        )
                      })}
                    </div>
                  </aside>

                  <section className="p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex rounded-xl bg-gray-100 p-1">
                        {(['fixed', 'rolling'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setDraftFilter((current) => ({ ...current, mode }))}
                            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                              draftFilter.mode === mode ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <input
                          type="date"
                          value={draftRange.startDate ?? ''}
                          onChange={(event) => updateDraftDate('startDate', event.target.value)}
                          className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-blue-400"
                        />
                        <span className="text-gray-400">→</span>
                        <input
                          type="date"
                          value={draftRange.endDate ?? ''}
                          onChange={(event) => updateDraftDate('endDate', event.target.value)}
                          className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-blue-400"
                        />
                      </div>
                    </div>

                    <div className="mt-6 grid gap-6 xl:grid-cols-2">
                      {calendarMonths.map((month, index) => {
                        const days = buildCalendarDays(month)

                        return (
                          <div key={`${month.getFullYear()}-${month.getMonth()}`}>
                            <div className="mb-4 flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() => setVisibleMonth((current) => shiftMonth(current, index === 0 ? -1 : 1))}
                                className="rounded-full p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                              >
                                {index === 0 ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                              </button>
                              <div className="text-sm font-semibold text-gray-900">{formatMonthLabel(month)}</div>
                              <div className="h-6 w-6" />
                            </div>

                            <div className="grid grid-cols-7 gap-y-2 text-center text-xs font-medium text-gray-400">
                              {DAY_LABELS.map((label) => (
                                <div key={label}>{label}</div>
                              ))}
                            </div>

                            <div className="mt-3 grid grid-cols-7 gap-1.5">
                              {days.map((day) => {
                                const selectionStart = draftRange.startDate
                                const selectionEnd = draftRange.endDate ?? draftRange.startDate
                                const isSelected = day.value === selectionStart || day.value === selectionEnd
                                const isInRange = !!selectionStart && !!selectionEnd && day.value >= selectionStart && day.value <= selectionEnd

                                return (
                                  <button
                                    key={day.value}
                                    type="button"
                                    onClick={() => selectCalendarDate(day.value)}
                                    className={`flex h-10 items-center justify-center rounded-xl text-sm transition ${
                                      isSelected
                                        ? 'bg-gray-900 font-semibold text-white'
                                        : isInRange
                                          ? 'bg-blue-50 text-blue-700'
                                          : day.outsideMonth
                                            ? 'text-gray-300 hover:bg-gray-50'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                                  >
                                    {day.label}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftFilter(appliedFilter)
                          setFilterOpen(false)
                        }}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={applyFilter}
                        disabled={hasIncompleteFixedRange}
                        className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        Apply
                      </button>
                    </div>
                  </section>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {error ? <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <article key={stat.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium uppercase tracking-[0.18em] text-gray-500">{stat.title}</div>
                    <div className="mt-3 text-3xl font-bold text-gray-900">{stat.value}</div>
                    <div className="mt-2 text-sm text-gray-500">{stat.note}</div>
                  </div>
                  <div className={`rounded-2xl p-3 ${stat.tone}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
          <section className="xl:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Delivery by State</h2>
                <p className="mt-1 text-sm text-gray-500">State-wise order distribution for the selected range.</p>
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-sm text-gray-500">Loading state summary...</div>
            ) : stateSummaries.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500">
                No state data available.
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr className="text-left text-gray-500">
                      <th className="py-3 pr-4 font-medium">State</th>
                      <th className="py-3 pr-4 font-medium">Order Share %</th>
                      <th className="py-3 font-medium">Order Count</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {stateSummaries.map((entry) => (
                      <tr key={entry.state}>
                        <td className="py-4 pr-4 font-medium text-gray-900">{entry.state}</td>
                        <td className="py-4 pr-4 text-gray-700">{entry.orderShare.toFixed(2)}%</td>
                        <td className="py-4 text-gray-700">{entry.orderCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
                <p className="mt-1 text-sm text-gray-500">Latest orders placed from the storefront for the selected range.</p>
              </div>
              <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">{data.stats.orders} total</div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-sm text-gray-500">Loading dashboard...</div>
            ) : recentOrders.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500">
                No orders yet.
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr className="text-left text-gray-500">
                      <th className="py-3 pr-4 font-medium">Order</th>
                      <th className="py-3 pr-4 font-medium">Customer</th>
                      <th className="py-3 pr-4 font-medium">Status</th>
                      <th className="py-3 pr-4 font-medium">Total</th>
                      <th className="py-3 font-medium">Placed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="py-4 pr-4">
                          <div className="font-medium text-gray-900">{order.orderNumber}</div>
                          <div className="text-xs text-gray-500">{order.itemCount} items</div>
                        </td>
                        <td className="py-4 pr-4 text-gray-600">{order.customerName}</td>
                        <td className="py-4 pr-4">
                          <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium uppercase tracking-wide text-gray-700">
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 pr-4 font-medium text-gray-900">{formatMoney(order.total)}</td>
                        <td className="py-4 text-gray-600">{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">Top Customers</h2>
            <p className="mt-1 text-sm text-gray-500">Customers ordered by total spend in the selected range.</p>

            {loading ? (
              <div className="py-16 text-center text-sm text-gray-500">Loading customers...</div>
            ) : customerSummaries.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500">
                No customers yet.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {customerSummaries.slice(0, 5).map((customer) => (
                    <article key={customer.id} className="rounded-xl bg-gray-50 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {customer.firstName} {customer.lastName}
                          </div>
                          <div className="mt-1 text-sm text-gray-500">{customer.phone}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900">{formatMoney(customer.totalSpent)}</div>
                          <div className="mt-1 text-xs text-gray-500">{customer.orderCount} orders</div>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}