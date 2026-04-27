import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'admin_auth_access_tokens'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['tokenable_id'])
      table
        .foreign('tokenable_id')
        .references('id')
        .inTable('admins')
        .onDelete('CASCADE')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['tokenable_id'])
      table
        .foreign('tokenable_id')
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
    })
  }
}
