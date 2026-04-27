import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'shop_order_items'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('order_id').unsigned().notNullable().references('id').inTable('shop_orders').onDelete('CASCADE')
      table.integer('shop_product_id').unsigned().nullable().references('id').inTable('shop_products').onDelete('SET NULL')
      table.string('product_name').notNullable()
      table.string('product_slug').notNullable()
      table.text('image_url').notNullable()
      table.string('size').notNullable()
      table.integer('unit_price').notNullable()
      table.integer('quantity').notNullable()
      table.integer('line_total').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['order_id'])
      table.index(['shop_product_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}