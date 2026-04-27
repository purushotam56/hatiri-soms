/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

router.get('/', () => {
  return { hello: 'world' }
})

router.get('/uploads/products/:filename', [() => import('#controllers/uploads_controller'), 'showProductImage'])

router
  .group(() => {
    router
      .group(() => {
        router.post('login', [() => import('#controllers/admin_auth_controller'), 'login'])
        router.post('logout', [() => import('#controllers/admin_auth_controller'), 'logout']).use(middleware.auth({guards : ['adminApi']}))

        router
          .group(() => {
            router.post('uploads', [() => import('#controllers/admin_uploads_controller'), 'store'])
            router.get('shop-products', [() => import('#controllers/admin_shop_products_controller'), 'index'])
            router.post('shop-products', [() => import('#controllers/admin_shop_products_controller'), 'store'])
            router.get('shop-products/:id', [() => import('#controllers/admin_shop_products_controller'), 'show'])
            router.patch('shop-products/:id', [() => import('#controllers/admin_shop_products_controller'), 'update'])
            router.delete('shop-products/:id', [() => import('#controllers/admin_shop_products_controller'), 'destroy'])

            router.get('orders', [() => import('#controllers/admin_orders_controller'), 'index'])
            router.get('orders/export', [() => import('#controllers/admin_orders_controller'), 'exportCsv'])
            router.get('orders/:id', [() => import('#controllers/admin_orders_controller'), 'show'])
            router.patch('orders/:id', [() => import('#controllers/admin_orders_controller'), 'update'])
            router.get('dashboard', [() => import('#controllers/admin_dashboard_controller'), 'index'])

            router.get('customers', [() => import('#controllers/admin_customers_controller'), 'index'])

            router.get('staff', [() => import('#controllers/admin_staff_controller'), 'index'])
            router.post('staff', [() => import('#controllers/admin_staff_controller'), 'store'])
            router.patch('staff/:id', [() => import('#controllers/admin_staff_controller'), 'update'])
            router.delete('staff/:id', [() => import('#controllers/admin_staff_controller'), 'destroy'])

            router.get('locations/states', [() => import('#controllers/admin_locations_controller'), 'states'])
            router.patch('locations/states/:id/status', [() => import('#controllers/admin_locations_controller'), 'updateStateStatus'])
            router.get('locations/pincodes', [() => import('#controllers/admin_locations_controller'), 'pincodes'])
            router.post('locations/pincodes', [() => import('#controllers/admin_locations_controller'), 'storePincode'])
            router.post('locations/pincodes/import', [() => import('#controllers/admin_locations_controller'), 'importPincodes'])
            router.patch('locations/pincodes/:id', [() => import('#controllers/admin_locations_controller'), 'updatePincode'])
            router.delete('locations/pincodes/:id', [() => import('#controllers/admin_locations_controller'), 'destroyPincode'])
            router.patch('locations/pincodes/:id/status', [() => import('#controllers/admin_locations_controller'), 'updatePincodeStatus'])

            router.get('site-settings', [() => import('#controllers/admin_site_settings_controller'), 'show'])
            router.patch('site-settings', [() => import('#controllers/admin_site_settings_controller'), 'update'])
          })
          .use(middleware.auth({guards : ['adminApi']}))
      })
      .prefix('admin')

    router
      .group(() => {
        router.get('products', [() => import('#controllers/store_products_controller'), 'index'])
        router.get('products/:slug', [() => import('#controllers/store_products_controller'), 'show'])
        router.post('orders', [() => import('#controllers/store_orders_controller'), 'store'])
        router.get('orders/:orderNumber', [() => import('#controllers/store_orders_controller'), 'show'])
        router.get('locations/states', [() => import('#controllers/store_locations_controller'), 'states'])
        router.get('site-settings', [() => import('#controllers/store_site_settings_controller'), 'show'])
      })
      .prefix('store')
  })
  .prefix('/api')
