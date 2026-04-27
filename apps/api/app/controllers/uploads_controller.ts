import { access, readFile } from 'node:fs/promises'
import { basename, extname } from 'node:path'
import type { HttpContext } from '@adonisjs/core/http'
import { getProductUploadFilePath } from '#services/upload_storage'

const contentTypes: Record<string, string> = {
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

export default class UploadsController {
  async showProductImage({ params, response }: HttpContext) {
    const filename = String(params.filename || '')

    if (!filename || basename(filename) !== filename) {
      return response.badRequest({ success: false, message: 'invalid filename' })
    }

    const filePath = getProductUploadFilePath(filename)

    try {
      await access(filePath)
    } catch {
      return response.notFound({ success: false, message: 'file not found' })
    }

    const extension = extname(filename).toLowerCase()
    const file = await readFile(filePath)

    response.header('cache-control', 'public, max-age=31536000, immutable')
    response.header('content-type', contentTypes[extension] ?? 'application/octet-stream')

    return response.send(file)
  }
}