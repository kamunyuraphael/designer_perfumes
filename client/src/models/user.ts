import { api } from '../services/api'

export type UserRole = 'owner' | 'admin' | 'customer'

export interface User {
  _id: string
  name: string
  email: string
  phone?: string
  role: UserRole
  createdAt?: string
}

interface Session {
  token: string
  user: User
}

export const authApi = {
  async login(email: string, password: string): Promise<Session> {
    const { data } = await api.post<Session>('/auth/login', { email, password })
    return data
  },
  async register(input: { name: string; email: string; password: string; phone?: string }): Promise<Session> {
    const { data } = await api.post<Session>('/auth/register', input)
    return data
  },
  async setupStatus(): Promise<{ needsSetup: boolean; requiresSetupKey: boolean }> {
    const { data } = await api.get<{ needsSetup: boolean; requiresSetupKey: boolean }>('/auth/setup-status')
    return data
  },
  async setup(input: { name: string; email: string; password: string; setupKey?: string }): Promise<Session> {
    const { data } = await api.post<Session>('/auth/setup', input)
    return data
  },
  async me(): Promise<User> {
    const { data } = await api.get<{ user: User }>('/auth/me')
    return data.user
  },
  async updateMe(input: { name?: string; email?: string; phone?: string }): Promise<User> {
    const { data } = await api.put<{ user: User }>('/auth/me', input)
    return data.user
  },
  // Every older token is revoked on a password change, so the server returns a fresh one
  async changePassword(currentPassword: string, newPassword: string): Promise<Session> {
    const { data } = await api.put<Session>('/auth/password', { currentPassword, newPassword })
    return data
  },
  async deleteMe(password: string): Promise<void> {
    await api.delete('/auth/me', { data: { password } })
  },
}
