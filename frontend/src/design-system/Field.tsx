import type { InputHTMLAttributes } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function Field({ label, error, id, className = '', ...props }: FieldProps) {
  const fieldId = id ?? props.name

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-ink-800">
        {label}
      </label>
      <input
        id={fieldId}
        className={`rounded-lg border px-3 py-2.5 text-sm text-ink-950 outline-none transition-colors placeholder:text-ink-600/50 focus:ring-2 focus:ring-amber-500 ${
          error ? 'border-danger-500' : 'border-ink-900/15'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-danger-500">{error}</span>}
    </div>
  )
}
