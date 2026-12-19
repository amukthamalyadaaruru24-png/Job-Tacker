import { useState } from 'react'
import { JOB_TYPES, STATUSES } from '../constants'
import { todayISO } from '../utils/dates'
import { validateApplication } from '../utils/validation'
import FormField from './FormField'

export function createEmptyApplication() {
  return {
    company: '',
    role: '',
    location: '',
    type: JOB_TYPES[0],
    salary: '',
    status: STATUSES[0],
    appliedDate: todayISO(),
  }
}

function ApplicationForm({
  initialValues,
  isEditing,
  isDatabaseEditing = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }))

    setErrors((previous) =>
      previous[name]
        ? { ...previous, [name]: undefined }
        : previous
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!isDatabaseEditing) {
      const validationErrors = validateApplication(values)
      setErrors(validationErrors)

      if (Object.keys(validationErrors).length > 0) return
    }

    onSubmit({
      ...values,
      company: values.company.trim(),
      role: values.role.trim(),
      location: values.location.trim(),
      salary: values.salary.trim(),
    })
  }

  const fieldProps = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    disabled: isDatabaseEditing && name !== 'status',
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name]
      ? `field-${name}-error`
      : undefined,
  })

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <h2>{isEditing ? 'Edit Application' : 'Add Application'}</h2>

          <p className="panel__subtitle">
            {isDatabaseEditing
              ? 'Update your application status.'
              : isEditing
                ? 'Update the details of this application.'
                : 'Track a new job or internship application.'}
          </p>
        </div>
      </div>

      <form className="panel__body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">

          <FormField id="field-company" label="Company Name" error={errors.company}>
            <input
              type="text"
              placeholder="e.g. Google"
              {...fieldProps('company')}
            />
          </FormField>

          <FormField id="field-role" label="Job Role" error={errors.role}>
            <input
              type="text"
              placeholder="e.g. Frontend Developer"
              {...fieldProps('role')}
            />
          </FormField>

          <FormField id="field-location" label="Location" error={errors.location}>
            <input
              type="text"
              placeholder="e.g. Bengaluru, India"
              {...fieldProps('location')}
            />
          </FormField>

          <FormField id="field-type" label="Job Type" error={errors.type}>
            <select {...fieldProps('type')}>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="field-salary" label="Salary (optional)" error={errors.salary}>
            <input
              type="text"
              placeholder="e.g. ₹8 LPA"
              {...fieldProps('salary')}
            />
          </FormField>

          <FormField id="field-status" label="Application Status" error={errors.status}>
            <select {...fieldProps('status')}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="field-appliedDate" label="Applied Date" error={errors.appliedDate}>
            <input
              type="date"
              max={todayISO()}
              {...fieldProps('appliedDate')}
            />
          </FormField>

        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button type="submit" className="btn btn--primary">
            {isEditing ? 'Save Changes' : 'Add Application'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default ApplicationForm