import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Badge } from '@/design-system/Badge'

type HealthResponse = {
  name: string
  status: string
}

export function StatusPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get<HealthResponse>('/api/health')).data,
    retry: 1,
  })

  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col items-start justify-center gap-6 px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-paper-50 font-semibold">
          CF
        </div>
        <span className="text-lg font-semibold text-ink-950">Class Flow</span>
      </div>

      <div className="w-full rounded-2xl border border-ink-900/10 bg-paper-100 p-6">
        <h1 className="mb-1 text-xl font-semibold text-ink-950">Ambiente de desenvolvimento</h1>
        <p className="mb-4 text-sm text-ink-700">
          Esta página confirma que o frontend está se comunicando com a API Laravel.
        </p>

        {isLoading && <Badge tone="neutral">Verificando conexão com a API…</Badge>}
        {isError && <Badge tone="danger">Não foi possível conectar à API</Badge>}
        {data && (
          <div className="flex items-center gap-2">
            <Badge tone="success">API online</Badge>
            <span className="text-sm text-ink-700">{data.name}</span>
          </div>
        )}
      </div>
    </main>
  )
}
