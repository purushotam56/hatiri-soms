import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

const parseDateStart = (value?: string | null) => {
  if (!value) {
    return null
  }

  const parsed = DateTime.fromISO(value, { zone: 'utc' })
  if (!parsed.isValid) {
    return null
  }

  return parsed.startOf('day').toJSDate()
}

const parseDateEnd = (value?: string | null) => {
  if (!value) {
    return null
  }

  const parsed = DateTime.fromISO(value, { zone: 'utc' })
  if (!parsed.isValid) {
    return null
  }

  return parsed.endOf('day').toJSDate()
}

const applyDateRange = (
  query: ReturnType<typeof db.query>,
  startDate: Date | null,
  endDate: Date | null,
  column = 'created_at'
) => {
  if (startDate) {
    query.where(column, '>=', startDate)
  }

  if (endDate) {
    query.where(column, '<=', endDate)
  }

  return query
}

export default class AdminDashboardController {
  async index({ request }: HttpContext) {
    const startDateInput = String(request.input('startDate', '') || '').trim() || null
    const endDateInput = String(request.input('endDate', '') || '').trim() || null

    const startDate = parseDateStart(startDateInput)
    const endDate = parseDateEnd(endDateInput)

    const statsResult = (await applyDateRange(
      db.from('shop_orders as o'),
      startDate,
      endDate,
      'o.created_at'
    )
      .select(
        db.raw('COUNT(*)::int as orders_count'),
        db.raw('COUNT(DISTINCT o.customer_id)::int as customers_count'),
        db.raw('COALESCE(SUM(o.total), 0) as revenue_total')
      )
      .first()) as
      | {
          orders_count?: number | string
          customers_count?: number | string
          revenue_total?: number | string
        }
      | undefined

    const productsResult = (await db
      .from('shop_products')
      .select(
        db.raw('COUNT(*)::int as products_total'),
        db.raw('SUM(CASE WHEN is_active = true THEN 1 ELSE 0 END)::int as active_products')
      )
      .first()) as
      | {
          products_total?: number | string
          active_products?: number | string
        }
      | undefined

    const recentOrdersRows = (await applyDateRange(
      db.from('shop_orders as o')
        .innerJoin('shop_customers as c', 'c.id', 'o.customer_id')
        .leftJoin('shop_order_items as oi', 'oi.order_id', 'o.id'),
      startDate,
      endDate,
      'o.created_at'
    )
      .select(
        'o.id',
        'o.order_number',
        'o.status',
        'o.total',
        'o.created_at',
        'c.first_name',
        'c.last_name',
        db.raw('COALESCE(SUM(oi.quantity), 0)::int as item_count')
      )
      .groupBy('o.id', 'o.order_number', 'o.status', 'o.total', 'o.created_at', 'c.first_name', 'c.last_name')
      .orderBy('o.created_at', 'desc')
      .limit(5)) as Array<{
      id: number
      order_number: string
      status: string
      total: number | string
      created_at: string | Date
      first_name: string
      last_name: string
      item_count: number | string
    }>

    const topCustomerRows = (await applyDateRange(
      db.from('shop_orders as o').innerJoin('shop_customers as c', 'c.id', 'o.customer_id'),
      startDate,
      endDate,
      'o.created_at'
    )
      .select(
        'c.id',
        'c.first_name',
        'c.last_name',
        'c.phone',
        db.raw('COUNT(o.id)::int as order_count'),
        db.raw('COALESCE(SUM(o.total), 0) as total_spent')
      )
      .groupBy('c.id', 'c.first_name', 'c.last_name', 'c.phone')
      .orderBy('total_spent', 'desc')
      .limit(5)) as Array<{
      id: number
      first_name: string
      last_name: string
      phone: string
      order_count: number | string
      total_spent: number | string
    }>

    const stateRows = (await applyDateRange(
      db.from('shop_orders as o').innerJoin('shop_customers as c', 'c.id', 'o.customer_id'),
      startDate,
      endDate,
      'o.created_at'
    )
      .select('c.state', db.raw('COUNT(o.id)::int as order_count'))
      .groupBy('c.state')
      .orderBy('order_count', 'desc')
      .limit(100)) as Array<{
      state: string | null
      order_count: number | string
    }>

    const totalOrders = Number(statsResult?.orders_count ?? 0)

    return {
      success: true,
      data: {
        stats: {
          orders: totalOrders,
          customers: Number(statsResult?.customers_count ?? 0),
          products: Number(productsResult?.products_total ?? 0),
          activeProducts: Number(productsResult?.active_products ?? 0),
          revenue: Number(statsResult?.revenue_total ?? 0),
        },
        recentOrders: recentOrdersRows.map((row) => ({
          id: row.id,
          orderNumber: row.order_number,
          customerName: `${row.first_name} ${row.last_name}`.trim(),
          status: row.status,
          total: Number(row.total ?? 0),
          createdAt: row.created_at,
          itemCount: Number(row.item_count ?? 0),
        })),
        topCustomers: topCustomerRows.map((row) => ({
          id: row.id,
          firstName: row.first_name,
          lastName: row.last_name,
          phone: row.phone,
          totalSpent: Number(row.total_spent ?? 0),
          orderCount: Number(row.order_count ?? 0),
        })),
        stateSummaries: stateRows.map((row) => {
          const orderCount = Number(row.order_count ?? 0)
          const orderShare = totalOrders > 0 ? (orderCount / totalOrders) * 100 : 0

          return {
            state: (row.state || 'Unknown').trim() || 'Unknown',
            orderCount,
            orderShare,
          }
        }),
      },
    }
  }
}
