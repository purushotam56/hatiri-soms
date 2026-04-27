import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import Admin from '#models/admin'
import { createAdminStaffValidator, updateAdminStaffValidator } from '#validators/admin'

function canManageStaff(admin: Admin) {
  return admin.role === 'super_admin'
}

async function ensureCanManageStaff(auth: HttpContext['auth'], response: HttpContext['response']) {
  const admin = auth.getUserOrFail() as Admin

  if (!canManageStaff(admin)) {
    response.forbidden({ success: false, message: 'Only super admins can manage staff' })
    return null
  }

  return admin
}

export default class AdminStaffController {
  async index({ auth }: HttpContext) {
    auth.getUserOrFail()

    const admins = await Admin.query()
      .whereNull('deleted_at')
      .orderBy('created_at', 'desc')

    return {
      success: true,
      data: admins,
    }
  }

  async store({ auth, request, response }: HttpContext) {
    const actor = await ensureCanManageStaff(auth, response)
    if (!actor) {
      return
    }

    const payload = await request.validateUsing(createAdminStaffValidator)

    const existing = await Admin.query()
      .where('email', payload.email.toLowerCase())
      .whereNull('deleted_at')
      .first()

    if (existing) {
      return response.conflict({ success: false, message: 'Admin with this email already exists' })
    }

    const admin = await Admin.create({
      email: payload.email.toLowerCase(),
      fullName: payload.fullName,
      password: payload.password,
      role: payload.role ?? 'staff',
      isActive: payload.isActive ?? true,
      createdByAdminId: actor.id,
      updatedByAdminId: actor.id,
    } as any)

    return response.created({
      success: true,
      data: admin,
    })
  }

  async update({ auth, params, request, response }: HttpContext) {
    const actor = await ensureCanManageStaff(auth, response)
    if (!actor) {
      return
    }

    const admin = await Admin.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .first()

    if (!admin) {
      return response.notFound({ success: false, message: 'Admin not found' })
    }

    const payload = await request.validateUsing(updateAdminStaffValidator)

    if (payload.role) {
      admin.role = payload.role
    }

    if (payload.fullName) {
      admin.fullName = payload.fullName
    }

    if (payload.isActive !== undefined) {
      admin.isActive = payload.isActive
    }

    if (payload.password) {
      admin.password = payload.password
    }

    ;(admin as any).updatedByAdminId = actor.id

    await admin.save()

    return {
      success: true,
      data: admin,
    }
  }

  async destroy({ auth, params, response }: HttpContext) {
    const actor = await ensureCanManageStaff(auth, response)
    if (!actor) {
      return
    }

    const admin = await Admin.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .first()

    if (!admin) {
      return response.notFound({ success: false, message: 'Admin not found' })
    }

    if (admin.id === actor.id) {
      return response.badRequest({ success: false, message: 'You cannot delete your own account' })
    }

    admin.isActive = false
    ;(admin as any).deletedAt = DateTime.now()
    ;(admin as any).updatedByAdminId = actor.id

    await admin.save()

    return {
      success: true,
      message: 'Admin deleted successfully',
    }
  }
}
