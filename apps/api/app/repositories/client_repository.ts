import Client from '#models/client'

export default class ClientRepository {
  async findActiveByApiKey(apiKey: string) {
    return Client.query().where('api_key', apiKey).where('is_active', true).first()
  }
}
