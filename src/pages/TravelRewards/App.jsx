import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollTop from './components/ScrollTop'
import Preloader from './components/Preloader'
import Home from './pages/Home'
import About from './pages/About'
import Habsburg from './pages/Habsburg'
import { useEffect } from 'react'

function App() {
  useEffect(() => {
    // Initialize AOS after script loads
    const initAOS = () => {
      if (typeof window !== 'undefined' && window.AOS) {
        window.AOS.init({
          duration: 800,
          easing: 'slide',
          once: true,
          mirror: false
        })
      } else {
        // Wait a bit for script to load
        setTimeout(initAOS, 100)
      }
    }

    initAOS()
  }, [])

  return (
    <Router>
      <div className="App">
        <Preloader />
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about.html" element={<About />} />
          <Route path="/about" element={<About />} />
          <Route path="/habsburg.html" element={<Habsburg />} />
          <Route path="/habsburg" element={<Habsburg />} />
        </Routes>
        <Footer />
        <ScrollTop />
      </div>
    </Router>
  )
}

export default App

