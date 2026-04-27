import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'admins'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('role').notNullable().defaultTo('super_admin')
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('last_login_at').nullable()
      table.integer('created_by_admin_id').unsigned().nullable()
      table.integer('updated_by_admin_id').unsigned().nullable()
      table.timestamp('deleted_at').nullable()

      table.foreign('created_by_admin_id').references('id').inTable('admins').onDelete('SET NULL')
      table.foreign('updated_by_admin_id').references('id').inTable('admins').onDelete('SET NULL')
      table.index(['role'])
      table.index(['is_active'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['created_by_admin_id'])
      table.dropForeign(['updated_by_admin_id'])
      table.dropIndex(['role'])
      table.dropIndex(['is_active'])

      table.dropColumn('role')
      table.dropColumn('is_active')
      table.dropColumn('last_login_at')
      table.dropColumn('created_by_admin_id')
      table.dropColumn('updated_by_admin_id')
      table.dropColumn('deleted_at')
    })
  }
}
