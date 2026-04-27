import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'site_settings'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('facebook_pixel_id').nullable()
      table.text('facebook_access_token').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('facebook_pixel_id')
      table.dropColumn('facebook_access_token')
    })
  }
}