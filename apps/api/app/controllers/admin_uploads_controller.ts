import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { extname } from 'node:path'
import type { HttpContext } from '@adonisjs/core/http'
import { appUrl } from '#config/app'
import Upload from '#models/upload'
import { getProductUploadPublicPath, getProductUploadsDestination, productUploadsDirectory } from '#services/upload_storage'

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

export default class AdminUploadsController {
  async store({ request, response }: HttpContext) {
    const file = request.file('file', {
      size: '20mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    })

    if (!file) {
      return response.badRequest({ success: false, message: 'file is required' })
    }

    if (!file.isValid) {
      return response.badRequest({ success: false, message: file.errors[0]?.message ?? 'invalid file' })
    }

    const extension = extname(file.clientName || '').toLowerCase() || (file.extname ? `.${file.extname}` : '')
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      return response.badRequest({ success: false, message: 'unsupported file type' })
    }

    const directory = productUploadsDirectory
    const destination = getProductUploadsDestination()
    const filename = `${randomUUID()}${extension}`

    await mkdir(destination, { recursive: true })
    await file.move(destination, { name: filename, overwrite: false })

    if (!file.fileName) {
      return response.internalServerError({ success: false, message: 'failed to store file' })
    }

    const upload = await Upload.create({
      disk: 'local',
      bucket: null,
      directory,
      filename,
      originalName: file.clientName,
      mimeType: file.type ?? null,
      size: file.size,
      url: appUrl ? new URL(getProductUploadPublicPath(filename), appUrl).toString() : getProductUploadPublicPath(filename),
    })

    return response.created({
      success: true,
      data: upload,
    })
  }
}