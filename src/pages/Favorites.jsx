import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Favorites.css'

function Favorites({ favorites, onRemoveFromFavorites }) {
  const [filteredFavorites, setFilteredFavorites] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBodyPart, setSelectedBodyPart] = useState('')

  useEffect(() => {
    filterFavorites()
  }, [favorites, searchTerm, selectedBodyPart])

  const filterFavorites = () => {
    let filtered = favorites

    if (searchTerm) {
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exercise.target.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedBodyPart) {
      filtered = filtered.filter(exercise => exercise.bodyPart === selectedBodyPart)
    }

    setFilteredFavorites(filtered)
  }

  const getUniqueBodyParts = () => {
    const bodyParts = favorites.map(fav => fav.bodyPart)
    return [...new Set(bodyParts)]
  }

  if (favorites.length === 0) {
    return (
      <div className="favorites">
        <div className="favorites-header">
          <h1>My Favorites</h1>
          <p>Your bookmarked exercises will appear here</p>
        </div>

        <div className="empty-state">
          <div className="empty-icon">🤍</div>
          <h3>No favorites yet</h3>
          <p>Start exploring exercises and add them to your favorites!</p>
          <Link to="/exercises" className="btn btn-primary">
            Browse Exercises
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="favorites">
      <div className="favorites-header">
        <h1>My Favorites</h1>
        <p>Your bookmarked exercises ({favorites.length})</p>
      </div>

      <div className="favorites-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search favorites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-selects">
          <select
            value={selectedBodyPart}
            onChange={(e) => setSelectedBodyPart(e.target.value)}
            className="filter-select"
          >
            <option value="">All Body Parts</option>
            {getUniqueBodyParts().map(bodyPart => (
              <option key={bodyPart} value={bodyPart}>
                {bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {(searchTerm || selectedBodyPart) && (
          <button
            onClick={() => {
              setSearchTerm('')
              setSelectedBodyPart('')
            }}
            className="clear-filters-btn"
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="favorites-stats">
        <p>Showing {filteredFavorites.length} of {favorites.length} favorites</p>
      </div>

      <div className="favorites-grid">
        {filteredFavorites.map(exercise => (
          <div key={exercise.id} className="favorite-card">
            <div className="favorite-image">
              <img
                src={exercise.gifUrl}
                alt={exercise.name}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x200?text=Exercise'
                }}
              />
            </div>

            <div className="favorite-content">
              <h3>{exercise.name}</h3>
              <div className="favorite-tags">
                <span className="tag body-part">{exercise.bodyPart}</span>
                <span className="tag equipment">{exercise.equipment}</span>
                <span className="tag target">{exercise.target}</span>
              </div>
            </div>

            <div className="favorite-actions">
              <Link to={`/exercise/${exercise.id}`} className="btn btn-primary">
                View Details
              </Link>
              <button
                onClick={() => onRemoveFromFavorites(exercise.id)}
                className="btn btn-secondary remove-favorite"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredFavorites.length === 0 && (searchTerm || selectedBodyPart) && (
        <div className="no-results">
          <h3>No favorites match your filters</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  )
}

export default Favorites