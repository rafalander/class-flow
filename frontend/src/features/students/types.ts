export type StudentStatus = 'active' | 'inactive'

export type Student = {
  id: number
  name: string
  email: string | null
  phone: string | null
  guardian_name: string | null
  guardian_phone: string | null
  birth_date: string | null
  status: StudentStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export type StudentPayload = {
  name: string
  email?: string
  phone?: string
  guardian_name?: string
  guardian_phone?: string
  birth_date?: string
  status?: StudentStatus
  notes?: string
}

export type PaginatedResponse<T> = {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    total: number
  }
}
