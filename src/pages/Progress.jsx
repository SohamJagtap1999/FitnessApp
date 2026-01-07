import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Progress.css'

function Progress() {
  const [workoutLogs, setWorkoutLogs] = useState([])
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalDuration: 0,
    totalExercises: 0,
    workoutsThisWeek: 0,
    workoutsThisMonth: 0,
    averageDuration: 0,
    mostTrainedMuscles: []
  })

  useEffect(() => {
    loadWorkoutLogs()
  }, [])

  const loadWorkoutLogs = () => {
    const logs = JSON.parse(localStorage.getItem('workoutLogs') || '[]')
    setWorkoutLogs(logs)
    calculateStats(logs)
  }

  const calculateStats = (logs) => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const workoutsThisWeek = logs.filter(log => new Date(log.completedAt) >= weekAgo).length
    const workoutsThisMonth = logs.filter(log => new Date(log.completedAt) >= monthAgo).length

    const totalDuration = logs.reduce((sum, log) => sum + log.duration, 0)
    const totalExercises = logs.reduce((sum, log) => sum + log.exercises.length, 0)

    // Calculate most trained muscles
    const muscleCount = {}
    logs.forEach(log => {
      log.exercises.forEach(exercise => {
        if (exercise.bodyPart) {
          muscleCount[exercise.bodyPart] = (muscleCount[exercise.bodyPart] || 0) + 1
        }
      })
    })

    const mostTrainedMuscles = Object.entries(muscleCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([muscle, count]) => ({ muscle, count }))

    setStats({
      totalWorkouts: logs.length,
      totalDuration,
      totalExercises,
      workoutsThisWeek,
      workoutsThisMonth,
      averageDuration: logs.length > 0 ? Math.round(totalDuration / logs.length) : 0,
      mostTrainedMuscles
    })
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  return (
    <div className="progress">
      <div className="progress-header">
        <h1>Workout Progress</h1>
        <p>Track your fitness journey and achievements</p>
      </div>

      {/* Stats Overview */}
      {/* take all stats to center */}
      <div className="flex justify-center"> 

      <div className="  stats-overview centered ">
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{stats.totalWorkouts}</h3>
            <p>Total Workouts</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{formatDuration(stats.totalDuration)}</h3>
            <p>Total Time</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{stats.totalExercises}</h3>
            <p>Total Exercises</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{stats.workoutsThisWeek}</h3>
            <p>This Week</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{formatDuration(stats.averageDuration)}</h3>
            <p>Avg Duration</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{stats.workoutsThisMonth}</h3>
            <p>This Month</p>
          </div>
        </div>
      </div>
      </div>

      {/* Most Trained Muscles */}
      {stats.mostTrainedMuscles.length > 0 && (
        <div className="muscle-stats">
          <h2>Most Trained Muscles</h2>
          <div className="muscle-bars">
            {stats.mostTrainedMuscles.map(({ muscle, count }) => (
              <div key={muscle} className="muscle-bar">
                <div className="muscle-label">
                  <span className="muscle-name">{muscle}</span>
                  <span className="muscle-count">{count}</span>
                </div>
                <div className="bar-container">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(count / stats.mostTrainedMuscles[0].count) * 100}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Workout History
      <div className="workout-history">
        <h2>Recent Workouts</h2>
        {workoutLogs.length === 0 ? (
          <div className="empty-history">
            <div className="empty-icon">📝</div>
            <h3>No workout history yet</h3>
            <p>Complete your first workout to start tracking your progress!</p>
            <Link to="/workouts" className="btn btn-primary">
              Start a Workout
            </Link>
          </div>
        ) : (
          <div className="history-list">
            {workoutLogs.slice().reverse().map(log => (
              <div key={log.id} className="history-item">
                <div className="history-header">
                  <h3>{log.workoutName}</h3>
                  <div className="history-meta">
                    <span className="date">{formatDate(log.completedAt)}</span>
                    <span className="duration">{formatDuration(log.duration)}</span>
                  </div>
                </div>

                <div className="history-stats">
                  <span>{log.exercises.length} exercises</span>
                  <span>{log.exercises.reduce((sum, ex) => sum + ex.sets, 0)} sets</span>
                </div>

                {log.notes && (
                  <div className="history-notes">
                    <p>{log.notes}</p>
                  </div>
                )}

                <div className="history-exercises">
                  {log.exercises.slice(0, 3).map((exercise, index) => (
                    <div key={exercise.id || index} className="history-exercise">
                      <span className="exercise-name">{exercise.name}</span>
                      <span className="exercise-details">
                        {exercise.loggedSets?.filter(set => set.completed).length || 0}/{exercise.sets} sets
                      </span>
                    </div>
                  ))}
                  {log.exercises.length > 3 && (
                    <div className="more-exercises">
                      +{log.exercises.length - 3} more exercises
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div> */}
    </div>
  )
}

export default Progress