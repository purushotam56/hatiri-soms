import { useEffect, useState } from 'react'
import { RefreshCw, ShoppingBag, Users, WalletCards } from 'lucide-react'
import { toast } from '@heroui/react'

import { DateRangeFilter } from '../../components/DateRangeFilter'
import {
  DEFAULT_DATE_RANGE_FILTER,
  getFilterSummary,
  resolveFilterRange,
  type DateRangeFilter as DateRangeFilterValue,
} from '../../lib/dateRangeFilter'
import { getCustomers, type AdminCustomer } from '../../services/shopCustomersApi'

const formatMoney = (value: number) => `Rs. ${value.toLocaleString('en-IN')}`

export default function CustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [appliedFilter, setAppliedFilter] = useState<DateRangeFilterValue>(DEFAULT_DATE_RANGE_FILTER)

  const loadCustomers = async (filter = appliedFilter) => {
    try {
      setLoading(true)
      setError(null)
      const range = resolveFilterRange(filter)
      setCustomers(
        await getCustomers({
          startDate: range.startDate,
          endDate: range.endDate,
        })
      )
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load customers'
      setError(message)
      toast.danger(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers(appliedFilter)
  }, [appliedFilter])

  const filterSummary = getFilterSummary(appliedFilter)
  const totalOrders = customers.reduce((sum, customer) => sum + customer.orderCount, 0)
  const totalRevenue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0)

  const summaryCards = [
    {
      title: 'Customers',
      value: customers.length,
      note: `${filterSummary} range`,
      icon: Users,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Orders',
      value: totalOrders,
      note: 'Filtered purchase activity',
      icon: ShoppingBag,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Revenue',
      value: formatMoney(totalRevenue),
      note: 'Spend in selected range',
      icon: WalletCards,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ]

  return (
    <div className="min-h-full bg-gray-50 p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
            </div>
            <p className="mt-2 text-gray-600">See who is buying and how much they have ordered.</p>
            <p className="mt-2 text-sm font-medium text-blue-700">Current filter: {filterSummary}</p>
          </div>

          <div className="flex items-center gap-3">
            <DateRangeFilter value={appliedFilter} onApply={setAppliedFilter} />
            <button
              type="button"
              onClick={() => loadCustomers(appliedFilter)}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {error ? <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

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

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-500">Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500">
              No customers found for the selected range.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-3 pr-4 font-medium">Customer</th>
                    <th className="py-3 pr-4 font-medium">Contact</th>
                    <th className="py-3 pr-4 font-medium">Location</th>
                    <th className="py-3 pr-4 font-medium">Orders</th>
                    <th className="py-3 pr-4 font-medium">Spent</th>
                    <th className="py-3 font-medium">Last order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td className="py-4 pr-4">
                        <div className="font-medium text-gray-900">
                          {customer.firstName} {customer.lastName}
                        </div>
                        <div className="text-xs text-gray-500">Customer #{customer.id}</div>
                      </td>
                      <td className="py-4 pr-4 text-gray-600">
                        <div>{customer.phone}</div>
                        <div>{customer.email || 'No email'}</div>
                      </td>
                      <td className="py-4 pr-4 text-gray-600">
                        {customer.city}, {customer.state}
                      </td>
                      <td className="py-4 pr-4 font-medium text-gray-900">{customer.orderCount}</td>
                      <td className="py-4 pr-4 font-medium text-gray-900">{formatMoney(customer.totalSpent)}</td>
                      <td className="py-4 text-gray-600">
                        {customer.lastOrderAt
                          ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(customer.lastOrderAt))
                          : 'No orders'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}