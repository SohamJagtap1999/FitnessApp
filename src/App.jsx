import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Header from './components/Header'
import Home from './pages/Home'
import Exercises from './pages/Exercises'
import Workouts from './pages/Workouts'
import Favorites from './pages/Favorites'
import Progress from './pages/Progress'
import WorkoutDetail from './pages/WorkoutDetail'
import ExerciseDetail from './pages/ExerciseDetail'
import './App.css'

function App() {
  const [workouts, setWorkouts] = useState([])
  const [completedWorkouts, setCompletedWorkouts] = useState([])
  const [favorites, setFavorites] = useState([])
  const [userProfile, setUserProfile] = useState({
    name: 'Fitness User',
    goal: 'Build Strength',
    experience: 'Intermediate'
  })

  // Load data from localStorage on app start
  useEffect(() => {
    const savedWorkouts = localStorage.getItem('fitnessWorkouts')
    const savedCompleted = localStorage.getItem('fitnessCompleted')
    const savedFavorites = localStorage.getItem('fitnessFavorites')
    const savedProfile = localStorage.getItem('fitnessProfile')

    if (savedWorkouts) {
      setWorkouts(JSON.parse(savedWorkouts))
    }
    if (savedCompleted) {
      setCompletedWorkouts(JSON.parse(savedCompleted))
    }
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }, [])

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('fitnessWorkouts', JSON.stringify(workouts))
  }, [workouts])

  useEffect(() => {
    localStorage.setItem('fitnessCompleted', JSON.stringify(completedWorkouts))
  }, [completedWorkouts])

  useEffect(() => {
    localStorage.setItem('fitnessFavorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('fitnessProfile', JSON.stringify(userProfile))
  }, [userProfile])

  const addWorkout = (workout) => {
    setWorkouts([...workouts, { ...workout, id: Date.now(), createdAt: new Date().toISOString() }])
  }

  const updateWorkout = (id, updatedWorkout) => {
    setWorkouts(workouts.map(workout =>
      workout.id === id ? { ...workout, ...updatedWorkout } : workout
    ))
  }

  const deleteWorkout = (id) => {
    setWorkouts(workouts.filter(workout => workout.id !== id))
  }

  const completeWorkout = (workoutId, exercises) => {
    const completedWorkout = {
      id: Date.now(),
      workoutId,
      exercises,
      completedAt: new Date().toISOString(),
      duration: Math.floor(Math.random() * 60) + 30 // Random duration for demo
    }
    setCompletedWorkouts([...completedWorkouts, completedWorkout])
  }

  const updateProfile = (profile) => {
    setUserProfile(profile)
  }

  const addToFavorites = (exercise) => {
    if (!favorites.find(fav => fav.id === exercise.id)) {
      setFavorites([...favorites, exercise])
    }
  }

  const removeFromFavorites = (exerciseId) => {
    setFavorites(favorites.filter(fav => fav.id !== exerciseId))
  }

  const isFavorite = (exerciseId) => {
    return favorites.some(fav => fav.id === exerciseId)
  }

  const addToCurrentWorkout = (exercise) => {
    // For now, we'll just show an alert. In a real app, this would add to a current workout session
    alert(`Added "${exercise.name}" to current workout!`)
  }

  return (
    <Router>
      <div className="app">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <Home
                workouts={workouts}
                completedWorkouts={completedWorkouts}
                userProfile={userProfile}
                onUpdateProfile={updateProfile}
              />
            } />
            <Route path="/exercises" element={<Exercises />} />
            <Route path="/exercise/:id" element={
              <ExerciseDetail
                onAddToFavorites={addToFavorites}
                onRemoveFromFavorites={removeFromFavorites}
                isFavorite={isFavorite}
                onAddToCurrentWorkout={addToCurrentWorkout}
              />
            } />
            <Route path="/favorites" element={
              <Favorites
                favorites={favorites}
                onRemoveFromFavorites={removeFromFavorites}
              />
            } />
            <Route path="/progress" element={<Progress />} />
            <Route path="/workouts" element={
              <Workouts
                workouts={workouts}
                onAddWorkout={addWorkout}
                onUpdateWorkout={updateWorkout}
                onDeleteWorkout={deleteWorkout}
                onCompleteWorkout={completeWorkout}
              />
            } />
            <Route path="/workout/:id" element={
              <WorkoutDetail
                workouts={workouts}
                onCompleteWorkout={completeWorkout}
              />
            } />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
