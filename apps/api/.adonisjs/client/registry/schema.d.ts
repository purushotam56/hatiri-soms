/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractResponse } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'uploads.show_product_image': {
    methods: ["GET","HEAD"]
    pattern: '/uploads/products/:filename'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { filename: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/uploads_controller').default['showProductImage']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/uploads_controller').default['showProductImage']>>>
    }
  }
  'admin_auth.login': {
    methods: ["POST"]
    pattern: '/api/admin/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').adminLoginValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').adminLoginValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_auth_controller').default['login']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_auth_controller').default['login']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_auth.logout': {
    methods: ["POST"]
    pattern: '/api/admin/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_auth_controller').default['logout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_auth_controller').default['logout']>>>
    }
  }
  'admin_uploads.store': {
    methods: ["POST"]
    pattern: '/api/admin/uploads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_uploads_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_uploads_controller').default['store']>>>
    }
  }
  'admin_shop_products.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/shop-products'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['index']>>>
    }
  }
  'admin_shop_products.store': {
    methods: ["POST"]
    pattern: '/api/admin/shop-products'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['store']>>>
    }
  }
  'admin_shop_products.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/shop-products/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['show']>>>
    }
  }
  'admin_shop_products.update': {
    methods: ["PATCH"]
    pattern: '/api/admin/shop-products/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['update']>>>
    }
  }
  'admin_shop_products.destroy': {
    methods: ["DELETE"]
    pattern: '/api/admin/shop-products/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_shop_products_controller').default['destroy']>>>
    }
  }
  'admin_orders.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/orders'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['index']>>>
    }
  }
  'admin_orders.export_csv': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/orders/export'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['exportCsv']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['exportCsv']>>>
    }
  }
  'admin_orders.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/orders/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['show']>>>
    }
  }
  'admin_orders.update': {
    methods: ["PATCH"]
    pattern: '/api/admin/orders/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_orders_controller').default['update']>>>
    }
  }
  'admin_dashboard.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/dashboard'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_dashboard_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_dashboard_controller').default['index']>>>
    }
  }
  'admin_customers.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/customers'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_customers_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_customers_controller').default['index']>>>
    }
  }
  'admin_staff.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/staff'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['index']>>>
    }
  }
  'admin_staff.store': {
    methods: ["POST"]
    pattern: '/api/admin/staff'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').createAdminStaffValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').createAdminStaffValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_staff.update': {
    methods: ["PATCH"]
    pattern: '/api/admin/staff/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').updateAdminStaffValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').updateAdminStaffValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_staff.destroy': {
    methods: ["DELETE"]
    pattern: '/api/admin/staff/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_staff_controller').default['destroy']>>>
    }
  }
  'admin_locations.states': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/locations/states'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['states']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['states']>>>
    }
  }
  'admin_locations.update_state_status': {
    methods: ["PATCH"]
    pattern: '/api/admin/locations/states/:id/status'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').updateStateStatusValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').updateStateStatusValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['updateStateStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['updateStateStatus']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_locations.pincodes': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/locations/pincodes'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['pincodes']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['pincodes']>>>
    }
  }
  'admin_locations.store_pincode': {
    methods: ["POST"]
    pattern: '/api/admin/locations/pincodes'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').createPincodeValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').createPincodeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['storePincode']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['storePincode']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_locations.import_pincodes': {
    methods: ["POST"]
    pattern: '/api/admin/locations/pincodes/import'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['importPincodes']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['importPincodes']>>>
    }
  }
  'admin_locations.update_pincode': {
    methods: ["PATCH"]
    pattern: '/api/admin/locations/pincodes/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').updatePincodeValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').updatePincodeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['updatePincode']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['updatePincode']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_locations.destroy_pincode': {
    methods: ["DELETE"]
    pattern: '/api/admin/locations/pincodes/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['destroyPincode']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['destroyPincode']>>>
    }
  }
  'admin_locations.update_pincode_status': {
    methods: ["PATCH"]
    pattern: '/api/admin/locations/pincodes/:id/status'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin').updatePincodeStatusValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin').updatePincodeStatusValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['updatePincodeStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_locations_controller').default['updatePincodeStatus']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin_site_settings.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/site-settings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_site_settings_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_site_settings_controller').default['show']>>>
    }
  }
  'admin_site_settings.update': {
    methods: ["PATCH"]
    pattern: '/api/admin/site-settings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_site_settings_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_site_settings_controller').default['update']>>>
    }
  }
  'store_products.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/store/products'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/store_products_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/store_products_controller').default['index']>>>
    }
  }
  'store_products.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/store/products/:slug'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/store_products_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/store_products_controller').default['show']>>>
    }
  }
  'store_orders.store': {
    methods: ["POST"]
    pattern: '/api/store/orders'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/store_orders_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/store_orders_controller').default['store']>>>
    }
  }
  'store_orders.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/store/orders/:orderNumber'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { orderNumber: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/store_orders_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/store_orders_controller').default['show']>>>
    }
  }
  'store_locations.states': {
    methods: ["GET","HEAD"]
    pattern: '/api/store/locations/states'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/store_locations_controller').default['states']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/store_locations_controller').default['states']>>>
    }
  }
  'store_site_settings.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/store/site-settings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/store_site_settings_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/store_site_settings_controller').default['show']>>>
    }
  }
}
