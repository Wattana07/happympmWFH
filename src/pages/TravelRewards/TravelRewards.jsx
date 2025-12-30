import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollTop from './components/ScrollTop'
import Preloader from './components/Preloader'
import Home from './pages/Home'
import About from './pages/About'
import Habsburg from './pages/Habsburg'
import { useEffect } from 'react'
import './index.css'

/**
 * TravelRewards Component
 * Wrapper สำหรับ TravelRewards app ที่ไม่มี Router (ใช้ Router จาก parent)
 */
const TravelRewards = () => {
  const location = useLocation()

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
        // Refresh AOS to detect new elements
        window.AOS.refresh()
      } else {
        // Wait a bit for script to load
        setTimeout(initAOS, 100)
      }
    }

    // Wait for all scripts to load
    const initAll = () => {
      if (document.readyState === 'complete') {
        initAOS()
      } else {
        window.addEventListener('load', initAOS)
      }
    }

    initAll()

    return () => {
      window.removeEventListener('load', initAOS)
    }
  }, [])

  // Refresh AOS when route changes and ensure content is visible
  useEffect(() => {
    const refreshAOS = () => {
      if (typeof window !== 'undefined' && window.AOS) {
        // Small delay to ensure DOM is updated
        setTimeout(() => {
          window.AOS.refresh()
          // Force show all elements that might be hidden
          const hiddenElements = document.querySelectorAll('[data-aos]')
          hiddenElements.forEach(el => {
            if (el.style.opacity === '0' || el.style.visibility === 'hidden') {
              el.style.opacity = '1'
              el.style.visibility = 'visible'
            }
          })
        }, 200)
      }
    }

    refreshAOS()
  }, [location.pathname])

  return (
    <div className="TravelRewards">
      <Preloader />
      <Header />
      <Routes>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="about.html" element={<About />} />
        <Route path="habsburg" element={<Habsburg />} />
        <Route path="habsburg.html" element={<Habsburg />} />
      </Routes>
      <Footer />
      <ScrollTop />
    </div>
  )
}

export default TravelRewards

