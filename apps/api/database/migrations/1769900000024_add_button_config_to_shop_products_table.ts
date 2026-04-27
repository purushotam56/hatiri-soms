import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'shop_products'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('enable_cart_button').notNullable().defaultTo(false)
      table.string('cart_button_text').nullable()
      table.boolean('enable_order_button').notNullable().defaultTo(true)
      table.string('order_button_text').nullable()

      table.index(['enable_cart_button'])
      table.index(['enable_order_button'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['enable_cart_button'])
      table.dropIndex(['enable_order_button'])
      table.dropColumn('enable_cart_button')
      table.dropColumn('cart_button_text')
      table.dropColumn('enable_order_button')
      table.dropColumn('order_button_text')
    })
  }
}