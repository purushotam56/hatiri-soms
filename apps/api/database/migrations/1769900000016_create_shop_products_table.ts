import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'shop_products'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('name').notNullable()
      table.string('slug').notNullable().unique()
      table.text('description').nullable()
      table.text('image_url').notNullable()
      table.text('secondary_image_url').nullable()
      table.text('gallery').notNullable().defaultTo('[]')
      table.text('sizes').notNullable().defaultTo('[]')
      table.integer('price').notNullable()
      table.integer('compare_at_price').nullable()
      table.string('sale_label').nullable()
      table.boolean('is_featured').notNullable().defaultTo(false)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.integer('sort_order').notNullable().defaultTo(0)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['slug'])
      table.index(['is_active'])
      table.index(['is_featured'])
      table.index(['sort_order'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}