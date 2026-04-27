import type { HttpContext } from '@adonisjs/core/http'
import type { MultipartFile } from '@adonisjs/core/bodyparser'
import { readFile } from 'node:fs/promises'
import State from '#models/state'
import Pincode from '#models/pincode'
import {
  createPincodeValidator,
  updatePincodeStatusValidator,
  updatePincodeValidator,
  updateStateStatusValidator,
} from '#validators/admin'

function parseCsvLine(line: string) {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index++) {
    const char = line[index]

    if (char === '"') {
      const nextChar = line[index + 1]
      if (inQuotes && nextChar === '"') {
        current += '"'
        index++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

type CsvImportRow = {
  rowNumber: number
  rawLine: string
  columns: string[]
}

type InvalidImportRow = {
  rowNumber: number
  rowData: string
  reason: string
}

const HEADER_ALIASES = {
  pincode: ['pincode', 'code', 'postalcode', 'postal_code'],
  stateCode: ['state_code', 'statecode', 'state code'],
  stateName: ['state_name', 'statename', 'state name', 'state'],
} as const

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '')
}

function findHeaderIndex(headers: string[], aliases: readonly string[]) {
  const normalizedAliases = aliases.map((alias) => normalizeHeader(alias))
  return headers.findIndex((header) => normalizedAliases.includes(normalizeHeader(header)))
}

function hasKnownHeader(headers: string[]) {
  return Object.values(HEADER_ALIASES).some((aliases) => findHeaderIndex(headers, aliases) >= 0)
}

function readCsvRows(contents: string) {
  const normalized = contents.replace(/^\uFEFF/, '')
  const lines = normalized
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    return {
      rows: [] as CsvImportRow[],
      headerColumns: [] as string[],
      hasHeader: false,
    }
  }

  const firstColumns = parseCsvLine(lines[0])
  const hasHeader = hasKnownHeader(firstColumns)
  const startIndex = hasHeader ? 1 : 0

  return {
    headerColumns: hasHeader ? firstColumns : [],
    hasHeader,
    rows: lines.slice(startIndex).map((line, index) => ({
      rowNumber: startIndex + index + 1,
      rawLine: line,
      columns: parseCsvLine(line),
    })),
  }
}

export default class AdminLocationsController {
  async states({ response }: HttpContext) {
    const states = await State.query().orderBy('is_active', 'desc').orderBy('name', 'asc')

    return response.ok({
      success: true,
      data: states,
    })
  }

  async updateStateStatus({ params, request, response }: HttpContext) {
    const state = await State.find(params.id)

    if (!state) {
      return response.notFound({
        success: false,
        message: 'State not found',
      })
    }

    const payload = await request.validateUsing(updateStateStatusValidator)
    state.isActive = payload.isActive
    await state.save()

    return response.ok({
      success: true,
      data: state,
    })
  }

  async pincodes({ request, response }: HttpContext) {
    const stateId = Number(request.input('stateId'))

    if (!Number.isInteger(stateId) || stateId <= 0) {
      return response.badRequest({
        success: false,
        message: 'stateId query param is required',
      })
    }

    const pincodes = await Pincode.query()
      .where('state_id', stateId)
      .orderBy('is_active', 'desc')
      .orderBy('code', 'asc')

    return response.ok({
      success: true,
      data: pincodes,
    })
  }

  async storePincode({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createPincodeValidator)

    const state = await State.find(payload.stateId)
    if (!state) {
      return response.badRequest({
        success: false,
        message: 'State not found',
      })
    }

    const exists = await Pincode.query()
      .where('state_id', payload.stateId)
      .where('code', payload.code)
      .first()

    if (exists) {
      return response.conflict({
        success: false,
        message: 'Pincode already exists for selected state',
      })
    }

    const pincode = await Pincode.create({
      stateId: payload.stateId,
      code: payload.code,
      isActive: payload.isActive ?? true,
    })

    return response.created({
      success: true,
      data: pincode,
    })
  }

  async importPincodes({ request, response }: HttpContext) {
    const stateIdInput = request.input('stateId')
    const stateId = stateIdInput ? Number(stateIdInput) : null
    if (stateIdInput && (!Number.isInteger(stateId) || Number(stateId) <= 0)) {
      return response.badRequest({
        success: false,
        message: 'stateId must be a positive integer',
      })
    }

    const file = request.file('file', {
      size: '10mb',
      extnames: ['csv'],
    }) as MultipartFile | null

    if (!file) {
      return response.badRequest({ success: false, message: 'CSV file is required' })
    }

    if (!file.isValid) {
      return response.badRequest({
        success: false,
        message: file.errors[0]?.message ?? 'Invalid CSV file',
      })
    }

    if (!file.tmpPath) {
      return response.badRequest({ success: false, message: 'Uploaded CSV file could not be processed' })
    }

    const contents = await readFile(file.tmpPath, 'utf8')
    const { rows, headerColumns, hasHeader } = readCsvRows(contents)

    if (rows.length === 0) {
      return response.badRequest({
        success: false,
        message: 'No rows found in CSV file',
      })
    }

    const selectedState = stateId ? await State.find(stateId) : null
    if (stateId && !selectedState) {
      return response.badRequest({
        success: false,
        message: 'Selected state not found',
      })
    }

    const states = await State.query().select('id', 'name', 'code')
    const stateByCode = new Map(states.map((state) => [state.code.trim().toLowerCase(), state]))
    const stateByName = new Map(states.map((state) => [state.name.trim().toLowerCase(), state]))

    const pincodeColumnIndex = hasHeader ? findHeaderIndex(headerColumns, HEADER_ALIASES.pincode) : 0
    const stateCodeColumnIndex = hasHeader ? findHeaderIndex(headerColumns, HEADER_ALIASES.stateCode) : -1
    const stateNameColumnIndex = hasHeader ? findHeaderIndex(headerColumns, HEADER_ALIASES.stateName) : -1

    if (pincodeColumnIndex < 0) {
      return response.badRequest({
        success: false,
        message: 'CSV must contain a pincode column or use the first column for pincodes',
      })
    }

    const invalidRows: InvalidImportRow[] = []
    const candidateRows: Array<{ rowNumber: number; rowData: string; stateId: number; code: string }> = []
    const seenKeys = new Set<string>()
    let duplicateCount = 0

    for (const row of rows) {
      const rawCode = row.columns[pincodeColumnIndex] ?? ''
      const code = rawCode.replace(/\D/g, '')

      if (!/^\d{6}$/.test(code)) {
        invalidRows.push({ rowNumber: row.rowNumber, rowData: row.rawLine, reason: 'Invalid pincode' })
        continue
      }

      const rawStateCode = stateCodeColumnIndex >= 0 ? (row.columns[stateCodeColumnIndex] ?? '').trim() : ''
      const rawStateName = stateNameColumnIndex >= 0 ? (row.columns[stateNameColumnIndex] ?? '').trim() : ''
      const resolvedState = rawStateCode
        ? stateByCode.get(rawStateCode.toLowerCase())
        : rawStateName
          ? stateByName.get(rawStateName.toLowerCase())
          : selectedState

      if (!resolvedState) {
        invalidRows.push({
          rowNumber: row.rowNumber,
          rowData: row.rawLine,
          reason: 'State not found. Provide state_code/state_name or select a fallback state.',
        })
        continue
      }

      const key = `${resolvedState.id}:${code}`
      if (seenKeys.has(key)) {
        duplicateCount += 1
        invalidRows.push({ rowNumber: row.rowNumber, rowData: row.rawLine, reason: 'Duplicate pincode in CSV' })
        continue
      }

      seenKeys.add(key)
      candidateRows.push({
        rowNumber: row.rowNumber,
        rowData: row.rawLine,
        stateId: resolvedState.id,
        code,
      })
    }

    if (candidateRows.length === 0) {
      return response.badRequest({
        success: false,
        message: 'No importable pincode rows found in CSV file',
        data: {
          importedCount: 0,
          duplicateCount,
          invalidCount: invalidRows.length,
          totalRows: rows.length,
          invalidRows,
        },
      })
    }

    const existingPincodes = await Pincode.query()
      .whereIn('state_id', [...new Set(candidateRows.map((row) => row.stateId))])
      .whereIn('code', [...new Set(candidateRows.map((row) => row.code))])

    const existingKeys = new Set(existingPincodes.map((item) => `${item.stateId}:${item.code}`))
    const rowsToInsert = candidateRows.filter((row) => {
      const key = `${row.stateId}:${row.code}`
      if (!existingKeys.has(key)) {
        return true
      }

      duplicateCount += 1
      invalidRows.push({
        rowNumber: row.rowNumber,
        rowData: row.rowData,
        reason: 'Pincode already exists for the resolved state',
      })
      return false
    })

    if (rowsToInsert.length > 0) {
      await Pincode.createMany(
        rowsToInsert.map((row) => ({
          stateId: row.stateId,
          code: row.code,
          isActive: true,
        }))
      )
    }

    return response.ok({
      success: true,
      data: {
        importedCount: rowsToInsert.length,
        duplicateCount,
        invalidCount: invalidRows.length - duplicateCount,
        totalRows: rows.length,
        invalidRows,
      },
      message: `Imported ${rowsToInsert.length} pincode(s)`,
    })
  }

  async updatePincode({ params, request, response }: HttpContext) {
    const pincode = await Pincode.find(params.id)

    if (!pincode) {
      return response.notFound({
        success: false,
        message: 'Pincode not found',
      })
    }

    const payload = await request.validateUsing(updatePincodeValidator)

    if (payload.code && payload.code !== pincode.code) {
      const exists = await Pincode.query()
        .where('state_id', pincode.stateId)
        .where('code', payload.code)
        .whereNot('id', pincode.id)
        .first()

      if (exists) {
        return response.conflict({
          success: false,
          message: 'Pincode already exists for selected state',
        })
      }

      pincode.code = payload.code
    }

    if (payload.isActive !== undefined) {
      pincode.isActive = payload.isActive
    }

    await pincode.save()

    return response.ok({
      success: true,
      data: pincode,
    })
  }

  async destroyPincode({ params, response }: HttpContext) {
    const pincode = await Pincode.find(params.id)

    if (!pincode) {
      return response.notFound({
        success: false,
        message: 'Pincode not found',
      })
    }

    await pincode.delete()

    return response.ok({
      success: true,
      message: 'Pincode deleted successfully',
    })
  }

  async updatePincodeStatus({ params, request, response }: HttpContext) {
    const pincode = await Pincode.find(params.id)

    if (!pincode) {
      return response.notFound({
        success: false,
        message: 'Pincode not found',
      })
    }

    const payload = await request.validateUsing(updatePincodeStatusValidator)
    pincode.isActive = payload.isActive
    await pincode.save()

    return response.ok({
      success: true,
      data: pincode,
    })
  }
}
