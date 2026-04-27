import jwt from 'jsonwebtoken'
import env from '#start/env'
import User from '#models/user'

export default class AdminAuthService {
  async login(email: string, password: string) {
    const user = await User.verifyCredentials(email, password)

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
      },
      env.get('JWT_SECRET'),
      {
        expiresIn: env.get('JWT_EXPIRES_IN') as jwt.SignOptions['expiresIn'],
      }
    )

    return {
      user,
      token,
    }
  }
}
