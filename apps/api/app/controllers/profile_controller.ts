import UserTransformer from '#transformers/user_transformer'
import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async show({ auth }: HttpContext) {
    return UserTransformer.transform(auth.getUserOrFail() as User)
  }
}
