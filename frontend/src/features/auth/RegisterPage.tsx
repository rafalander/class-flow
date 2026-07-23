import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { AuthLayout } from './AuthLayout'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'
import { Field } from '@/design-system/Field'
import { Button } from '@/design-system/Button'
import type { RegisterPayload } from './types'

const initialForm: RegisterPayload = {
  tenant_name: '',
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<RegisterPayload>(initialForm)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof RegisterPayload) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrors({})
    setFormError(null)
    setIsSubmitting(true)

    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (error) {
      const validationErrors = getValidationErrors(error)
      if (validationErrors) {
        setErrors(validationErrors)
      } else {
        setFormError(getErrorMessage(error, 'Não foi possível criar a conta.'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Comece a organizar suas aulas em poucos minutos.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label="Nome da escola ou seu nome profissional"
          name="tenant_name"
          value={form.tenant_name}
          onChange={updateField('tenant_name')}
          error={errors.tenant_name?.[0]}
          required
        />
        <Field
          label="Seu nome"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={updateField('name')}
          error={errors.name?.[0]}
          required
        />
        <Field
          label="E-mail"
          type="email"
          name="email"
          autoComplete="email"
          value={form.email}
          onChange={updateField('email')}
          error={errors.email?.[0]}
          required
        />
        <Field
          label="Senha"
          type="password"
          name="password"
          autoComplete="new-password"
          value={form.password}
          onChange={updateField('password')}
          error={errors.password?.[0]}
          required
        />
        <Field
          label="Confirmar senha"
          type="password"
          name="password_confirmation"
          autoComplete="new-password"
          value={form.password_confirmation}
          onChange={updateField('password_confirmation')}
          required
        />
        {formError && <p className="text-sm text-danger-500">{formError}</p>}
        <Button type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Criando conta…' : 'Criar conta'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-700">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-ink-950 underline underline-offset-2">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  )
}
