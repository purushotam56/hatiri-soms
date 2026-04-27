import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'shop_orders'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('order_number').notNullable().unique()
      table.integer('customer_id').unsigned().notNullable().references('id').inTable('shop_customers').onDelete('CASCADE')
      table.enum('status', ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).notNullable().defaultTo('pending')
      table.enum('payment_method', ['cod']).notNullable().defaultTo('cod')
      table.enum('payment_status', ['pending', 'paid']).notNullable().defaultTo('pending')
      table.integer('subtotal').notNullable()
      table.integer('total').notNullable()
      table.string('currency').notNullable().defaultTo('INR')
      table.text('notes').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['customer_id'])
      table.index(['status'])
      table.index(['created_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}