import type { ReactNode } from 'react'

type Tone = 'success' | 'danger' | 'neutral'

const tones: Record<Tone, string> = {
  success: 'bg-success-500/10 text-success-500',
  danger: 'bg-danger-500/10 text-danger-500',
  neutral: 'bg-ink-900/5 text-ink-700',
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}
