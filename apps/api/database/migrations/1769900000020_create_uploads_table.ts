import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'uploads'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('disk').notNullable().defaultTo('local')
      table.string('bucket').nullable()
      table.string('directory').notNullable()
      table.string('filename').notNullable()
      table.string('original_name').notNullable()
      table.string('mime_type').nullable()
      table.integer('size').notNullable().defaultTo(0)
      table.text('url').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['directory'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}