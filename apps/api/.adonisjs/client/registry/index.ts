/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'uploads.show_product_image': {
    methods: ["GET","HEAD"],
    pattern: '/uploads/products/:filename',
    tokens: [{"old":"/uploads/products/:filename","type":0,"val":"uploads","end":""},{"old":"/uploads/products/:filename","type":0,"val":"products","end":""},{"old":"/uploads/products/:filename","type":1,"val":"filename","end":""}],
    types: placeholder as Registry['uploads.show_product_image']['types'],
  },
  'admin_auth.login': {
    methods: ["POST"],
    pattern: '/api/admin/login',
    tokens: [{"old":"/api/admin/login","type":0,"val":"api","end":""},{"old":"/api/admin/login","type":0,"val":"admin","end":""},{"old":"/api/admin/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['admin_auth.login']['types'],
  },
  'admin_auth.logout': {
    methods: ["POST"],
    pattern: '/api/admin/logout',
    tokens: [{"old":"/api/admin/logout","type":0,"val":"api","end":""},{"old":"/api/admin/logout","type":0,"val":"admin","end":""},{"old":"/api/admin/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['admin_auth.logout']['types'],
  },
  'admin_uploads.store': {
    methods: ["POST"],
    pattern: '/api/admin/uploads',
    tokens: [{"old":"/api/admin/uploads","type":0,"val":"api","end":""},{"old":"/api/admin/uploads","type":0,"val":"admin","end":""},{"old":"/api/admin/uploads","type":0,"val":"uploads","end":""}],
    types: placeholder as Registry['admin_uploads.store']['types'],
  },
  'admin_shop_products.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/shop-products',
    tokens: [{"old":"/api/admin/shop-products","type":0,"val":"api","end":""},{"old":"/api/admin/shop-products","type":0,"val":"admin","end":""},{"old":"/api/admin/shop-products","type":0,"val":"shop-products","end":""}],
    types: placeholder as Registry['admin_shop_products.index']['types'],
  },
  'admin_shop_products.store': {
    methods: ["POST"],
    pattern: '/api/admin/shop-products',
    tokens: [{"old":"/api/admin/shop-products","type":0,"val":"api","end":""},{"old":"/api/admin/shop-products","type":0,"val":"admin","end":""},{"old":"/api/admin/shop-products","type":0,"val":"shop-products","end":""}],
    types: placeholder as Registry['admin_shop_products.store']['types'],
  },
  'admin_shop_products.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/shop-products/:id',
    tokens: [{"old":"/api/admin/shop-products/:id","type":0,"val":"api","end":""},{"old":"/api/admin/shop-products/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/shop-products/:id","type":0,"val":"shop-products","end":""},{"old":"/api/admin/shop-products/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_shop_products.show']['types'],
  },
  'admin_shop_products.update': {
    methods: ["PATCH"],
    pattern: '/api/admin/shop-products/:id',
    tokens: [{"old":"/api/admin/shop-products/:id","type":0,"val":"api","end":""},{"old":"/api/admin/shop-products/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/shop-products/:id","type":0,"val":"shop-products","end":""},{"old":"/api/admin/shop-products/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_shop_products.update']['types'],
  },
  'admin_shop_products.destroy': {
    methods: ["DELETE"],
    pattern: '/api/admin/shop-products/:id',
    tokens: [{"old":"/api/admin/shop-products/:id","type":0,"val":"api","end":""},{"old":"/api/admin/shop-products/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/shop-products/:id","type":0,"val":"shop-products","end":""},{"old":"/api/admin/shop-products/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_shop_products.destroy']['types'],
  },
  'admin_orders.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/orders',
    tokens: [{"old":"/api/admin/orders","type":0,"val":"api","end":""},{"old":"/api/admin/orders","type":0,"val":"admin","end":""},{"old":"/api/admin/orders","type":0,"val":"orders","end":""}],
    types: placeholder as Registry['admin_orders.index']['types'],
  },
  'admin_orders.export_csv': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/orders/export',
    tokens: [{"old":"/api/admin/orders/export","type":0,"val":"api","end":""},{"old":"/api/admin/orders/export","type":0,"val":"admin","end":""},{"old":"/api/admin/orders/export","type":0,"val":"orders","end":""},{"old":"/api/admin/orders/export","type":0,"val":"export","end":""}],
    types: placeholder as Registry['admin_orders.export_csv']['types'],
  },
  'admin_orders.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/orders/:id',
    tokens: [{"old":"/api/admin/orders/:id","type":0,"val":"api","end":""},{"old":"/api/admin/orders/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/orders/:id","type":0,"val":"orders","end":""},{"old":"/api/admin/orders/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_orders.show']['types'],
  },
  'admin_orders.update': {
    methods: ["PATCH"],
    pattern: '/api/admin/orders/:id',
    tokens: [{"old":"/api/admin/orders/:id","type":0,"val":"api","end":""},{"old":"/api/admin/orders/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/orders/:id","type":0,"val":"orders","end":""},{"old":"/api/admin/orders/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_orders.update']['types'],
  },
  'admin_dashboard.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/dashboard',
    tokens: [{"old":"/api/admin/dashboard","type":0,"val":"api","end":""},{"old":"/api/admin/dashboard","type":0,"val":"admin","end":""},{"old":"/api/admin/dashboard","type":0,"val":"dashboard","end":""}],
    types: placeholder as Registry['admin_dashboard.index']['types'],
  },
  'admin_customers.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/customers',
    tokens: [{"old":"/api/admin/customers","type":0,"val":"api","end":""},{"old":"/api/admin/customers","type":0,"val":"admin","end":""},{"old":"/api/admin/customers","type":0,"val":"customers","end":""}],
    types: placeholder as Registry['admin_customers.index']['types'],
  },
  'admin_staff.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/staff',
    tokens: [{"old":"/api/admin/staff","type":0,"val":"api","end":""},{"old":"/api/admin/staff","type":0,"val":"admin","end":""},{"old":"/api/admin/staff","type":0,"val":"staff","end":""}],
    types: placeholder as Registry['admin_staff.index']['types'],
  },
  'admin_staff.store': {
    methods: ["POST"],
    pattern: '/api/admin/staff',
    tokens: [{"old":"/api/admin/staff","type":0,"val":"api","end":""},{"old":"/api/admin/staff","type":0,"val":"admin","end":""},{"old":"/api/admin/staff","type":0,"val":"staff","end":""}],
    types: placeholder as Registry['admin_staff.store']['types'],
  },
  'admin_staff.update': {
    methods: ["PATCH"],
    pattern: '/api/admin/staff/:id',
    tokens: [{"old":"/api/admin/staff/:id","type":0,"val":"api","end":""},{"old":"/api/admin/staff/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/staff/:id","type":0,"val":"staff","end":""},{"old":"/api/admin/staff/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_staff.update']['types'],
  },
  'admin_staff.destroy': {
    methods: ["DELETE"],
    pattern: '/api/admin/staff/:id',
    tokens: [{"old":"/api/admin/staff/:id","type":0,"val":"api","end":""},{"old":"/api/admin/staff/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/staff/:id","type":0,"val":"staff","end":""},{"old":"/api/admin/staff/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_staff.destroy']['types'],
  },
  'admin_locations.states': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/locations/states',
    tokens: [{"old":"/api/admin/locations/states","type":0,"val":"api","end":""},{"old":"/api/admin/locations/states","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/states","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/states","type":0,"val":"states","end":""}],
    types: placeholder as Registry['admin_locations.states']['types'],
  },
  'admin_locations.update_state_status': {
    methods: ["PATCH"],
    pattern: '/api/admin/locations/states/:id/status',
    tokens: [{"old":"/api/admin/locations/states/:id/status","type":0,"val":"api","end":""},{"old":"/api/admin/locations/states/:id/status","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/states/:id/status","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/states/:id/status","type":0,"val":"states","end":""},{"old":"/api/admin/locations/states/:id/status","type":1,"val":"id","end":""},{"old":"/api/admin/locations/states/:id/status","type":0,"val":"status","end":""}],
    types: placeholder as Registry['admin_locations.update_state_status']['types'],
  },
  'admin_locations.pincodes': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/locations/pincodes',
    tokens: [{"old":"/api/admin/locations/pincodes","type":0,"val":"api","end":""},{"old":"/api/admin/locations/pincodes","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/pincodes","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/pincodes","type":0,"val":"pincodes","end":""}],
    types: placeholder as Registry['admin_locations.pincodes']['types'],
  },
  'admin_locations.store_pincode': {
    methods: ["POST"],
    pattern: '/api/admin/locations/pincodes',
    tokens: [{"old":"/api/admin/locations/pincodes","type":0,"val":"api","end":""},{"old":"/api/admin/locations/pincodes","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/pincodes","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/pincodes","type":0,"val":"pincodes","end":""}],
    types: placeholder as Registry['admin_locations.store_pincode']['types'],
  },
  'admin_locations.import_pincodes': {
    methods: ["POST"],
    pattern: '/api/admin/locations/pincodes/import',
    tokens: [{"old":"/api/admin/locations/pincodes/import","type":0,"val":"api","end":""},{"old":"/api/admin/locations/pincodes/import","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/pincodes/import","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/pincodes/import","type":0,"val":"pincodes","end":""},{"old":"/api/admin/locations/pincodes/import","type":0,"val":"import","end":""}],
    types: placeholder as Registry['admin_locations.import_pincodes']['types'],
  },
  'admin_locations.update_pincode': {
    methods: ["PATCH"],
    pattern: '/api/admin/locations/pincodes/:id',
    tokens: [{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"api","end":""},{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"pincodes","end":""},{"old":"/api/admin/locations/pincodes/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_locations.update_pincode']['types'],
  },
  'admin_locations.destroy_pincode': {
    methods: ["DELETE"],
    pattern: '/api/admin/locations/pincodes/:id',
    tokens: [{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"api","end":""},{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/pincodes/:id","type":0,"val":"pincodes","end":""},{"old":"/api/admin/locations/pincodes/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_locations.destroy_pincode']['types'],
  },
  'admin_locations.update_pincode_status': {
    methods: ["PATCH"],
    pattern: '/api/admin/locations/pincodes/:id/status',
    tokens: [{"old":"/api/admin/locations/pincodes/:id/status","type":0,"val":"api","end":""},{"old":"/api/admin/locations/pincodes/:id/status","type":0,"val":"admin","end":""},{"old":"/api/admin/locations/pincodes/:id/status","type":0,"val":"locations","end":""},{"old":"/api/admin/locations/pincodes/:id/status","type":0,"val":"pincodes","end":""},{"old":"/api/admin/locations/pincodes/:id/status","type":1,"val":"id","end":""},{"old":"/api/admin/locations/pincodes/:id/status","type":0,"val":"status","end":""}],
    types: placeholder as Registry['admin_locations.update_pincode_status']['types'],
  },
  'admin_site_settings.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/site-settings',
    tokens: [{"old":"/api/admin/site-settings","type":0,"val":"api","end":""},{"old":"/api/admin/site-settings","type":0,"val":"admin","end":""},{"old":"/api/admin/site-settings","type":0,"val":"site-settings","end":""}],
    types: placeholder as Registry['admin_site_settings.show']['types'],
  },
  'admin_site_settings.update': {
    methods: ["PATCH"],
    pattern: '/api/admin/site-settings',
    tokens: [{"old":"/api/admin/site-settings","type":0,"val":"api","end":""},{"old":"/api/admin/site-settings","type":0,"val":"admin","end":""},{"old":"/api/admin/site-settings","type":0,"val":"site-settings","end":""}],
    types: placeholder as Registry['admin_site_settings.update']['types'],
  },
  'store_products.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/store/products',
    tokens: [{"old":"/api/store/products","type":0,"val":"api","end":""},{"old":"/api/store/products","type":0,"val":"store","end":""},{"old":"/api/store/products","type":0,"val":"products","end":""}],
    types: placeholder as Registry['store_products.index']['types'],
  },
  'store_products.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/store/products/:slug',
    tokens: [{"old":"/api/store/products/:slug","type":0,"val":"api","end":""},{"old":"/api/store/products/:slug","type":0,"val":"store","end":""},{"old":"/api/store/products/:slug","type":0,"val":"products","end":""},{"old":"/api/store/products/:slug","type":1,"val":"slug","end":""}],
    types: placeholder as Registry['store_products.show']['types'],
  },
  'store_orders.store': {
    methods: ["POST"],
    pattern: '/api/store/orders',
    tokens: [{"old":"/api/store/orders","type":0,"val":"api","end":""},{"old":"/api/store/orders","type":0,"val":"store","end":""},{"old":"/api/store/orders","type":0,"val":"orders","end":""}],
    types: placeholder as Registry['store_orders.store']['types'],
  },
  'store_orders.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/store/orders/:orderNumber',
    tokens: [{"old":"/api/store/orders/:orderNumber","type":0,"val":"api","end":""},{"old":"/api/store/orders/:orderNumber","type":0,"val":"store","end":""},{"old":"/api/store/orders/:orderNumber","type":0,"val":"orders","end":""},{"old":"/api/store/orders/:orderNumber","type":1,"val":"orderNumber","end":""}],
    types: placeholder as Registry['store_orders.show']['types'],
  },
  'store_locations.states': {
    methods: ["GET","HEAD"],
    pattern: '/api/store/locations/states',
    tokens: [{"old":"/api/store/locations/states","type":0,"val":"api","end":""},{"old":"/api/store/locations/states","type":0,"val":"store","end":""},{"old":"/api/store/locations/states","type":0,"val":"locations","end":""},{"old":"/api/store/locations/states","type":0,"val":"states","end":""}],
    types: placeholder as Registry['store_locations.states']['types'],
  },
  'store_site_settings.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/store/site-settings',
    tokens: [{"old":"/api/store/site-settings","type":0,"val":"api","end":""},{"old":"/api/store/site-settings","type":0,"val":"store","end":""},{"old":"/api/store/site-settings","type":0,"val":"site-settings","end":""}],
    types: placeholder as Registry['store_site_settings.show']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
