import Icon from './Icon'

function LoggedOutScreen({ onSignIn }) {
  return (
    <div className="auth-screen">
      <div className="auth-card">
        <span className="sidebar__logo">
          <Icon name="briefcase" size={22} />
        </span>
        <h1>You've been logged out</h1>
        <p>Your applications are still saved in this browser.</p>
        <button type="button" className="btn btn--primary" onClick={onSignIn}>
          Sign back in
        </button>
      </div>
    </div>
  )
}

export default LoggedOutScreen
