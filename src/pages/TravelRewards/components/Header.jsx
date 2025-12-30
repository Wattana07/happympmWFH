import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

const Header = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileNavActive, setMobileNavActive] = useState(false)

  useEffect(() => {
    const handleMobileNavToggle = () => {
      setMobileNavActive(!mobileNavActive)
      document.body.classList.toggle('mobile-nav-active', !mobileNavActive)
    }

    const mobileNavShow = document.querySelector('.mobile-nav-show')
    const mobileNavHide = document.querySelector('.mobile-nav-hide')

    const toggleElements = document.querySelectorAll('.mobile-nav-toggle')
    toggleElements.forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault()
        handleMobileNavToggle()
      })
    })

    // Hide mobile nav on link click
    const handleLinkClick = () => {
      if (mobileNavActive) {
        setMobileNavActive(false)
        document.body.classList.remove('mobile-nav-active')
      }
    }
    
    const navLinks = document.querySelectorAll('#navbar a')
    navLinks.forEach(link => {
      link.addEventListener('click', handleLinkClick)
    })
    
    return () => {
      toggleElements.forEach(el => {
        el.removeEventListener('click', handleMobileNavToggle)
      })
      navLinks.forEach(link => {
        link.removeEventListener('click', handleLinkClick)
      })
    }

  }, [mobileNavActive])

  const isActive = (path) => {
    const basePath = '/travel-rewards'
    const currentPath = location.pathname
    
    // Check if we're on travel-rewards pages
    if (!currentPath.startsWith(basePath)) return ''
    
    // Home page
    if (path === '/' && (currentPath === basePath || currentPath === `${basePath}/`)) return 'active'
    
    // Other pages
    if (path !== '/' && (currentPath === `${basePath}${path}` || currentPath === `${basePath}${path}/` || currentPath === `${basePath}${path}.html`)) return 'active'
    
    return ''
  }

  const handleBack = () => {
    // Navigate to business-tool/6
    navigate('/business-tool/6')
  }

  return (
    <header id="header" className="header d-flex align-items-center">
      {/* Back Button */}
      <button 
        onClick={handleBack}
        className="back-button"
        aria-label="ย้อนกลับ"
        title="ย้อนกลับ"
      >
        <i className="bi bi-arrow-left"></i>
        <span>ย้อนกลับ</span>
      </button>
      
      <div className="container-fluid container-xl d-flex align-items-center justify-content-between">
        <Link to="/travel-rewards" className="logo d-flex align-items-center">
          <h1>Happy Travel Rewards<span>.</span></h1>
        </Link>

        <i className="mobile-nav-toggle mobile-nav-show bi bi-list"></i>
        <i className={`mobile-nav-toggle mobile-nav-hide ${mobileNavActive ? '' : 'd-none'} bi bi-x`}></i>
        <nav id="navbar" className="navbar">
          <ul>
            <li>
              <Link to="/travel-rewards" className={isActive('/') === 'active' ? 'active' : ''}>
                หน้าหลัก
              </Link>
            </li>
            <li>
              <Link to="/travel-rewards/about" className={isActive('/about') === 'active' ? 'active' : ''}>
                เกี่ยวกับการท่องเที่ยว
              </Link>
            </li>
            <li>
              <Link to="/travel-rewards/habsburg" className={isActive('/habsburg') === 'active' ? 'active' : ''}>
                เงื่อนไขสุดง่าย
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header

