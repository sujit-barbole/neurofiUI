import { Routes, Route } from 'react-router-dom'
import HomePage from './components/LandingPage/HomePage'
import Login from './pages/Login/Login'
import './App.css'

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  )
}

export default App
