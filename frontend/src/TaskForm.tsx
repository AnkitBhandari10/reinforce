import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createTask, ValidationError, type FieldErrors, type Task } from './api'

const EMPTY_FORM = { title: '', minutes: '', importance: '3', due_date: '' }

type FieldName = keyof typeof EMPTY_FORM

// In the order they appear, so focus goes to the first field with an error.
const FIELD_NAMES: FieldName[] = ['title', 'minutes', 'importance', 'due_date']

type TaskFormProps = {
  onSubmit: () => void
  onCreated: (task: Task) => Promise<void>
}

export function TaskForm({ onSubmit, onCreated }: TaskFormProps) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  // An effect runs after the error text is on the page, so a screen reader
  // reads the error along with the field.
  useEffect(() => {
    const firstInvalid = FIELD_NAMES.find((name) => fieldErrors[name])
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
        ?.focus()
    }
  }, [fieldErrors])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
    setSaving(true)
    setFieldErrors({})
    setFormError(null)
    try {
      const task = await createTask({
        title: values.title.trim(),
        // Sent as typed, so Rails can reject something like "abc".
        minutes: values.minutes.trim() || null,
        importance: Number(values.importance),
        due_date: values.due_date,
      })
      setValues(EMPTY_FORM)
      await onCreated(task)
    } catch (error) {
      const errors = error instanceof ValidationError ? error.errors : {}
      setFieldErrors(errors)

      // Not a validation error, or one about something this form has no field for.
      if (!FIELD_NAMES.some((name) => errors[name])) {
        setFormError('Could not save the task. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  // The props every field shares, including the link to its error message.
  function fieldProps(name: FieldName) {
    return {
      id: `task-${name}`,
      name,
      value: values[name],
      'aria-invalid': Boolean(fieldErrors[name]),
      'aria-describedby': fieldErrors[name] ? `task-${name}-error` : undefined,
      onChange: (event: { target: { value: string } }) => {
        const { value } = event.target
        setValues((current) => ({ ...current, [name]: value }))
      },
    }
  }

  function fieldError(name: FieldName) {
    const messages = fieldErrors[name]
    if (!messages) return null

    return (
      <p className="field-error" id={`task-${name}-error`}>
        {messages.join(', ')}
      </p>
    )
  }

  return (
    // noValidate turns off the browser's own checks, so the rules live only in Rails.
    <form
      ref={formRef}
      className="task-form"
      aria-labelledby="task-form-heading"
      noValidate
      onSubmit={handleSubmit}
    >
      <h2 id="task-form-heading">Add a task</h2>

      {formError && (
        <p className="field-error" role="alert">
          {formError}
        </p>
      )}

      <div className="field">
        <label htmlFor="task-title">Title</label>
        <input type="text" autoComplete="off" {...fieldProps('title')} />
        {fieldError('title')}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="task-minutes">Minutes (optional)</label>
          {/* Not type="number": some browsers report "abc" as blank there,
              which would save the task without minutes and without a warning. */}
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            {...fieldProps('minutes')}
          />
          {fieldError('minutes')}
        </div>

        <div className="field">
          <label htmlFor="task-importance">Importance</label>
          <select {...fieldProps('importance')}>
            <option value="1">1 (lowest)</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5 (highest)</option>
          </select>
          {fieldError('importance')}
        </div>

        <div className="field">
          <label htmlFor="task-due_date">Due date</label>
          <input type="date" {...fieldProps('due_date')} />
          {fieldError('due_date')}
        </div>
      </div>

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Add task'}
      </button>
    </form>
  )
}
