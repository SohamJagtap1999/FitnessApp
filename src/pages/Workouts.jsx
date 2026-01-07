import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Workouts.css'

function Workouts({ workouts, onAddWorkout, onUpdateWorkout, onDeleteWorkout, onCompleteWorkout }) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingWorkout, setEditingWorkout] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    exercises: []
  })
  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    sets: 3,
    reps: 10,
    weight: '',
    restTime: 60,
    notes: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingWorkout) {
      onUpdateWorkout(editingWorkout.id, formData)
      setEditingWorkout(null)
    } else {
      onAddWorkout(formData)
    }
    setFormData({ name: '', description: '', exercises: [] })
    setShowCreateForm(false)
  }

  const addExercise = () => {
    if (exerciseForm.name.trim()) {
      setFormData({
        ...formData,
        exercises: [...formData.exercises, { ...exerciseForm, id: Date.now() }]
      })
      setExerciseForm({ name: '', sets: 3, reps: 10, weight: '', restTime: 60, notes: '' })
    }
  }

  const removeExercise = (exerciseId) => {
    setFormData({
      ...formData,
      exercises: formData.exercises.filter(ex => ex.id !== exerciseId)
    })
  }

  const startEdit = (workout) => {
    setEditingWorkout(workout)
    setFormData({
      name: workout.name,
      description: workout.description || '',
      exercises: workout.exercises || []
    })
    setShowCreateForm(true)
  }

  const [draggedIndex, setDraggedIndex] = useState(null)

  const handleDragStart = (e, index) => {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, dropIndex) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === dropIndex) return

    const newExercises = [...formData.exercises]
    const draggedExercise = newExercises[draggedIndex]
    newExercises.splice(draggedIndex, 1)
    newExercises.splice(dropIndex, 0, draggedExercise)

    setFormData({
      ...formData,
      exercises: newExercises
    })
    setDraggedIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const duplicateWorkout = (workout) => {
    const duplicatedWorkout = {
      ...workout,
      name: `${workout.name} (Copy)`,
      id: Date.now(),
      createdAt: new Date().toISOString()
    }
    onAddWorkout(duplicatedWorkout)
  }

  return (
    <div className="workouts">
      <div className="workouts-header">
        <h1>My Workouts</h1>
        <p>Create and manage your personalized workout routines</p>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn btn-primary create-btn"
        >
          + Create New Workout
        </button>
      </div>

      {showCreateForm && (
        <div className="workout-form-overlay">
          <div className="workout-form">
            <div className="form-header">
              <h2>{editingWorkout ? 'Edit Workout' : 'Create New Workout'}</h2>
              <button onClick={cancelEdit} className="close-btn">×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Workout Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  placeholder="e.g., Upper Body Strength"
                />
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe your workout goals..."
                  rows="3"
                />
              </div>

              <div className="exercises-section">
                <h3>Exercises</h3>

                <div className="add-exercise">
                  <input
                    type="text"
                    placeholder="Exercise name"
                    value={exerciseForm.name}
                    onChange={(e) => setExerciseForm({...exerciseForm, name: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Sets"
                    value={exerciseForm.sets}
                    onChange={(e) => setExerciseForm({...exerciseForm, sets: parseInt(e.target.value) || 3})}
                    min="1"
                  />
                  <input
                    type="number"
                    placeholder="Reps"
                    value={exerciseForm.reps}
                    onChange={(e) => setExerciseForm({...exerciseForm, reps: parseInt(e.target.value) || 10})}
                    min="1"
                  />
                  <input
                    type="number"
                    placeholder="Weight (lbs)"
                    value={exerciseForm.weight}
                    onChange={(e) => setExerciseForm({...exerciseForm, weight: e.target.value})}
                    min="0"
                    step="0.5"
                  />
                  <input
                    type="number"
                    placeholder="Rest (sec)"
                    value={exerciseForm.restTime}
                    onChange={(e) => setExerciseForm({...exerciseForm, restTime: parseInt(e.target.value) || 60})}
                    min="0"
                  />
                  <button type="button" onClick={addExercise} className="btn btn-secondary">
                    Add
                  </button>
                </div>

                <div className="exercise-notes">
                  <textarea
                    placeholder="Exercise notes (optional)"
                    value={exerciseForm.notes}
                    onChange={(e) => setExerciseForm({...exerciseForm, notes: e.target.value})}
                    rows="2"
                  />
                </div>

                <div className="exercise-list">
                  {formData.exercises.map((exercise, index) => (
                    <div
                      key={exercise.id}
                      className={`exercise-item ${draggedIndex === index ? 'dragging' : ''}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}
                    >
                      <div className="drag-handle">⋮⋮</div>
                      <div className="exercise-info">
                        <span className="exercise-name">{exercise.name}</span>
                        <span className="exercise-details">
                          {exercise.sets} sets × {exercise.reps} reps
                          {exercise.weight && ` • ${exercise.weight} lbs`}
                          {exercise.restTime > 0 && ` • ${exercise.restTime}s rest`}
                        </span>
                        {exercise.notes && (
                          <span className="exercise-notes-display">{exercise.notes}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExercise(exercise.id)}
                        className="remove-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingWorkout ? 'Update Workout' : 'Create Workout'}
                </button>
                <button type="button" onClick={cancelEdit} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="workouts-grid">
        {workouts.length === 0 ? (
          <div className="empty-state">
            <h3>No workouts yet</h3>
            <p>Create your first workout to get started!</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn btn-primary"
            >
              Create Your First Workout
            </button>
          </div>
        ) : (
          workouts.map(workout => (
            <div key={workout.id} className="workout-card">
              <div className="workout-header">
                <h3>{workout.name}</h3>
                <div className="workout-actions">
                  <button onClick={() => duplicateWorkout(workout)} className="btn-icon duplicate" title="Duplicate Workout">
                    📋
                  </button>
                  <button onClick={() => startEdit(workout)} className="btn-icon edit" title="Edit Workout">
                    ✏️
                  </button>
                  <button onClick={() => onDeleteWorkout(workout.id)} className="btn-icon delete" title="Delete Workout">
                    🗑️
                  </button>
                </div>
              </div>

              {workout.description && (
                <p className="workout-description">{workout.description}</p>
              )}

              <div className="workout-stats">
                <span>{workout.exercises?.length || 0} exercises</span>
                <span>{new Date(workout.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="workout-exercises">
                {workout.exercises?.slice(0, 3).map((exercise, index) => (
                  <div key={exercise.id || index} className="exercise-preview">
                    <span className="exercise-name">{exercise.name}</span>
                    <span className="exercise-meta">
                      {exercise.sets}×{exercise.reps}
                    </span>
                  </div>
                ))}
                {workout.exercises?.length > 3 && (
                  <div className="more-exercises">
                    +{workout.exercises.length - 3} more exercises
                  </div>
                )}
              </div>

              <div className="workout-actions">
                <Link to={`/workout/${workout.id}`} className="btn btn-primary">
                  Start Workout
                </Link>
                <button
                  onClick={() => handleCompleteWorkout(workout.id)}
                  className="btn btn-success"
                >
                  Quick Complete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Workouts