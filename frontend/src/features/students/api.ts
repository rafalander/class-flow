import { api } from '@/lib/api'
import type { PaginatedResponse, Student, StudentPayload } from './types'

export async function listStudents(
  params: { search?: string; status?: string; page?: number } = {},
): Promise<PaginatedResponse<Student>> {
  const { data } = await api.get<PaginatedResponse<Student>>('/api/students', { params })
  return data
}

export async function createStudent(payload: StudentPayload): Promise<Student> {
  const { data } = await api.post<{ data: Student }>('/api/students', payload)
  return data.data
}

export async function updateStudent(id: number, payload: StudentPayload): Promise<Student> {
  const { data } = await api.put<{ data: Student }>(`/api/students/${id}`, payload)
  return data.data
}

export async function deleteStudent(id: number): Promise<void> {
  await api.delete(`/api/students/${id}`)
}
