export type Tenant = {
  id: number
  name: string
  slug: string
  status: string
}

export type User = {
  id: number
  tenant_id: number
  name: string
  email: string
  role: string
  tenant: Tenant
}

export type RegisterPayload = {
  tenant_name: string
  name: string
  email: string
  password: string
  password_confirmation: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type ValidationErrors = Record<string, string[]>
