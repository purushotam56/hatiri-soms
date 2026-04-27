import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
// import Pincode from '#models/pincode'
import ShopCustomer from '#models/shop_customer'
import ShopOrder from '#models/shop_order'
import ShopOrderItem from '#models/shop_order_item'
import ShopProduct from '#models/shop_product'
import State from '#models/state'

type CheckoutItem = {
  productId?: number
  productSlug?: string
  quantity: number
  size: string
}

type TransactionClient = Awaited<ReturnType<typeof db.transaction>>

const ORDER_NUMBER_PREFIX = 'AF-'

const formatOrderNumber = (sequence: number) => `${ORDER_NUMBER_PREFIX}${String(sequence).padStart(2, '0')}`

const parseOrderNumberSequence = (orderNumber: string) => {
  const match = orderNumber.match(/^AF-(\d+)$/)
  return match ? Number(match[1]) : null
}

const buildOrderNumber = async (trx: TransactionClient) => {
  const existingOrders = await ShopOrder.query({ client: trx }).select('orderNumber')

  const latestSequence = existingOrders.reduce((maxSequence, order) => {
    const sequence = parseOrderNumberSequence(order.orderNumber)
    return sequence !== null && sequence > maxSequence ? sequence : maxSequence
  }, 0)

  return formatOrderNumber(latestSequence + 1)
}

export default class StoreOrdersController {
  async show({ params, response }: HttpContext) {
    const orderNumber = params.orderNumber?.trim()

    if (!orderNumber) {
      return response.badRequest({
        success: false,
        message: 'Order number is required',
      })
    }

    const order = await ShopOrder.query()
      .where('order_number', orderNumber)
      .preload('customer')
      .preload('items')
      .first()

    if (!order) {
      return response.notFound({
        success: false,
        message: 'Order not found',
      })
    }

    return response.ok({
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotal: order.subtotal,
        total: order.total,
        currency: order.currency,
        notes: order.notes,
        createdAt: order.createdAt,
        customer: {
          firstName: order.customer.firstName,
          lastName: order.customer.lastName,
          phone: order.customer.phone,
          email: order.customer.email,
          addressLine1: order.customer.addressLine1,
          addressLine2: order.customer.addressLine2,
          city: order.customer.city,
          state: order.customer.state,
          postalCode: order.customer.postalCode,
          notes: order.customer.notes,
        },
        items: order.items.map((item) => ({
          id: item.id,
          shopProductId: item.shopProductId,
          productName: item.productName,
          productSlug: item.productSlug,
          imageUrl: item.imageUrl,
          size: item.size,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
      },
    })
  }

  async store({ request, response }: HttpContext) {
    const payload = request.only([
      'firstName',
      'lastName',
      'phone',
      'email',
      'addressLine1',
      'addressLine2',
      'city',
      'state',
      'postalCode',
      'notes',
      'items',
    ]) as {
      firstName?: string
      lastName?: string
      phone?: string
      email?: string
      addressLine1?: string
      addressLine2?: string
      city?: string
      state?: string
      postalCode?: string
      notes?: string
      items?: CheckoutItem[]
    }

    if (
      !payload.firstName ||
      !payload.lastName ||
      !payload.phone ||
      !payload.addressLine1 ||
      !payload.city ||
      !payload.state ||
      !payload.postalCode ||
      !Array.isArray(payload.items) ||
      payload.items.length === 0
    ) {
      return response.badRequest({
        success: false,
        message: 'Customer details and at least one order item are required',
      })
    }

    const normalizedState = payload.state.trim()
    const normalizedPostalCode = payload.postalCode.trim()

    const state = await State.query()
      .whereRaw('LOWER(name) = ?', [normalizedState.toLowerCase()])
      .where('is_active', true)
      .first()

    if (!state) {
      return response.badRequest({
        success: false,
        message: 'Selected state is not available for delivery',
      })
    }

    // const pincode = await Pincode.query()
    //   .where('state_id', state.id)
    //   .where('code', normalizedPostalCode)
    //   .where('is_active', true)
    //   .first()

    // if (!pincode) {
    //   return response.badRequest({
    //     success: false,
    //     message: 'Pincode invalid or not available for selected state',
    //   })
    // }

    // 24-hour order limit: max 2 orders per phone number
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const recentOrderCount = await ShopOrder.query()
      .join('shop_customers', 'shop_orders.customer_id', 'shop_customers.id')
      .where('shop_customers.phone', payload.phone.trim())
      .where('shop_orders.created_at', '>=', since24h)
      .count('shop_orders.id as total')
      .first()

    const orderCount = Number((recentOrderCount?.$extras as { total?: string | number } | undefined)?.total ?? 0)

    if (orderCount >= 2) {
      return response.tooManyRequests({
        success: false,
        message:
          'You have already placed 2 orders in the last 24 hours. Please try again after 24 hours.',
      })
    }

    const productIds = [...new Set(payload.items.map((item) => item.productId).filter((value): value is number => Number.isInteger(value)))]
    const productSlugs = [...new Set(payload.items.map((item) => item.productSlug?.trim()).filter((value): value is string => Boolean(value)))]
    const products = await ShopProduct.query()
      .where((query) => {
        if (productIds.length > 0) {
          query.whereIn('id', productIds)
        }

        if (productSlugs.length > 0) {
          if (productIds.length > 0) {
            query.orWhereIn('slug', productSlugs)
          } else {
            query.whereIn('slug', productSlugs)
          }
        }
      })
      .where('is_active', true)

    if (products.length === 0) {
      return response.badRequest({ success: false, message: 'No valid products found for this order' })
    }

    const productMap = new Map(products.map((product) => [String(product.id), product]))
    const productSlugMap = new Map(products.map((product) => [product.slug, product]))
    const invalidItem = payload.items.find(
      (item) =>
        (!item.productId && !item.productSlug?.trim()) ||
        (!productMap.has(String(item.productId)) && !productSlugMap.has(item.productSlug?.trim() || '')) ||
        item.quantity < 1 ||
        !item.size?.trim()
    )

    if (invalidItem) {
      return response.badRequest({ success: false, message: 'Order contains invalid items' })
    }

    const trx = await db.transaction()

    try {
      let customer = await ShopCustomer.query({ client: trx })
        .where('phone', payload.phone.trim())
        .if(payload.email?.trim(), (query) => query.orWhere('email', payload.email!.trim()))
        .first()

      if (customer) {
        customer.useTransaction(trx)
        customer.merge({
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          phone: payload.phone.trim(),
          email: payload.email?.trim() || null,
          addressLine1: payload.addressLine1.trim(),
          addressLine2: payload.addressLine2?.trim() || null,
          city: payload.city.trim(),
          state: normalizedState,
          postalCode: normalizedPostalCode,
          notes: payload.notes?.trim() || null,
        })
        await customer.save()
      } else {
        customer = await ShopCustomer.create(
          {
            firstName: payload.firstName.trim(),
            lastName: payload.lastName.trim(),
            phone: payload.phone.trim(),
            email: payload.email?.trim() || null,
            addressLine1: payload.addressLine1.trim(),
            addressLine2: payload.addressLine2?.trim() || null,
            city: payload.city.trim(),
            state: normalizedState,
            postalCode: normalizedPostalCode,
            notes: payload.notes?.trim() || null,
          },
          { client: trx }
        )
      }

      const lineItems = payload.items.map((item) => {
        const product = productMap.get(String(item.productId)) || productSlugMap.get(item.productSlug?.trim() || '')

        if (!product) {
          throw new Error('Order contains an unknown product')
        }

        const quantity = Number(item.quantity)
        const unitPrice = product.price

        return {
          shopProductId: product.id,
          productName: product.name,
          productSlug: product.slug,
          imageUrl: product.imageUrl,
          size: item.size.trim(),
          quantity,
          unitPrice,
          lineTotal: unitPrice * quantity,
        }
      })

      const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0)
      const orderNumber = await buildOrderNumber(trx)

      const order = await ShopOrder.create(
        {
          orderNumber,
          customerId: customer.id,
          status: 'pending',
          paymentMethod: 'cod',
          paymentStatus: 'pending',
          subtotal,
          total: subtotal,
          currency: 'INR',
          notes: payload.notes?.trim() || null,
        },
        { client: trx }
      )

      await ShopOrderItem.createMany(
        lineItems.map((item) => ({
          ...item,
          orderId: order.id,
        })),
        { client: trx }
      )

      await trx.commit()

      return response.created({
        success: true,
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          total: order.total,
        },
      })
    } catch (error) {
      await trx.rollback()
      return response.internalServerError({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to place order',
      })
    }
  }
}