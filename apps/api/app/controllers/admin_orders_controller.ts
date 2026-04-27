import type { HttpContext } from '@adonisjs/core/http'
import ShopOrder from '#models/shop_order'

export default class AdminOrdersController {
  private buildFilteredQuery(search: string, startDate: string, endDate: string) {
    const query = ShopOrder.query()

    if (search) {
      query.where((builder) => {
        builder
          .whereILike('order_number', `%${search}%`)
          .orWhereHas('customer', (customerQuery) => {
            customerQuery
              .whereILike('first_name', `%${search}%`)
              .orWhereILike('last_name', `%${search}%`)
              .orWhereILike('phone', `%${search}%`)
          })
      })
    }

    if (startDate) {
      query.whereRaw('DATE(created_at) >= ?', [startDate])
    }

    if (endDate) {
      query.whereRaw('DATE(created_at) <= ?', [endDate])
    }

    return query
  }

  private escapeCsv(value: string | number | null | undefined) {
    const normalized = value == null ? '' : String(value)
    const escaped = normalized.replaceAll('"', '""')
    return `"${escaped}"`
  }

  async index({ request }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const perPage = Math.min(50, Math.max(1, Number(request.input('perPage', 10)) || 10))
    const search = String(request.input('search', '') || '').trim()
    const startDate = String(request.input('startDate', '') || '').trim()
    const endDate = String(request.input('endDate', '') || '').trim()

    const paginatedOrders = await this.buildFilteredQuery(search, startDate, endDate)
      .preload('customer')
      .preload('items')
      .orderBy('created_at', 'desc')
      .paginate(page, perPage)

    const payload = paginatedOrders.toJSON()

    return {
      success: true,
      data: payload.data,
      meta: {
        total: payload.meta.total,
        perPage: payload.meta.perPage,
        currentPage: payload.meta.currentPage,
        lastPage: payload.meta.lastPage,
      },
    }
  }

  async exportCsv({ request, response }: HttpContext) {
    const search = String(request.input('search', '') || '').trim()
    const startDate = String(request.input('startDate', '') || '').trim()
    const endDate = String(request.input('endDate', '') || '').trim()

    const orders = await this.buildFilteredQuery(search, startDate, endDate)
      .preload('customer')
      .preload('items')
      .orderBy('created_at', 'desc')

    const serializedOrders = orders.map((order) => order.serialize() as any)

    if (serializedOrders.length === 0) {
      return response.badRequest({ success: false, message: 'No orders found for selected filters' })
    }

    const headers = [
      'Order Id',
      'Date',
      'Time',
      'Product Names',
      'Product Size',
      'Customer FirstName',
      'Customer LastName',
      'Mobile Number',
      'Address Line 1',
      'Address Line 2',
      'PinCode',
      'City',
      'State',
      'Product Prices',
      'Order Quantity',
      // 'Subtotal',
      // 'Total',
      // 'Currency',
      // 'Order Status',
      // 'Payment Status',
      // 'Notes',
    ]

    const rows = serializedOrders.map((order) => {
      const itemCount = (order.items ?? []).reduce(
        (sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 0),
        0
      )

      const formattedDate = new Date(order.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })

      const formattedTime = new Date(order.createdAt).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })

      return [
        order.orderNumber,
        formattedDate || '',
        formattedTime || '',
        (order.items ?? []).map((item: { productName?: string }) => item.productName).join('; ') || '',
        (order.items ?? []).map((item: { size?: string }) => item.size).join('; ') || '',
        order.customer?.firstName || '',
        order.customer?.lastName || '',
        order.customer?.phone || '',
        order.customer?.addressLine1 || '',
        order.customer?.addressLine2 || '',
        order.customer?.postalCode || '',
        order.customer?.city || '',
        order.customer?.state || '',
        order.total,
        itemCount,
        // order.subtotal,
        // order.currency,
        // order.status,
        // order.paymentStatus,
        // order.notes,
      ]
    })

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => this.escapeCsv(value)).join(','))
      .join('\n')

    const timestamp = new Date().toISOString().slice(0, 10)
    response.header('Content-Type', 'text/csv; charset=utf-8')
    response.header('Content-Disposition', `attachment; filename="orders-${timestamp}.csv"`)

    return `\uFEFF${csv}`
  }

  async show({ params, response }: HttpContext) {
    const order = await ShopOrder.query()
      .where('id', params.id)
      .preload('customer')
      .preload('items')
      .first()

    if (!order) {
      return response.notFound({ success: false, message: 'Order not found' })
    }

    return {
      success: true,
      data: order,
    }
  }

  async update({ params, request, response }: HttpContext) {
    const order = await ShopOrder.find(params.id)

    if (!order) {
      return response.notFound({ success: false, message: 'Order not found' })
    }

    const payload = request.only(['status', 'paymentStatus', 'notes']) as {
      status?: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
      paymentStatus?: 'pending' | 'paid'
      notes?: string
    }

    if (
      payload.status &&
      !['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(payload.status)
    ) {
      return response.badRequest({ success: false, message: 'Invalid order status' })
    }

    if (payload.paymentStatus && !['pending', 'paid'].includes(payload.paymentStatus)) {
      return response.badRequest({ success: false, message: 'Invalid payment status' })
    }

    order.merge({
      ...(payload.status ? { status: payload.status } : {}),
      ...(payload.paymentStatus ? { paymentStatus: payload.paymentStatus } : {}),
      ...(payload.notes !== undefined ? { notes: payload.notes.trim() || null } : {}),
    })

    await order.save()
    await order.load('customer')
    await order.load('items')

    return {
      success: true,
      data: order,
    }
  }
}