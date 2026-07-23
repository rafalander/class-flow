import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/design-system/Button'
import { Badge } from '@/design-system/Badge'
import { listStudents, deleteStudent } from './api'
import { StudentFormModal } from './StudentFormModal'
import type { Student } from './types'

export function StudentsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['students', { search, page }],
    queryFn: () => listStudents({ search: search || undefined, page }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  })

  function openCreateForm() {
    setEditingStudent(null)
    setFormOpen(true)
  }

  function openEditForm(student: Student) {
    setEditingStudent(student)
    setFormOpen(true)
  }

  function handleDelete(student: Student) {
    if (confirm(`Remover ${student.name}? Essa ação não pode ser desfeita.`)) {
      deleteMutation.mutate(student.id)
    }
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-4xl flex-col gap-6 px-6 py-10">
      <header className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-paper-50 font-semibold">
            CF
          </div>
          <span className="text-lg font-semibold text-ink-950">Class Flow</span>
        </Link>
      </header>

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-950">Alunos</h1>
          <p className="text-sm text-ink-700">Cadastre e gerencie os alunos do seu tenant.</p>
        </div>
        <Button onClick={openCreateForm}>Novo aluno</Button>
      </div>

      <input
        type="search"
        placeholder="Buscar por nome…"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value)
          setPage(1)
        }}
        className="rounded-lg border border-ink-900/15 px-3 py-2.5 text-sm text-ink-950 outline-none focus:ring-2 focus:ring-amber-500"
      />

      <div className="overflow-hidden rounded-2xl border border-ink-900/10 bg-paper-100">
        {isLoading && <p className="p-6 text-sm text-ink-700">Carregando…</p>}
        {isError && <p className="p-6 text-sm text-danger-500">Não foi possível carregar os alunos.</p>}

        {data && data.data.length === 0 && (
          <p className="p-6 text-sm text-ink-700">Nenhum aluno cadastrado ainda.</p>
        )}

        {data && data.data.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-900/10 text-xs uppercase tracking-wide text-ink-600">
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Contato</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((student) => (
                <tr key={student.id} className="border-b border-ink-900/5 last:border-0">
                  <td className="px-4 py-3 font-medium text-ink-950">{student.name}</td>
                  <td className="px-4 py-3 text-ink-700">{student.email || student.phone || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={student.status === 'active' ? 'success' : 'neutral'}>
                      {student.status === 'active' ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <button
                        onClick={() => openEditForm(student)}
                        className="text-sm font-medium text-ink-800 underline underline-offset-2 hover:text-ink-950"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(student)}
                        className="text-sm font-medium text-danger-500 underline underline-offset-2 hover:opacity-80"
                      >
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.meta.last_page > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm text-ink-700">
          <button
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="disabled:opacity-40"
          >
            Anterior
          </button>
          <span>
            Página {data.meta.current_page} de {data.meta.last_page}
          </span>
          <button
            disabled={page >= data.meta.last_page}
            onClick={() => setPage((current) => current + 1)}
            className="disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      )}

      <StudentFormModal open={formOpen} onClose={() => setFormOpen(false)} student={editingStudent} />
    </main>
  )
}
