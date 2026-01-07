import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import './WorkoutDetail.css'

function WorkoutDetail({ workouts, onCompleteWorkout }) {
  const { id } = useParams()
  const [workout, setWorkout] = useState(null)
  const [currentExercise, setCurrentExercise] = useState(0)
  const [loggedSets, setLoggedSets] = useState({})
  const [workoutNotes, setWorkoutNotes] = useState('')

  useEffect(() => {
    const foundWorkout = workouts.find(w => w.id === parseInt(id))
    if (foundWorkout) {
      setWorkout(foundWorkout)
      setStartTime(new Date())
    }
  }, [id, workouts])

  useEffect(() => {
    let interval
    if (isResting && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft(time => {
          if (time <= 1) {
            setIsResting(false)
            return 0
          }
          return time - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isResting, restTimeLeft])

  const completeSet = (exerciseId, setNumber, actualReps, actualWeight, notes) => {
    const key = `${exerciseId}-${setNumber}`
    const logData = {
      completed: true,
      actualReps: actualReps || currentEx.reps,
      actualWeight: actualWeight || currentEx.weight || '',
      notes: notes || '',
      completedAt: new Date().toISOString()
    }

    setLoggedSets(prev => ({
      ...prev,
      [key]: logData
    }))

    // Start rest timer
    const exercise = workout.exercises.find(ex => ex.id === exerciseId)
    if (exercise && exercise.restTime) {
      setIsResting(true)
      setRestTimeLeft(exercise.restTime)
    }
  }

  const nextExercise = () => {
    if (currentExercise < workout.exercises.length - 1) {
      setCurrentExercise(currentExercise + 1)
      setIsResting(false)
      setRestTimeLeft(0)
    } else {
      // Workout completed
      finishWorkout()
    }
  }

  const previousExercise = () => {
    if (currentExercise > 0) {
      setCurrentExercise(currentExercise - 1)
      setIsResting(false)
      setRestTimeLeft(0)
    }
  }

  const finishWorkout = () => {
    const endTime = new Date()
    const duration = Math.round((endTime - startTime) / 1000 / 60) // minutes

    // Mark all remaining sets as completed for logging
    const completedExercises = workout.exercises.map(exercise => ({
      ...exercise,
      loggedSets: Array.from({ length: exercise.sets }, (_, i) => {
        const key = `${exercise.id}-${i + 1}`
        return loggedSets[key] || {
          completed: false,
          actualReps: exercise.reps,
          actualWeight: exercise.weight || '',
          notes: '',
          completedAt: null
        }
      })
    }))

    const workoutLog = {
      id: Date.now(),
      workoutId: workout.id,
      workoutName: workout.name,
      exercises: completedExercises,
      duration,
      notes: workoutNotes,
      completedAt: endTime.toISOString()
    }

    // Save to localStorage
    const existingLogs = JSON.parse(localStorage.getItem('workoutLogs') || '[]')
    localStorage.setItem('workoutLogs', JSON.stringify([...existingLogs, workoutLog]))

    onCompleteWorkout(workout.id, completedExercises)
    setWorkoutCompleted(true)
  }

  const getProgress = () => {
    if (!workout) return 0
    const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets, 0)
    const completedCount = Object.keys(loggedSets).length
    return Math.round((completedCount / totalSets) * 100)
  }

  if (!workout) {
    return (
      <div className="workout-detail">
        <div className="loading">Loading workout...</div>
      </div>
    )
  }

  if (workoutCompleted) {
    return (
      <div className="workout-detail">
        <div className="completion-screen">
          <div className="completion-icon">🎉</div>
          <h1>Workout Completed!</h1>
          <p>You finished "{workout.name}"</p>
          <div className="completion-stats">
            <div className="stat">
              <span className="stat-value">{workout.exercises.length}</span>
              <span className="stat-label">Exercises</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {workout.exercises.reduce((sum, ex) => sum + ex.sets, 0)}
              </span>
              <span className="stat-label">Total Sets</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {Math.round((new Date() - startTime) / 1000 / 60)}m
              </span>
              <span className="stat-label">Duration</span>
            </div>
          </div>
          <div className="completion-actions">
            <Link to="/workouts" className="btn btn-primary">Back to Workouts</Link>
            <Link to="/progress" className="btn btn-secondary">View Progress</Link>
          </div>
        </div>
      </div>
    )
  }

  const currentEx = workout.exercises[currentExercise]
  const progress = getProgress()

  return (
    <div className="workout-detail">
      <div className="workout-header">
        <Link to="/workouts" className="back-btn">← Back to Workouts</Link>
        <h1>{workout.name}</h1>
        <div className="workout-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="progress-text">{progress}% Complete</span>
        </div>
      </div>

      <div className="workout-content">
        <div className="exercise-display">
          <div className="exercise-header">
            <h2>{currentEx.name}</h2>
            <div className="exercise-meta">
              Exercise {currentExercise + 1} of {workout.exercises.length}
            </div>
          </div>

          <div className="exercise-target">
            <div className="sets-reps">
              <span className="sets">{currentEx.sets} sets</span>
              <span className="reps">{currentEx.reps} reps</span>
            </div>
          </div>

          <div className="sets-tracker">
            {Array.from({ length: currentEx.sets }, (_, i) => {
              const setKey = `${currentEx.id}-${i + 1}`
              const loggedSet = loggedSets[setKey]
              const isCompleted = !!loggedSet

              return (
                <div key={i} className={`set-log ${isCompleted ? 'completed' : ''}`}>
                  <div className="set-header">
                    <span className="set-label">Set {i + 1}</span>
                    {isCompleted && <span className="completed-check">✓</span>}
                  </div>

                  {!isCompleted ? (
                    <div className="set-inputs">
                      <input
                        type="number"
                        placeholder="Reps"
                        defaultValue={currentEx.reps}
                        className="set-input reps-input"
                        id={`reps-${setKey}`}
                      />
                      {currentEx.weight && (
                        <input
                          type="number"
                          placeholder="Weight"
                          defaultValue={currentEx.weight}
                          step="0.5"
                          className="set-input weight-input"
                          id={`weight-${setKey}`}
                        />
                      )}
                      <input
                        type="text"
                        placeholder="Notes"
                        className="set-input notes-input"
                        id={`notes-${setKey}`}
                      />
                      <button
                        onClick={() => {
                          const repsInput = document.getElementById(`reps-${setKey}`)
                          const weightInput = document.getElementById(`weight-${setKey}`)
                          const notesInput = document.getElementById(`notes-${setKey}`)

                          completeSet(
                            currentEx.id,
                            i + 1,
                            repsInput?.value,
                            weightInput?.value,
                            notesInput?.value
                          )
                        }}
                        className="complete-set-btn"
                      >
                        Complete
                      </button>
                    </div>
                  ) : (
                    <div className="set-logged-data">
                      <span>{loggedSet.actualReps} reps</span>
                      {loggedSet.actualWeight && <span> • {loggedSet.actualWeight} lbs</span>}
                      {loggedSet.notes && <span> • {loggedSet.notes}</span>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {isResting && (
            <div className="rest-timer">
              <div className="rest-icon">⏱️</div>
              <div className="rest-text">
                Rest for {Math.ceil(restTimeLeft)} seconds
              </div>
              <div className="rest-progress">
                <div
                  className="rest-fill"
                  style={{
                    width: `${(restTimeLeft / (currentEx.restTime || 60)) * 100}%`
                  }}
                ></div>
              </div>
            </div>
          )}
        </div>

        <div className="workout-navigation">
          <button
            onClick={previousExercise}
            disabled={currentExercise === 0}
            className="nav-btn prev"
          >
            ← Previous
          </button>

          <div className="exercise-thumbnails">
            {workout.exercises.map((ex, index) => (
              <button
                key={ex.id || index}
                onClick={() => setCurrentExercise(index)}
                className={`thumbnail ${index === currentExercise ? 'active' : ''}`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <button
            onClick={nextExercise}
            className="nav-btn next"
          >
            {currentExercise === workout.exercises.length - 1 ? 'Finish Workout' : 'Next →'}
          </button>
        </div>

        <div className="upcoming-exercises">
          <h3>Upcoming Exercises</h3>
          <div className="upcoming-list">
            {workout.exercises.slice(currentExercise + 1, currentExercise + 4).map((ex, index) => (
              <div key={ex.id || index} className="upcoming-item">
                <span className="exercise-number">{currentExercise + index + 2}</span>
                <span className="exercise-name">{ex.name}</span>
                <span className="exercise-sets">{ex.sets}×{ex.reps}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="workout-notes">
          <h3>Workout Notes</h3>
          <textarea
            value={workoutNotes}
            onChange={(e) => setWorkoutNotes(e.target.value)}
            placeholder="Add any notes about your workout..."
            rows="3"
            className="notes-textarea"
          />
        </div>
      </div>
    </div>
  )
}

export default WorkoutDetail