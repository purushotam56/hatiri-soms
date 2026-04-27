/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  uploads: {
    showProductImage: typeof routes['uploads.show_product_image']
  }
  adminAuth: {
    login: typeof routes['admin_auth.login']
    logout: typeof routes['admin_auth.logout']
  }
  adminUploads: {
    store: typeof routes['admin_uploads.store']
  }
  adminShopProducts: {
    index: typeof routes['admin_shop_products.index']
    store: typeof routes['admin_shop_products.store']
    show: typeof routes['admin_shop_products.show']
    update: typeof routes['admin_shop_products.update']
    destroy: typeof routes['admin_shop_products.destroy']
  }
  adminOrders: {
    index: typeof routes['admin_orders.index']
    exportCsv: typeof routes['admin_orders.export_csv']
    show: typeof routes['admin_orders.show']
    update: typeof routes['admin_orders.update']
  }
  adminDashboard: {
    index: typeof routes['admin_dashboard.index']
  }
  adminCustomers: {
    index: typeof routes['admin_customers.index']
  }
  adminStaff: {
    index: typeof routes['admin_staff.index']
    store: typeof routes['admin_staff.store']
    update: typeof routes['admin_staff.update']
    destroy: typeof routes['admin_staff.destroy']
  }
  adminLocations: {
    states: typeof routes['admin_locations.states']
    updateStateStatus: typeof routes['admin_locations.update_state_status']
    pincodes: typeof routes['admin_locations.pincodes']
    storePincode: typeof routes['admin_locations.store_pincode']
    importPincodes: typeof routes['admin_locations.import_pincodes']
    updatePincode: typeof routes['admin_locations.update_pincode']
    destroyPincode: typeof routes['admin_locations.destroy_pincode']
    updatePincodeStatus: typeof routes['admin_locations.update_pincode_status']
  }
  adminSiteSettings: {
    show: typeof routes['admin_site_settings.show']
    update: typeof routes['admin_site_settings.update']
  }
  storeProducts: {
    index: typeof routes['store_products.index']
    show: typeof routes['store_products.show']
  }
  storeOrders: {
    store: typeof routes['store_orders.store']
    show: typeof routes['store_orders.show']
  }
  storeLocations: {
    states: typeof routes['store_locations.states']
  }
  storeSiteSettings: {
    show: typeof routes['store_site_settings.show']
  }
}
