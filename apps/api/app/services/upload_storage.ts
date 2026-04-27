import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const currentFilePath = fileURLToPath(import.meta.url)

function getProjectRoot() {
  const buildMarker = `${sep}build${sep}`
  const appMarker = `${sep}app${sep}`

  if (currentFilePath.includes(buildMarker)) {
    return currentFilePath.split(buildMarker)[0]
  }

  if (currentFilePath.includes(appMarker)) {
    return currentFilePath.split(appMarker)[0]
  }

  return process.cwd()
}

const projectRoot = getProjectRoot()
const uploadsRoot = process.env.UPLOADS_DIR || join(projectRoot, 'storage', 'uploads')

export const productUploadsDirectory = 'uploads/products'

export function getProductUploadsDestination() {
  return join(uploadsRoot, 'products')
}

export function getProductUploadPublicPath(filename: string) {
  return `/${productUploadsDirectory}/${filename}`
}

export function getProductUploadFilePath(filename: string) {
  return join(getProductUploadsDestination(), filename)
}