import Icon from './Icon'

function StatCard({ title, value, icon, tone }) {
  return (
    <div className="stat-card">
      <span className={`stat-card__icon stat-card__icon--${tone}`}>
        <Icon name={icon} size={22} />
      </span>
      <div className="stat-card__body">
        <span className="stat-card__title">{title}</span>
        <strong className="stat-card__value">{value}</strong>
      </div>
    </div>
  )
}

export default StatCard
