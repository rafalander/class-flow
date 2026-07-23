import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { Button } from '@/design-system/Button'

export function DashboardPage() {
  const { user, logout } = useAuth()

  if (!user) return null

  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col gap-6 px-6 py-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-paper-50 font-semibold">
            CF
          </div>
          <span className="text-lg font-semibold text-ink-950">Class Flow</span>
        </div>
        <Button variant="secondary" onClick={() => logout()}>
          Sair
        </Button>
      </header>

      <div className="rounded-2xl border border-ink-900/10 bg-paper-100 p-6">
        <h1 className="mb-1 text-xl font-semibold text-ink-950">Olá, {user.name.split(' ')[0]}</h1>
        <p className="text-sm text-ink-700">
          Você está logado em <strong>{user.tenant.name}</strong>.
        </p>
      </div>

      <Link
        to="/alunos"
        className="rounded-2xl border border-ink-900/10 bg-paper-100 p-6 transition-colors hover:border-ink-900/25"
      >
        <h2 className="mb-1 text-base font-semibold text-ink-950">Alunos</h2>
        <p className="text-sm text-ink-700">Cadastre e gerencie os alunos do seu tenant.</p>
      </Link>

      <div className="rounded-2xl border border-dashed border-ink-900/20 p-6 text-sm text-ink-600">
        Agenda, presença, cobranças e as demais funcionalidades chegam nos próximos sprints.
      </div>
    </main>
  )
}
