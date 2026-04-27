import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import SiteSetting from '#models/site_setting'

const updateValidator = vine.compile(
  vine.object({
    headScript: vine.string().optional(),
    facebookPixelId: vine.string().trim().optional(),
    facebookAccessToken: vine.string().trim().optional(),
  })
)

export default class AdminSiteSettingsController {
  private async getOrCreate(): Promise<SiteSetting> {
    let setting = await SiteSetting.first()
    if (!setting) {
      setting = await SiteSetting.create({
        headScript: null,
        facebookPixelId: null,
        facebookAccessToken: null,
      })
    }
    return setting
  }

  async show(_ctx: HttpContext) {
    const setting = await this.getOrCreate()
    return { success: true, data: setting }
  }

  async update({ request }: HttpContext) {
    const data = await request.validateUsing(updateValidator)
    const setting = await this.getOrCreate()
    setting.headScript = data.headScript ?? null
    setting.facebookPixelId = data.facebookPixelId ?? null
    setting.facebookAccessToken = data.facebookAccessToken ?? null
    await setting.save()
    return { success: true, data: setting }
  }
}
