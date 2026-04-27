import vine from '@vinejs/vine'

export const adminLoginValidator = vine.create({
  email: vine.string().email().maxLength(254),
  password: vine.string().minLength(8).maxLength(64),
})

export const createAdminStaffValidator = vine.create({
  email: vine.string().trim().email().maxLength(254),
  fullName: vine.string().trim().minLength(2).maxLength(120),
  password: vine.string().minLength(8).maxLength(64),
  role: vine.enum(['super_admin', 'staff'] as const).optional(),
  isActive: vine.boolean().optional(),
})

export const updateAdminStaffValidator = vine.create({
  fullName: vine.string().trim().minLength(2).maxLength(120).optional(),
  password: vine.string().minLength(8).maxLength(64).optional(),
  role: vine.enum(['super_admin', 'staff'] as const).optional(),
  isActive: vine.boolean().optional(),
})

export const updateStateStatusValidator = vine.create({
  isActive: vine.boolean(),
})

export const createPincodeValidator = vine.create({
  stateId: vine.number().positive(),
  code: vine.string().trim().regex(/^\d{6}$/),
  isActive: vine.boolean().optional(),
})

export const updatePincodeValidator = vine.create({
  code: vine.string().trim().regex(/^\d{6}$/).optional(),
  isActive: vine.boolean().optional(),
})

export const updatePincodeStatusValidator = vine.create({
  isActive: vine.boolean(),
})

export const createQuestionValidator = vine.create({
  text: vine.string().trim().minLength(5),
  options: vine
    .array(
      vine.object({
        text: vine.string().trim().minLength(2),
        dosha_tags: vine
          .array(vine.enum(['vata', 'pitta', 'kapha'] as const))
          .minLength(1)
          .maxLength(3),
        weight: vine.number().positive(),
        is_correct: vine.boolean().optional(),
        vata_score: vine.number().min(0).max(100).optional(),
        pitta_score: vine.number().min(0).max(100).optional(),
        kapha_score: vine.number().min(0).max(100).optional(),
        best_match: vine.enum(['vata', 'pitta', 'kapha'] as const).optional(),
      })
    )
    .optional(),
})

export const createOptionValidator = vine.create({
  question_id: vine.number().positive(),
  text: vine.string().trim().minLength(2),
  dosha_tags: vine
    .array(vine.enum(['vata', 'pitta', 'kapha'] as const))
    .minLength(1)
    .maxLength(3),
  weight: vine.number().positive(),
  is_correct: vine.boolean().optional(),
  vata_score: vine.number().min(0).max(100).optional(),
  pitta_score: vine.number().min(0).max(100).optional(),
  kapha_score: vine.number().min(0).max(100).optional(),
  best_match: vine.enum(['vata', 'pitta', 'kapha'] as const).optional(),
})

export const updateQuestionValidator = vine.create({
  text: vine.string().trim().minLength(5),
  options: vine.array(
    vine.object({
      text: vine.string().trim().minLength(2),
      dosha_tags: vine
        .array(vine.enum(['vata', 'pitta', 'kapha'] as const))
        .minLength(1)
        .maxLength(3),
      weight: vine.number().positive(),
      is_correct: vine.boolean(),
      vata_score: vine.number().min(0).max(100).optional(),
      pitta_score: vine.number().min(0).max(100).optional(),
      kapha_score: vine.number().min(0).max(100).optional(),
      best_match: vine.enum(['vata', 'pitta', 'kapha'] as const).optional(),
    })
  ),
})
