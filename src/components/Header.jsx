import { Link, useLocation } from 'react-router-dom'
import './Header.css'

function Header() {
  const location = useLocation()

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">
          <h1>Fitness Workout Planner</h1>
        </Link>
        <nav className="nav">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            to="/exercises"
            className={`nav-link ${location.pathname === '/exercises' ? 'active' : ''}`}
          >
            Exercises
          </Link>
          {/* <Link
            to="/workouts"
            className={`nav-link ${location.pathname === '/workouts' ? 'active' : ''}`}
          >
            Workouts
          </Link> */}
          <Link
            to="/favorites"
            className={`nav-link ${location.pathname === '/favorites' ? 'active' : ''}`}
          >
            Favorites
          </Link>
          <Link
            to="/progress"
            className={`nav-link ${location.pathname === '/progress' ? 'active' : ''}`}
          >
            Progress
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default Header