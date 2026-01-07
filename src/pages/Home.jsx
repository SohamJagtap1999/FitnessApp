import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Home.css'

function Home({ workouts, completedWorkouts, userProfile, onUpdateProfile }) {
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState(userProfile)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const handleProfileSubmit = (e) => {
    e.preventDefault()
    onUpdateProfile(profileForm)
    setIsEditingProfile(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/exercises?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const totalWorkouts = workouts.length
  const completedCount = completedWorkouts.length
  const totalExercises = workouts.reduce((sum, workout) => sum + (workout.exercises?.length || 0), 0)
  const totalDuration = completedWorkouts.reduce((sum, workout) => sum + workout.duration, 0)

  const recentWorkouts = completedWorkouts.slice(-5).reverse()

  // Mock featured exercises - in a real app, this would come from an API
  const featuredExercises = [
    { id: 1, name: 'Push-ups', target: 'chest', gifUrl: 'https://placehold.co/300x200?text=Push-ups' },
    { id: 2, name: 'Squats', target: 'legs', gifUrl: 'https://placehold.co/300x200?text=Squats' },
    { id: 3, name: 'Pull-ups', target: 'back', gifUrl: 'https://placehold.co/300x200?text=Pull-ups' },
    { id: 4, name: 'Plank', target: 'abs', gifUrl: 'https://placehold.co/300x200?text=Plank' },
  ]

  const muscleGroups = [
    { name: 'chest', label: 'Chest', image: 'https://media.istockphoto.com/id/924491214/photo/muscular-man-working-out-in-gym-strong-male-torso-abs.jpg?s=612x612&w=0&k=20&c=LhJqc4tDLeUu6vNSGKuXoZTJFV9fTwCbytqvI7y1hxk=' },
    { name: 'back', label: 'Back', image: 'https://media.istockphoto.com/id/610576810/photo/athlete-muscular-fitness-male-model-pulling-up-on-horizontal-bar.jpg?s=612x612&w=0&k=20&c=k01ldxDTJQK88DwlBpp4T8tEB0XSBHdhcervDUvJvjU=' },
    { name: 'legs', label: 'Legs', image: 'https://i.pinimg.com/736x/70/f8/57/70f857a2d30ff3f3722cd2b457ca313a.jpg' },
    { name: 'shoulders', label: 'Shoulders', image: 'https://t4.ftcdn.net/jpg/01/42/13/53/360_F_142135317_jGSJW9FTsulJRUzQRtMtMdEJcXJWuMIT.jpg' },
    { name: 'arms', label: 'Arms', image: 'https://hips.hearstapps.com/hmg-prod/images/gym-workout-weight-training-bodybuilding-muscular-royalty-free-image-1703160802.jpg' },
    { name: 'abs', label: 'Abs', image: 'https://t3.ftcdn.net/jpg/03/02/43/78/360_F_302437819_ZpMeXI41zyvhdwL2RYFxbzr7Dy6TikL8.jpg' },
  ]

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome back, {userProfile.name}!</h1>
          <p>Ready to crush your fitness goals today? Let's get started!</p>
          <div className="hero-actions">
            {/* <Link to="/workouts" className="cta-btn primary">
              Start Workout
            </Link> */}
            <Link to="/exercises" className="cta-btn secondary">
              Browse Exercises
            </Link>
          </div>
        </div>
        {/* <div className="hero-stats">
          <div className="hero-stat">
            <span className="stat-number">{totalWorkouts}</span>
            <span className="stat-label">Workouts</span>
          </div>
          <div className="hero-stat">
            <span className="stat-number">{completedCount}</span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="hero-stat">
            <span className="stat-number">{totalDuration}m</span>
            <span className="stat-label">Time</span>
          </div>
        </div> */}
      </section>

      {/* Search Bar */}
      <section className="search-section ">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search for exercises..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input h-10"
          />
          <button type="submit" className="search-btn ml-5 rounded-lg h-10">Explore</button>
        </form>
      </section>

      {/* Muscle Groups */}
      <section className="muscle-groups-section">
        <h2>Popular Muscle Groups</h2>
        <div className="muscle-groups-grid">
          {muscleGroups.map(group => (
            <Link
              key={group.name}
              to={`/exercises?muscle=${group.name}`}
              className="muscle-group-card"
              style={{ position: 'relative', display: 'block', overflow: 'hidden' }}
            >
              <img
                src={group.image}
                alt={group.label}
                className="muscle-image"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />
              <span
                className="muscle-label"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: 'white',
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.7)',
                  textAlign: 'center'
                }}
              >
                {group.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Exercises Carousel */}
      <section className="featured-exercises-section ">
        <h2>Featured Exercises</h2>
        <div className="exercises-carousel flex justify-center">
          {featuredExercises.map(exercise => (
            <Link
              key={exercise.id}
              to={`/exercise/${exercise.id}`}
              className="exercise-card"
            >
              <img src={exercise.gifUrl} alt={exercise.name} className="exercise-image" />
              <div className="exercise-info">
                <h3>{exercise.name}</h3>
                <span className="exercise-target">{exercise.target}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Profile Section */}
      {/* <div className="profile-section">
        <div className="profile-card">
          <h2>Your Profile</h2>
          {isEditingProfile ? (
            <form onSubmit={handleProfileSubmit} className="profile-form">
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Fitness Goal:</label>
                <select
                  value={profileForm.goal}
                  onChange={(e) => setProfileForm({...profileForm, goal: e.target.value})}
                >
                  <option value="Build Strength">Build Strength</option>
                  <option value="Lose Weight">Lose Weight</option>
                  <option value="Gain Muscle">Gain Muscle</option>
                  <option value="Improve Endurance">Improve Endurance</option>
                  <option value="General Fitness">General Fitness</option>
                </select>
              </div>
              <div className="form-group">
                <label>Experience Level:</label>
                <select
                  value={profileForm.experience}
                  onChange={(e) => setProfileForm({...profileForm, experience: e.target.value})}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Save</button>
                <button type="button" onClick={() => setIsEditingProfile(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          ) : (
            <div className="profile-info">
              <p><strong>Goal:</strong> {userProfile.goal}</p>
              <p><strong>Experience:</strong> {userProfile.experience}</p>
              <button onClick={() => setIsEditingProfile(true)} className="btn btn-secondary">Edit Profile</button>
            </div>
          )}
        </div>
      </div> */}

      {/* Quick Actions */}
      {/* <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/exercises" className="action-btn">
            <span className="action-icon">🔍</span>
            <span>Browse Exercises</span>
          </Link>
          <Link to="/workouts" className="action-btn">
            <span className="action-icon">➕</span>
            <span>Create Workout</span>
          </Link>
        </div>
      </div> */}

      {recentWorkouts.length > 0 && (
        <div className="recent-activity">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {recentWorkouts.map(workout => (
              <div key={workout.id} className="activity-item">
                <div className="activity-icon">💪</div>
                <div className="activity-content">
                  <p>Completed a workout session</p>
                  <small>{new Date(workout.completedAt).toLocaleDateString()} • {workout.duration} minutes</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Home