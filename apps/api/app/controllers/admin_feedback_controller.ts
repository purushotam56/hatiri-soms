import type { HttpContext } from '@adonisjs/core/http'
import Feedback from '#models/feedback'
import User from '#models/user'

export default class AdminFeedbackController {
  async index({ response }: HttpContext) {
    const feedbackEntries = await Feedback.query().orderBy('created_at', 'desc')

    const userIds = [...new Set(feedbackEntries.map((entry) => entry.userId))]
    const users = userIds.length > 0 ? await User.query().whereIn('id', userIds) : []
    const userById = new Map(users.map((user) => [user.id, user]))

    return response.ok({
      feedback: feedbackEntries.map((entry) => {
        const user = userById.get(entry.userId)

        return {
          id: entry.id,
          userId: entry.userId,
          sessionId: entry.sessionId,
          rating: entry.rating,
          tags: entry.tags ?? [],
          comment: entry.comment,
          createdAt: entry.createdAt,
          updatedAt: entry.updatedAt,
          user: user
            ? {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
              }
            : null,
        }
      }),
    })
  }
}