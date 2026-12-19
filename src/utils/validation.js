import { JOB_TYPES, STATUSES } from '../constants'
import { todayISO } from './dates'

function checkText(value, label, { min = 2, max = 60 } = {}) {
  if (!value) return `${label} is required.`
  if (value.length < min) return `${label} must be at least ${min} characters.`
  if (value.length > max) return `${label} must be ${max} characters or fewer.`
  return ''
}

export function validateApplication(values) {
  const errors = {}

  const textChecks = {
    company: checkText(values.company.trim(), 'Company name'),
    role: checkText(values.role.trim(), 'Job role'),
    location: checkText(values.location.trim(), 'Location'),
  }
  Object.entries(textChecks).forEach(([field, message]) => {
    if (message) errors[field] = message
  })

  if (!JOB_TYPES.includes(values.type)) {
    errors.type = 'Select a valid job type.'
  }

  if (values.salary.trim().length > 40) {
    errors.salary = 'Salary must be 40 characters or fewer.'
  }

  if (!STATUSES.includes(values.status)) {
    errors.status = 'Select a valid status.'
  }

  if (!values.appliedDate) {
    errors.appliedDate = 'Applied date is required.'
  } else if (Number.isNaN(new Date(values.appliedDate).getTime())) {
    errors.appliedDate = 'Enter a valid date.'
  } else if (values.appliedDate > todayISO()) {
    errors.appliedDate = 'Applied date cannot be in the future.'
  }

  return errors
}

export function validateProfile(values) {
  const errors = {}

  const nameError = checkText(values.name.trim(), 'Name', { max: 40 })
  if (nameError) errors.name = nameError

  if (values.role.trim().length > 60) {
    errors.role = 'Role must be 60 characters or fewer.'
  }

  return errors
}
