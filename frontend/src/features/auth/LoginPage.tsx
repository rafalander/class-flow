import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { AuthLayout } from './AuthLayout'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'
import { Field } from '@/design-system/Field'
import { Button } from '@/design-system/Button'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrors({})
    setFormError(null)
    setIsSubmitting(true)

    try {
      await login({ email, password })
      navigate('/', { replace: true })
    } catch (error) {
      const validationErrors = getValidationErrors(error)
      if (validationErrors) {
        setErrors(validationErrors)
      } else {
        setFormError(getErrorMessage(error, 'Não foi possível entrar. Verifique suas credenciais.'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Entrar" subtitle="Acesse sua conta para gerenciar suas aulas.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label="E-mail"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email?.[0]}
          required
        />
        <Field
          label="Senha"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password?.[0]}
          required
        />
        {formError && <p className="text-sm text-danger-500">{formError}</p>}
        <Button type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-700">
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className="font-medium text-ink-950 underline underline-offset-2">
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  )
}
