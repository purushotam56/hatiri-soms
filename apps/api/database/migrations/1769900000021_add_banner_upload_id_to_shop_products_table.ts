import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'shop_products'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('banner_upload_id').unsigned().nullable().references('id').inTable('uploads').onDelete('SET NULL')
      table.index(['banner_upload_id'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['banner_upload_id'])
      table.dropColumn('banner_upload_id')
    })
  }
}