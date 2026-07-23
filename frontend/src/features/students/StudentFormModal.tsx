import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/design-system/Modal'
import { Field } from '@/design-system/Field'
import { Button } from '@/design-system/Button'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'
import { createStudent, updateStudent } from './api'
import type { Student, StudentPayload } from './types'

const emptyForm: StudentPayload = {
  name: '',
  email: '',
  phone: '',
  guardian_name: '',
  guardian_phone: '',
  birth_date: '',
  notes: '',
}

export function StudentFormModal({
  open,
  onClose,
  student,
}: {
  open: boolean
  onClose: () => void
  student: Student | null
}) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<StudentPayload>(emptyForm)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setErrors({})
    setFormError(null)
    setForm(
      student
        ? {
            name: student.name,
            email: student.email ?? '',
            phone: student.phone ?? '',
            guardian_name: student.guardian_name ?? '',
            guardian_phone: student.guardian_phone ?? '',
            birth_date: student.birth_date ?? '',
            notes: student.notes ?? '',
          }
        : emptyForm,
    )
  }, [open, student])

  const mutation = useMutation({
    mutationFn: (payload: StudentPayload) =>
      student ? updateStudent(student.id, payload) : createStudent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] })
      onClose()
    },
    onError: (error) => {
      const validationErrors = getValidationErrors(error)
      if (validationErrors) {
        setErrors(validationErrors)
      } else {
        setFormError(getErrorMessage(error, 'Não foi possível salvar o aluno.'))
      }
    },
  })

  function updateField(field: keyof StudentPayload) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrors({})
    setFormError(null)
    mutation.mutate(form)
  }

  return (
    <Modal open={open} onClose={onClose} title={student ? 'Editar aluno' : 'Novo aluno'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nome" name="name" value={form.name} onChange={updateField('name')} error={errors.name?.[0]} required />
        <Field label="E-mail" type="email" name="email" value={form.email} onChange={updateField('email')} error={errors.email?.[0]} />
        <Field label="Telefone" name="phone" value={form.phone} onChange={updateField('phone')} error={errors.phone?.[0]} />
        <Field
          label="Responsável (se menor de idade)"
          name="guardian_name"
          value={form.guardian_name}
          onChange={updateField('guardian_name')}
          error={errors.guardian_name?.[0]}
        />
        <Field
          label="Telefone do responsável"
          name="guardian_phone"
          value={form.guardian_phone}
          onChange={updateField('guardian_phone')}
          error={errors.guardian_phone?.[0]}
        />
        <Field
          label="Data de nascimento"
          type="date"
          name="birth_date"
          value={form.birth_date}
          onChange={updateField('birth_date')}
          error={errors.birth_date?.[0]}
        />
        {formError && <p className="text-sm text-danger-500">{formError}</p>}
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
