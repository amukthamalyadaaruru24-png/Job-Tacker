
import { useCallback, useEffect, useMemo, useState } from 'react'

import './styles/layout.css'
import './styles/components.css'
import './styles/forms.css'
import './styles/responsive.css'

import ApplicationForm, { createEmptyApplication } from './components/ApplicationForm'
import ApplicationsTable from './components/ApplicationsTable'
import ConfirmDialog from './components/ConfirmDialog'
import Header from './components/Header'
import LoggedOutScreen from './components/LoggedOutScreen'
import SettingsPage from './components/SettingsPage'
import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import StatusFilter from './components/StatusFilter'
import Toast from './components/Toast'

import { STATUSES, USER_STORAGE_KEY } from './constants'
import { defaultUser } from './data/sampleApplications'
import { useApplications } from './hooks/useApplications'
import { useLocalStorage } from './hooks/useLocalStorage'

const RECENT_LIMIT = 5

const API_URL = 'http://127.0.0.1:5000/api/jobs'
const APPLICATIONS_API = 'http://127.0.0.1:5000/api/applications'

const STUDENT_ID = 1

function App() {
  const {
    applications: localApplications,
    addApplication,
    updateApplication,
    deleteApplication,
    restoreSamples,
    clearApplications,
  } = useApplications()

  const [storedUser, setUser] = useLocalStorage(
    USER_STORAGE_KEY,
    defaultUser
  )

  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [editingId, setEditingId] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')
  const [loggedOut, setLoggedOut] = useState(false)

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [dbApplications, setDbApplications] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(false)
  const [applyingJobId, setApplyingJobId] = useState(null)

  const user =
    storedUser &&
    typeof storedUser.name === 'string' &&
    typeof storedUser.role === 'string'
      ? storedUser
      : defaultUser

  // FETCH JOBS
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Unable to fetch jobs from server.')
        }

        const data = await response.json()

        if (!Array.isArray(data)) {
          throw new Error('Invalid jobs response.')
        }

        setJobs(data)

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])

  // FETCH APPLICATIONS FROM MYSQL
  const fetchApplications = useCallback(async () => {
    try {
      setApplicationsLoading(true)

      const response = await fetch(
        `${APPLICATIONS_API}?student_id=${STUDENT_ID}`
      )

      if (!response.ok) {
        throw new Error('Unable to fetch applications.')
      }

      const data = await response.json()

      const formattedApplications = data.map((app) => ({
        id: `db-${app.application_id}`,
        applicationId: app.application_id,
        jobId: Number(app.job_id),
        studentId: Number(app.student_id),
        company: app.company_name || 'Unknown Company',
        role: app.job_title || '',
        location: app.location || '',
        type: app.job_type || '',
        salary: app.salary || '',
        status: app.status || 'Applied',
        appliedDate: String(app.application_date).slice(0, 10),
      }))

      setDbApplications(formattedApplications)

    } catch (err) {
      console.error(err)
      setToast(err.message)
    } finally {
      setApplicationsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  // COMBINE APPLICATIONS
  const applications = useMemo(
    () => [...dbApplications, ...localApplications],
    [dbApplications, localApplications]
  )

  // TOAST TIMER
  useEffect(() => {
    if (!toast) return undefined

    const timer = setTimeout(() => setToast(''), 3000)

    return () => clearTimeout(timer)
  }, [toast])

  // DASHBOARD STATISTICS
  const stats = useMemo(() => {
    const countByStatus = (status) =>
      applications.filter((app) => app.status === status).length

    return {
      total: applications.length,
      applied: countByStatus('Applied'),
      interviews: countByStatus('Interview'),
      offers: countByStatus('Offer'),
    }
  }, [applications])

  // SEARCH APPLICATIONS
  const searchMatches = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    const sorted = [...applications].sort((a, b) =>
      String(b.appliedDate).localeCompare(String(a.appliedDate))
    )

    if (!query) return sorted

    return sorted.filter((app) =>
      [app.company, app.role, app.location].some((field) =>
        String(field || '').toLowerCase().includes(query)
      )
    )
  }, [applications, searchTerm])

  // STATUS COUNTS
  const statusCounts = useMemo(() => {
    const counts = { All: searchMatches.length }

    STATUSES.forEach((status) => {
      counts[status] = searchMatches.filter(
        (app) => app.status === status
      ).length
    })

    return counts
  }, [searchMatches])

  // FILTER APPLICATIONS
  const filteredApplications = useMemo(
    () =>
      statusFilter === 'All'
        ? searchMatches
        : searchMatches.filter((app) => app.status === statusFilter),
    [searchMatches, statusFilter]
  )

  // FIND EDITING APPLICATION
  const editingApplication = editingId
    ? localApplications.find((app) => app.id === editingId) ?? null
    : null

  const editingDatabaseApplication = editingId
    ? dbApplications.find((app) => app.id === editingId) ?? null
    : null

  const closeDialog = useCallback(() => setDialog(null), [])

  // NAVIGATION
  const handleNavigate = (page) => {
    setEditingId(null)
    setActivePage(page)
    setSidebarOpen(false)
  }

  // EDIT APPLICATION
  const handleEdit = (id) => {
    setEditingId(id)
    setActivePage('add')
  }

  // SUBMIT APPLICATION
  const handleSubmitApplication = async (values) => {

    // UPDATE MYSQL APPLICATION
    if (editingDatabaseApplication) {
      try {
        const response = await fetch(
          `${APPLICATIONS_API}/${editingDatabaseApplication.applicationId}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              status: values.status,
            }),
          }
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.message || result.error || 'Unable to update application.'
          )
        }

        await fetchApplications()

        setToast('Application status updated successfully.')

        setEditingId(null)
        setActivePage('applications')

      } catch (err) {
        setToast(err.message)
      }

      return
    }

    // UPDATE MANUAL APPLICATION
    if (editingApplication) {
      updateApplication(editingApplication.id, values)
      setToast('Application updated.')
    } else {
      addApplication(values)
      setToast('Application added.')
    }

    setEditingId(null)
    setSearchTerm('')
    setStatusFilter('All')
    setActivePage('applications')
  }

  // APPLY FOR JOB
  const handleApplyJob = async (job) => {
    const alreadyApplied = dbApplications.some(
      (app) => Number(app.jobId) === Number(job.job_id)
    )

    if (alreadyApplied) {
      setToast('You have already applied for this job.')
      return
    }

    try {
      setApplyingJobId(job.job_id)

      const response = await fetch(APPLICATIONS_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          student_id: STUDENT_ID,
          job_id: Number(job.job_id),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || result.error || 'Application failed.'
        )
      }

      setToast('Application submitted successfully!')

      await fetchApplications()

    } catch (err) {
      setToast(err.message)
    } finally {
      setApplyingJobId(null)
    }
  }

  // SAVE PROFILE
  const handleSaveProfile = (values) => {
    setUser(values)
    setToast('Profile updated.')
  }

  // DELETE APPLICATION
  const requestDelete = (application) => {
    setDialog({
      title: 'Delete application?',
      message: `This will permanently remove your ${application.company} application for ${application.role}.`,
      confirmLabel: 'Delete',

      onConfirm: async () => {

        // DELETE MYSQL APPLICATION
        if (String(application.id).startsWith('db-')) {
          try {
            const response = await fetch(
              `${APPLICATIONS_API}/${application.applicationId}`,
              {
                method: 'DELETE',
              }
            )

            const result = await response.json()

            if (!response.ok) {
              throw new Error(
                result.message || result.error || 'Unable to delete application.'
              )
            }

            await fetchApplications()

            setToast('Application deleted successfully.')

          } catch (err) {
            setToast(err.message)
          }

          return
        }

        // DELETE MANUAL APPLICATION
        deleteApplication(application.id)
        setToast('Application deleted.')
      },
    })
  }

  // RESTORE SAMPLE DATA
  const requestRestoreSamples = () => {
    setDialog({
      title: 'Restore sample data?',
      message: 'This replaces your manual applications with sample applications.',
      confirmLabel: 'Restore',

      onConfirm: () => {
        restoreSamples()
        setToast('Sample data restored.')
      },
    })
  }

  // CLEAR MANUAL APPLICATIONS
  const requestClearApplications = () => {
    setDialog({
      title: 'Delete all applications?',
      message: 'This permanently removes every manual application stored in this browser.',
      confirmLabel: 'Delete all',

      onConfirm: () => {
        clearApplications()
        setToast('Manual applications deleted.')
      },
    })
  }

  // LOGOUT
  const requestLogout = () => {
    setSidebarOpen(false)

    setDialog({
      title: 'Log out?',
      message: 'Your applications stay saved.',
      confirmLabel: 'Log out',

      onConfirm: () => {
        setLoggedOut(true)
        setEditingId(null)
        setActivePage('dashboard')
      },
    })
  }

  // CONFIRM DIALOG
  const handleConfirmDialog = () => {
    dialog.onConfirm()
    setDialog(null)
  }

  if (loggedOut) {
    return <LoggedOutScreen onSignIn={() => setLoggedOut(false)} />
  }

  const showSearch =
    activePage === 'dashboard' || activePage === 'applications'

  const noApplicationsYet = applications.length === 0

  const emptyContent = noApplicationsYet ? (
    <>
      No applications yet.{' '}
      <button
        type="button"
        className="link-btn"
        onClick={() => handleNavigate('add')}
      >
        Add your first application
      </button>
    </>
  ) : (
    'No applications match your search or filter.'
  )

  return (
    <div className="app">

      <Sidebar
        activePage={activePage}
        isOpen={sidebarOpen}
        onNavigate={handleNavigate}
        onClose={() => setSidebarOpen(false)}
        onLogout={requestLogout}
      />

      <main className="main">

        <Header
          user={user}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onMenuClick={() => setSidebarOpen(true)}
          showSearch={showSearch}
        />

        {/* DASHBOARD */}
        {activePage === 'dashboard' && (
          <>

            <section className="stats-grid" aria-label="Application statistics">

              <StatCard
                title="Total Applications"
                value={stats.total}
                icon="briefcase"
                tone="indigo"
              />

              <StatCard
                title="Applied"
                value={stats.applied}
                icon="send"
                tone="blue"
              />

              <StatCard
                title="Interviews"
                value={stats.interviews}
                icon="calendar"
                tone="amber"
              />

              <StatCard
                title="Offers"
                value={stats.offers}
                icon="award"
                tone="green"
              />

            </section>

            {/* AVAILABLE JOBS */}
            <section className="jobs-section">

              <h2>Available Jobs</h2>

              {loading && <p>Loading jobs...</p>}

              {error && <p>{error}</p>}

              {!loading && !error && jobs.length === 0 && (
                <p>No jobs available currently.</p>
              )}

              {!loading && !error && jobs.length > 0 && (

                <div className="jobs-grid">

                  {jobs.map((job) => {

                    const alreadyApplied = dbApplications.some(
                      (app) => Number(app.jobId) === Number(job.job_id)
                    )

                    return (

                      <article className="job-card" key={job.job_id}>

                        <h3>{job.job_title}</h3>

                        <p>
                          <strong>Company:</strong>{' '}
                          {job.company_name || 'Unknown Company'}
                        </p>

                        <p>{job.job_description}</p>

                        <p>
                          <strong>Location:</strong> {job.location}
                        </p>

                        <p>
                          <strong>Salary:</strong>{' '}
                          {job.salary || 'Not specified'}
                        </p>

                        <p>
                          <strong>Job Type:</strong> {job.job_type}
                        </p>

                        <button
                          type="button"
                          className="btn btn--primary"
                          disabled={
                            alreadyApplied ||
                            applyingJobId === job.job_id
                          }
                          onClick={() => handleApplyJob(job)}
                        >
                          {applyingJobId === job.job_id
                            ? 'Applying...'
                            : alreadyApplied
                              ? 'Already Applied'
                              : 'Apply Now'}
                        </button>

                      </article>

                    )
                  })}

                </div>
              )}

            </section>

            <ApplicationsTable
              title="Recent Applications"
              rows={searchMatches.slice(0, RECENT_LIMIT)}
              emptyContent={emptyContent}
              onEdit={handleEdit}
              onDelete={requestDelete}
              action={
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => handleNavigate('applications')}
                >
                  View all
                </button>
              }
            />

          </>
        )}

        {/* MY APPLICATIONS */}
        {activePage === 'applications' && (
          <>

            <div className="toolbar">

              <StatusFilter
                value={statusFilter}
                counts={statusCounts}
                onChange={setStatusFilter}
              />

              <button
                type="button"
                className="btn btn--primary"
                onClick={() => handleNavigate('add')}
              >
                Add Application
              </button>

            </div>

            {applicationsLoading && (
              <p>Loading applications from MySQL...</p>
            )}

            <ApplicationsTable
              title="My Applications"
              rows={filteredApplications}
              emptyContent={emptyContent}
              onEdit={handleEdit}
              onDelete={requestDelete}
            />

          </>
        )}

        {/* ADD / EDIT APPLICATION */}
        {activePage === 'add' && (

          <ApplicationForm
            key={editingId || 'new'}

            initialValues={
              editingDatabaseApplication ||
              editingApplication ||
              createEmptyApplication()
            }

            isEditing={Boolean(editingId)}

            isDatabaseEditing={Boolean(editingDatabaseApplication)}

            onSubmit={handleSubmitApplication}

            onCancel={() => handleNavigate('applications')}
          />

        )}

        {/* SETTINGS */}
        {activePage === 'settings' && (

          <SettingsPage
            user={user}
            onSaveProfile={handleSaveProfile}
            onRestoreSamples={requestRestoreSamples}
            onClearApplications={requestClearApplications}
          />

        )}

      </main>

      {/* CONFIRM DIALOG */}
      {dialog && (

        <ConfirmDialog
          title={dialog.title}
          message={dialog.message}
          confirmLabel={dialog.confirmLabel}
          onConfirm={handleConfirmDialog}
          onCancel={closeDialog}
        />

      )}

      <Toast message={toast} />

    </div>
  )
}

export default App