import type { HttpContext } from '@adonisjs/core/http'
import State from '#models/state'


export default class StoreLocationsController {
  async states({ response }: HttpContext) {
    const states = await State.query().where('is_active', true).orderBy('name', 'asc')

    return response.ok({ success: true, data: states })
  }
}
