import { useCallback } from 'react'
import { APPLICATIONS_STORAGE_KEY } from '../constants'
import { sampleApplications } from '../data/sampleApplications'
import { useLocalStorage } from './useLocalStorage'

const asList = (value) => (Array.isArray(value) ? value : [])

function createId() {
  return `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function useApplications() {
  const [stored, setStored] = useLocalStorage(
    APPLICATIONS_STORAGE_KEY,
    sampleApplications,
  )
  const applications = asList(stored)

  const addApplication = useCallback(
    (values) => {
      setStored((previous) => [{ ...values, id: createId() }, ...asList(previous)])
    },
    [setStored],
  )

  const updateApplication = useCallback(
    (id, values) => {
      setStored((previous) =>
        asList(previous).map((app) => (app.id === id ? { ...app, ...values } : app)),
      )
    },
    [setStored],
  )

  const deleteApplication = useCallback(
    (id) => {
      setStored((previous) => asList(previous).filter((app) => app.id !== id))
    },
    [setStored],
  )

  const restoreSamples = useCallback(() => setStored(sampleApplications), [setStored])
  const clearApplications = useCallback(() => setStored([]), [setStored])

  return {
    applications,
    addApplication,
    updateApplication,
    deleteApplication,
    restoreSamples,
    clearApplications,
  }
}
