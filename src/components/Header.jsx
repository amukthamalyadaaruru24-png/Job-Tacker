import Icon from './Icon'

function Header({ user, searchTerm, onSearchChange, onMenuClick, showSearch }) {
  const nameParts = user.name.trim().split(/\s+/).filter(Boolean)
  const firstName = nameParts[0] || 'there'
  const initials =
    nameParts
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'

  return (
    <header className="topbar">
      <button
        type="button"
        className="menu-btn"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Icon name="menu" size={22} />
      </button>

      <div className="topbar__welcome">
        <h1>Welcome back, {firstName}</h1>
        <p>Here's an overview of your job search.</p>
      </div>

      {showSearch && (
        <label className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Search company, role or location"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search applications"
          />
        </label>
      )}

      <div className="profile">
        <span className="profile__avatar">{initials}</span>
        <div className="profile__info">
          <strong>{user.name}</strong>
          <span>{user.role}</span>
        </div>
      </div>
    </header>
  )
}

export default Header
