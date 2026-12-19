import { STATUSES } from '../constants'

const options = ['All', ...STATUSES]

function StatusFilter({ value, counts, onChange }) {
  return (
    <div className="chips" role="group" aria-label="Filter by status">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={`chip ${value === option ? 'chip--active' : ''}`}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option}
          <span className="chip__count">{counts[option] ?? 0}</span>
        </button>
      ))}
    </div>
  )
}

export default StatusFilter
