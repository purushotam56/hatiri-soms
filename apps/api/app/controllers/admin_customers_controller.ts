import type { HttpContext } from '@adonisjs/core/http'
import ShopCustomer from '#models/shop_customer'

export default class AdminCustomersController {
  async index({ request }: HttpContext) {
    const startDate = String(request.input('startDate', '') || '').trim()
    const endDate = String(request.input('endDate', '') || '').trim()

    const customersQuery = ShopCustomer.query()

    if (startDate || endDate) {
      customersQuery.whereHas('orders', (ordersQuery) => {
        if (startDate) {
          ordersQuery.whereRaw('DATE(created_at) >= ?', [startDate])
        }

        if (endDate) {
          ordersQuery.whereRaw('DATE(created_at) <= ?', [endDate])
        }
      })
    }

    const customers = await customersQuery
      .preload('orders', (ordersQuery) => {
        if (startDate) {
          ordersQuery.whereRaw('DATE(created_at) >= ?', [startDate])
        }

        if (endDate) {
          ordersQuery.whereRaw('DATE(created_at) <= ?', [endDate])
        }

        ordersQuery.orderBy('created_at', 'desc')
      })
      .orderBy('created_at', 'desc')

    return {
      success: true,
      data: customers.map((customer) => {
        const totalSpent = customer.orders.reduce((sum, order) => sum + order.total, 0)
        const lastOrder = customer.orders
          .slice()
          .sort((left, right) => right.createdAt.toMillis() - left.createdAt.toMillis())[0]

        return {
          ...customer.serialize(),
          orderCount: customer.orders.length,
          totalSpent,
          lastOrderAt: lastOrder?.createdAt ?? null,
        }
      }),
    }
  }
}