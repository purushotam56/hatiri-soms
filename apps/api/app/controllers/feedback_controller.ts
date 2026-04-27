import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { Exception } from '@adonisjs/core/exceptions'
import Feedback from '#models/feedback'

const submitFeedbackValidator = vine.compile(
  vine.object({
    session_id: vine.number().positive().optional(),
    rating: vine.number().min(1).max(5),
    tags: vine.array(vine.string()).optional(),
    comment: vine.string().trim().maxLength(2000).optional(),
  })
)

export default class FeedbackController {
  async store({ auth, request }: HttpContext) {
    const user = await auth.authenticate()
    if (!user) {
      throw new Exception('Unauthorized', { status: 401 })
    }

    const payload = await request.validateUsing(submitFeedbackValidator)

    const feedback = await Feedback.create({
      userId: user.id,
      sessionId: payload.session_id ?? null,
      rating: payload.rating,
      tags: payload.tags ?? [],
      comment: payload.comment ?? null,
    })

    return {
      success: true,
      message: 'Feedback submitted successfully',
      feedbackId: feedback.id,
    }
  }
}
