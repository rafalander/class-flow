import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import * as authApi from './api'
import type { LoginPayload, RegisterPayload, User } from './types'

type AuthContextValue = {
  user: User | null
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    authApi
      .fetchCurrentUser()
      .then(setUser)
      .finally(() => setIsLoading(false))
  }, [])

  async function login(payload: LoginPayload) {
    const loggedInUser = await authApi.login(payload)
    setUser(loggedInUser)
  }

  async function register(payload: RegisterPayload) {
    const registeredUser = await authApi.register(payload)
    setUser(registeredUser)
  }

  async function logout() {
    await authApi.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }

  return context
}
