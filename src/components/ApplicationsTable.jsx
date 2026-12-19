import { formatDate } from '../utils/dates'
import Icon from './Icon'
import StatusBadge from './StatusBadge'

function ApplicationsTable({ title, rows, emptyContent, action, onEdit, onDelete }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <h2>{title}</h2>
        <div className="panel__header-meta">
          <span className="panel__count">
            {rows.length} {rows.length === 1 ? 'application' : 'applications'}
          </span>
          {action}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Job Role</th>
              <th>Location</th>
              <th>Job Type</th>
              <th>Salary</th>
              <th>Status</th>
              <th>Applied Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr className="table__empty-row">
                <td colSpan={8}>{emptyContent}</td>
              </tr>
            ) : (
              rows.map((app) => (
                <tr key={app.id}>
                  <td data-label="Company">
                    <div className="company">
                      <span className="company__avatar">{app.company.charAt(0)}</span>
                      <span className="company__name">{app.company}</span>
                    </div>
                  </td>
                  <td data-label="Role">{app.role}</td>
                  <td data-label="Location">{app.location}</td>
                  <td data-label="Job Type">{app.type}</td>
                  <td data-label="Salary">{app.salary || '—'}</td>
                  <td data-label="Status">
                    <StatusBadge status={app.status} />
                  </td>
                  <td data-label="Applied">{formatDate(app.appliedDate)}</td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit"
                        aria-label={`Edit ${app.company} application`}
                        onClick={() => onEdit(app.id)}
                      >
                        <Icon name="edit" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        title="Delete"
                        aria-label={`Delete ${app.company} application`}
                        onClick={() => onDelete(app)}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ApplicationsTable
