import type { HttpContext } from '@adonisjs/core/http'
import { adminLoginValidator } from '#validators/admin'
import Admin from '#models/admin'
import { DateTime } from 'luxon'

export default class AdminAuthController {
  async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(adminLoginValidator)

    // Create access token
    const admin = await Admin.verifyCredentials(email, password)

    if (!admin.isActive || admin.deletedAt) {
      return response.forbidden({
        success: false,
        message: 'Admin account is inactive',
      })
    }

    admin.lastLoginAt = DateTime.now()
    await admin.save()

    const token = await Admin.accessTokens.create(admin)

    return {
      user: {
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        isActive: admin.isActive,
        initials: admin.initials,
        isAdmin : true
      },
      token: token.value!.release(),
    }
  }

  async logout({ auth }: HttpContext) {
    const user = auth.getUserOrFail() as Admin
    if (user.currentAccessToken) {
      await Admin.accessTokens.delete(user, user.currentAccessToken.identifier)
    }

    return {
      message: 'Logged out successfully',
    }
  }
}

