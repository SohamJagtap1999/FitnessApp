import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import './ExerciseDetail.css'

const EXERCISE_API_BASE_URL = 'https://api.api-ninjas.com/v1/exercises?muscle=biceps'
const API_HEADERS = {
  'X-Api-Key': 'VbNbj8GwG87sUztPKiv4yQ==wJsYHvKIiXQwUhgz'
}

function ExerciseDetail({ onAddToFavorites, onRemoveFromFavorites, isFavorite, onAddToCurrentWorkout }) {
  const { id } = useParams()
  const [exercise, setExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [similarExercises, setSimilarExercises] = useState([])

  useEffect(() => {
    fetchExerciseDetail()
  }, [id])

  const fetchExerciseDetail = async () => {
    try {
      setLoading(true)
      const response = await axios.get(EXERCISE_API_BASE_URL, {
        headers: API_HEADERS
      })
      const data = response.data[parseInt(id)]
      if (!data) throw new Error('Exercise not found')
      setExercise({
        id: parseInt(id),
        name: data.name,
        bodyPart: data.muscle,
        equipment: data.equipments.join(', '),
        gifUrl: `https://placehold.co/400x300?text=${encodeURIComponent(data.name)}`,
        target: data.muscle,
        secondaryMuscles: [],
        instructions: data.instructions.split('.').map(step => step.trim()).filter(step => step).map(step => step + '.')
      })

      // Fetch similar exercises by target muscle
      if (data.muscle) {
        fetchSimilarExercises(data.muscle, parseInt(id))
      }
    } catch (err) {
      setError('Failed to fetch exercise details.')
      console.error('Error fetching exercise:', err)
      // Fallback to mock data
      setExercise(getMockExercise(id))
    } finally {
      setLoading(false)
    }
  }

  const fetchSimilarExercises = async (target, currentIndex) => {
    try {
      const response = await axios.get(EXERCISE_API_BASE_URL, {
        headers: API_HEADERS
      })
      setSimilarExercises(
        response.data
          .map((data, index) => ({
            id: index,
            name: data.name,
            equipment: data.equipments.join(', '),
            gifUrl: `https://placehold.co/200x150?text=${encodeURIComponent(data.name)}`
          }))
          .filter((_, index) => index !== currentIndex)
          .slice(0, 4)
      )
    } catch (err) {
      console.error('Error fetching similar exercises:', err)
    }
  }

  const getMockExercise = (exerciseId) => {
    const mockExercises = {
      '0001': {
        id: '0001',
        name: 'Push-ups',
        bodyPart: 'chest',
        equipment: 'body weight',
        gifUrl: 'https://example.com/pushup.gif',
        target: 'pectorals',
        secondaryMuscles: ['triceps', 'shoulders', 'core'],
        instructions: [
          'Start in a plank position with your hands slightly wider than shoulder-width apart.',
          'Lower your body until your chest nearly touches the floor.',
          'Pause, then push yourself back up to the starting position.',
          'Repeat for the desired number of repetitions.'
        ]
      },
      '0002': {
        id: '0002',
        name: 'Pull-ups',
        bodyPart: 'back',
        equipment: 'body weight',
        gifUrl: 'https://example.com/pullup.gif',
        target: 'lats',
        secondaryMuscles: ['biceps', 'rhomboids', 'core'],
        instructions: [
          'Hang from a pull-up bar with your palms facing away from you.',
          'Pull your body up until your chin is over the bar.',
          'Lower yourself back down with control.',
          'Repeat for the desired number of repetitions.'
        ]
      },
      '0003': {
        id: '0003',
        name: 'Squats',
        bodyPart: 'upper legs',
        equipment: 'body weight',
        gifUrl: 'https://example.com/squat.gif',
        target: 'quadriceps',
        secondaryMuscles: ['glutes', 'hamstrings', 'calves'],
        instructions: [
          'Stand with your feet shoulder-width apart.',
          'Lower your hips back and down as if sitting into a chair.',
          'Keep your chest up and knees tracking over your toes.',
          'Push through your heels to return to standing position.'
        ]
      }
    }
    return mockExercises[exerciseId] || mockExercises['0001']
  }

  if (loading) {
    return (
      <div className="exercise-detail">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading exercise details...</p>
        </div>
      </div>
    )
  }

  if (error || !exercise) {
    return (
      <div className="exercise-detail">
        <div className="error">
          <h2>Exercise not found</h2>
          <p>{error}</p>
          <Link to="/exercises" className="btn btn-primary">Back to Exercises</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="exercise-detail">
      <div className="exercise-header">
        <Link to="/exercises" className="back-btn">
          ← Back to Exercises
        </Link>
        <h1>{exercise.name}</h1>
        <div className="exercise-meta">
          <span className="meta-item">
            <strong>Body Part:</strong> {exercise.bodyPart}
          </span>
          <span className="meta-item">
            <strong>Target:</strong> {exercise.target}
          </span>
          {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
            <span className="meta-item">
              <strong>Secondary:</strong> {exercise.secondaryMuscles.join(', ')}
            </span>
          )}
          <span className="meta-item">
            <strong>Equipment:</strong> {exercise.equipment}
          </span>
        </div>
      </div>

      <div className="exercise-content">
        <div className="exercise-media">
          <div className="exercise-gif">
            <img
              src={exercise.gifUrl}
              alt={exercise.name}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x300?text=Exercise+Animation'
              }}
            />
          </div>
        </div>

        <div className="exercise-info">
          <div className="instructions">
            <h2>Instructions</h2>
            <ol className="instruction-list">
              {exercise.instructions.map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ol>
          </div>

          <div className="exercise-actions">
            <button
              onClick={() => isFavorite(exercise.id) ? onRemoveFromFavorites(exercise.id) : onAddToFavorites(exercise)}
              className={`action-btn ${isFavorite(exercise.id) ? 'favorited' : ''}`}
            >
              {isFavorite(exercise.id) ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
            </button>
            <button
              onClick={() => onAddToCurrentWorkout(exercise)}
              className="action-btn primary"
            >
              ➕ Add to Current Workout
            </button>
          </div>

          <div className="exercise-tips">
            <h3>Tips</h3>
            <ul>
              <li>Maintain proper form throughout the exercise</li>
              <li>Control the movement - don't rush</li>
              <li>Breathe properly during the exercise</li>
              <li>Start with lighter weights/resistance if you're a beginner</li>
            </ul>
          </div>
        </div>
      </div>

      {similarExercises.length > 0 && (
        <div className="similar-exercises">
          <h2>Similar Exercises</h2>
          <div className="similar-grid">
            {similarExercises.map(similarExercise => (
              <Link
                key={similarExercise.id}
                to={`/exercise/${similarExercise.id}`}
                className="similar-card"
              >
                <div className="similar-image">
                  <img
                    src={similarExercise.gifUrl}
                    alt={similarExercise.name}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/200x150?text=Exercise'
                    }}
                  />
                </div>
                <div className="similar-info">
                  <h4>{similarExercise.name}</h4>
                  <p>{similarExercise.equipment}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ExerciseDetail