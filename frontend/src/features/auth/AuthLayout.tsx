import type { ReactNode } from 'react'

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <main className="flex min-h-svh items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-paper-50 font-semibold">
            CF
          </div>
          <span className="text-lg font-semibold text-ink-950">Class Flow</span>
        </div>

        <div className="rounded-2xl border border-ink-900/10 bg-paper-100 p-6">
          <h1 className="mb-1 text-xl font-semibold text-ink-950">{title}</h1>
          <p className="mb-6 text-sm text-ink-700">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  )
}
