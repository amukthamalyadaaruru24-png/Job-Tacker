import { useState } from 'react'
import { validateProfile } from '../utils/validation'
import FormField from './FormField'

function SettingsPage({ user, onSaveProfile, onRestoreSamples, onClearApplications }) {
  const [values, setValues] = useState({ name: user.name, role: user.role })
  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateProfile(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onSaveProfile({ name: values.name.trim(), role: values.role.trim() })
  }

  return (
    <>
      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Profile</h2>
            <p className="panel__subtitle">Shown in the dashboard header.</p>
          </div>
        </div>

        <form className="panel__body" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <FormField id="profile-name" label="Name" error={errors.name}>
              <input
                id="profile-name"
                name="name"
                type="text"
                value={values.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'profile-name-error' : undefined}
              />
            </FormField>

            <FormField id="profile-role" label="Role / Title" error={errors.role}>
              <input
                id="profile-role"
                name="role"
                type="text"
                value={values.role}
                onChange={handleChange}
                aria-invalid={Boolean(errors.role)}
                aria-describedby={errors.role ? 'profile-role-error' : undefined}
              />
            </FormField>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn--primary">
              Save Profile
            </button>
          </div>
        </form>
      </section>

      <section className="panel panel--spaced">
        <div className="panel__header">
          <div>
            <h2>Data</h2>
            <p className="panel__subtitle">
              Your applications are stored in this browser only.
            </p>
          </div>
        </div>

        <div className="panel__body data-actions">
          <button type="button" className="btn btn--ghost" onClick={onRestoreSamples}>
            Restore sample data
          </button>
          <button type="button" className="btn btn--danger" onClick={onClearApplications}>
            Delete all applications
          </button>
        </div>
      </section>
    </>
  )
}

export default SettingsPage
