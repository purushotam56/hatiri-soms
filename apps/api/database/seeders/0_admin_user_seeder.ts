import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import env from '#start/env'
import Admin from '#models/admin'

export default class extends BaseSeeder {
  async run() {
    if (env.get('SEEDER_TYPE') === 'old') {
      const email = env.get('ADMIN_SEED_EMAIL') ?? 'admin@test.com'
      const password = env.get('ADMIN_SEED_PASSWORD') ?? 'Admin@12345'
      await User.updateOrCreate(
        { email },
        {
          fullName: 'Alpha Full Fill Admin',
          password,
        }
      )

      await Admin.updateOrCreate(
        { email },
        {
          fullName: 'Alpha Full Fill Admin',
          password,
          role: 'super_admin',
          isActive: true,
        }
      )
      return;
    }
    console.log('Skipping admin user seeding as SEEDER_TYPE is not set to "old"')
  }
}
