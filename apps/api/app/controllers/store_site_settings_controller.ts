import type { HttpContext } from '@adonisjs/core/http'
import SiteSetting from '#models/site_setting'

export default class StoreSiteSettingsController {
  async show(_ctx: HttpContext) {
    const setting = await SiteSetting.first()
    return {
      success: true,
      data: {
        headScript: setting?.headScript ?? null,
        facebookPixelId: setting?.facebookPixelId ?? null,
      },
    }
  }
}
