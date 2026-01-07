import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import './Exercises.css'

const EXERCISE_API_BASE_URL = 'https://exercisedb.p.rapidapi.com'
const API_HEADERS = {
  'X-RapidAPI-Key': 'YOUR_RAPIDAPI_KEY_HERE', // Replace with actual API key
  'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
}

function Exercises() {
  const [searchParams] = useSearchParams()
  const [exercises, setExercises] = useState([])
  const [filteredExercises, setFilteredExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [selectedBodyPart, setSelectedBodyPart] = useState(searchParams.get('muscle') || '')
  const [selectedEquipment, setSelectedEquipment] = useState('')
  const [selectedBodyCategory, setSelectedBodyCategory] = useState('')
  const [bodyParts, setBodyParts] = useState([])
  const [equipment, setEquipment] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const exercisesPerPage = 12
  const hasFetchedEquipment = useRef(false)

  useEffect(() => {
    fetchExercises()
    fetchBodyParts()
    fetchEquipment()
  }, [])

  useEffect(() => {
    filterExercises()
  }, [exercises, searchTerm, selectedBodyPart, selectedEquipment, selectedBodyCategory])

  useEffect(() => {
    setCurrentPage(1) // Reset to first page when filters change
  }, [searchTerm, selectedBodyPart, selectedEquipment, selectedBodyCategory])

  const fetchExercises = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${EXERCISE_API_BASE_URL}/exercises`, {
        headers: API_HEADERS
      })
      setExercises(response.data)
      setFilteredExercises(response.data)
    } catch (err) {
      setError('Failed to fetch exercises. Please check your API key.')
      console.error('Error fetching exercises:', err)
      // Fallback to mock data for demo
      setExercises(getMockExercises())
      setFilteredExercises(getMockExercises())
    } finally {
      setLoading(false)
    }
  }

  const fetchBodyParts = async () => {
    try {
      const response = await axios.get(`${EXERCISE_API_BASE_URL}/exercises/bodyPartList`, {
        headers: API_HEADERS
      })
      setBodyParts(response.data)
    } catch (err) {
      console.error('Error fetching body parts:', err)
      setBodyParts(['chest', 'back', 'shoulders', 'upper arms', 'lower arms', 'upper legs', 'lower legs', 'cardio'])
    }
  }

  const fetchEquipment = async () => {
    if (hasFetchedEquipment.current) return
    hasFetchedEquipment.current = true
    try {
      const response = await axios.get(`${EXERCISE_API_BASE_URL}/exercises/equipmentList`, {
        headers: API_HEADERS
      })
      setEquipment(response.data)
    } catch (err) {
      console.error('Error fetching equipment:', err)
      setEquipment(['body weight', 'dumbbell', 'barbell', 'cable', 'machine', 'kettlebell'])
    }
  }

  const filterExercises = () => {
    let filtered = exercises

    if (searchTerm) {
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exercise.target.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedBodyPart) {
      filtered = filtered.filter(exercise => exercise.bodyPart === selectedBodyPart)
    }

    if (selectedEquipment) {
      filtered = filtered.filter(exercise => exercise.equipment === selectedEquipment)
    }

    if (selectedBodyCategory) {
      const categoryMap = {
        'upper body': ['chest', 'back', 'shoulders', 'upper arms', 'cardio'],
        'lower body': ['upper legs', 'lower legs', 'cardio'],
        'core': ['waist', 'cardio']
      }
      filtered = filtered.filter(exercise => 
        categoryMap[selectedBodyCategory]?.includes(exercise.bodyPart)
      )
    }

    setFilteredExercises(filtered)
  }

  // Pagination logic
  const totalPages = Math.ceil(filteredExercises.length / exercisesPerPage)
  const startIndex = (currentPage - 1) * exercisesPerPage
  const endIndex = startIndex + exercisesPerPage
  const currentExercises = filteredExercises.slice(startIndex, endIndex)

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedBodyPart('')
    setSelectedEquipment('')
    setSelectedBodyCategory('')
    setCurrentPage(1)
  }

  const getMockExercises = () => [
    {
      id: '0001',
      name: 'Push-ups',
      bodyPart: 'chest',
      equipment: 'body weight',
      gifUrl: 'https://example.com/pushup.gif',
      target: 'pectorals',
      instructions: ['Start in plank position', 'Lower your body', 'Push back up']
    },
    {
      id: '0002',
      name: 'Pull-ups',
      bodyPart: 'back',
      equipment: 'body weight',
      gifUrl: 'https://example.com/pullup.gif',
      target: 'lats',
      instructions: ['Hang from bar', 'Pull body up', 'Lower down']
    },
    {
      id: '0003',
      name: 'Squats',
      bodyPart: 'upper legs',
      equipment: 'body weight',
      gifUrl: 'https://example.com/squat.gif',
      target: 'quadriceps',
      instructions: ['Stand with feet shoulder width', 'Lower hips', 'Stand back up']
    }
  ]

  if (loading) {
    return (
      <div className="exercises">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading exercises...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="exercises">
        <div className="error">
          <h2>⚠️ API Configuration Required</h2>
          <p>{error}</p>
          <p>To use the full functionality, please:</p>
          <ol>
            <li>Sign up for a free account at <a href="https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb" target="_blank" rel="noopener noreferrer">RapidAPI ExerciseDB</a></li>
            <li>Get your API key</li>
            <li>Replace 'YOUR_RAPIDAPI_KEY_HERE' in the code with your actual key</li>
          </ol>
          <p>Using demo data for now...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="exercises">
      <div className="exercises-header">
        <h1>Exercise Library</h1>
        <p>Discover hundreds of exercises with detailed instructions and animations</p>
      </div>

      <div className="filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-selects">
          <select
            value={selectedBodyCategory}
            onChange={(e) => setSelectedBodyCategory(e.target.value)}
            className="filter-select"
          >
            <option value="">All Body Categories</option>
            <option value="upper body">Upper Body</option>
            <option value="lower body">Lower Body</option>
            <option value="core">Core</option>
          </select>

          <select
            value={selectedBodyPart}
            onChange={(e) => setSelectedBodyPart(e.target.value)}
            className="filter-select"
          >
            <option value="">All Body Parts</option>
            {bodyParts.map(bodyPart => (
              <option key={bodyPart} value={bodyPart}>
                {bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={selectedEquipment}
            onChange={(e) => setSelectedEquipment(e.target.value)}
            className="filter-select"
          >
            <option value="">All Equipment</option>
            {equipment.map(equip => (
              <option key={equip} value={equip}>
                {equip.charAt(0).toUpperCase() + equip.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {(searchTerm || selectedBodyPart || selectedEquipment || selectedBodyCategory) && (
          <div className="filter-actions">
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      <div className="results-info">
        <p>Showing {startIndex + 1}-{Math.min(endIndex, filteredExercises.length)} of {filteredExercises.length} exercises</p>
      </div>

      <div className="exercise-grid">
        {currentExercises.map(exercise => (
          <Link
            key={exercise.id}
            to={`/exercise/${exercise.id}`}
            className="exercise-card"
          >
            <div className="exercise-image">
              <img
                src={exercise.gifUrl}
                alt={exercise.name}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x200?text=Exercise'
                }}
              />
            </div>
            <div className="exercise-info">
              <h3>{exercise.name}</h3>
              <div className="exercise-tags">
                <span className="tag body-part">{exercise.bodyPart}</span>
                <span className="tag equipment">{exercise.equipment}</span>
                <span className="tag target">{exercise.target}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}

      {filteredExercises.length === 0 && (
        <div className="no-results">
          <h3>No exercises found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  )
}

export default Exercises