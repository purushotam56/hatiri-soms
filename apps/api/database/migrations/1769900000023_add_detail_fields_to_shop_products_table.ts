import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'shop_products'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('category_label').nullable()
      table.string('cta_label').nullable()
      table.string('shipping_badge').nullable()
      table.string('estimated_delivery_text').nullable()
      table.string('return_policy_text').nullable()
      table.integer('viewer_count').nullable()
      table.text('detail_items').notNullable().defaultTo('[]')

      table.index(['category_label'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['category_label'])
      table.dropColumn('category_label')
      table.dropColumn('cta_label')
      table.dropColumn('shipping_badge')
      table.dropColumn('estimated_delivery_text')
      table.dropColumn('return_policy_text')
      table.dropColumn('viewer_count')
      table.dropColumn('detail_items')
    })
  }
}