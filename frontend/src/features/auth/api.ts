import { api } from '@/lib/api'
import type { LoginPayload, RegisterPayload, User } from './types'

async function ensureCsrfCookie(): Promise<void> {
  await api.get('/sanctum/csrf-cookie')
}

export async function register(payload: RegisterPayload): Promise<User> {
  await ensureCsrfCookie()
  const { data } = await api.post<{ user: User }>('/api/auth/register', payload)
  return data.user
}

export async function login(payload: LoginPayload): Promise<User> {
  await ensureCsrfCookie()
  const { data } = await api.post<{ user: User }>('/api/auth/login', payload)
  return data.user
}

export async function logout(): Promise<void> {
  await api.post('/api/auth/logout')
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { data } = await api.get<{ user: User }>('/api/auth/me')
    return data.user
  } catch {
    return null
  }
}
