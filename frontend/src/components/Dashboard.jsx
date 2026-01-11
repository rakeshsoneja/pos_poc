import React, { useState } from 'react'
import './Dashboard.css'

function Dashboard({ 
  onNavigate, 
  operatorName, 
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleMenuClick = (view) => {
    onNavigate(view)
    setMenuOpen(false) // Close menu after navigation
  }

  const handleLogout = () => {
    if (onLogout) {
      onLogout()
    }
    setMenuOpen(false)
  }


  return (
    <div className="dashboard">
      {/* Hamburger Menu Button - Mobile/Tablet */}
      <button 
        className="home-btn hamburger-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        <span className={`hamburger-icon ${menuOpen ? 'open' : ''}`}>
          <span></span>
          <span></span>
          <span></span>
        </span>
      </button>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu-overlay ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
        <div className="mobile-menu" onClick={(e) => e.stopPropagation()}>
          <div className="mobile-menu-header">
            <button 
              className="close-menu-btn"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>
          
          {/* Menu Section */}
          <div className="mobile-menu-list">
            <button 
              className="menu-item mobile-menu-item"
              onClick={() => handleMenuClick('sales')}
            >
              <svg className="menu-item-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span>SALES</span>
            </button>
            <button 
              className="menu-item mobile-menu-item"
              onClick={() => handleMenuClick('transaction-enquiry')}
            >
              <svg className="menu-item-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <span>Transaction Enquiry</span>
            </button>
            <button 
              className="menu-item mobile-menu-item"
              onClick={() => handleMenuClick('inventory')}
            >
              <svg className="menu-item-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="9" y1="21" x2="9" y2="9"></line>
              </svg>
              <span>Inventory</span>
            </button>
          </div>

          {/* Separator */}
          <div className="mobile-menu-separator"></div>

          {/* Account Section */}
          <div className="mobile-menu-account">
            <div className="mobile-menu-operator">
              {operatorName || 'Operator'}
            </div>
            <button 
              className="menu-item mobile-menu-item mobile-menu-logout"
              onClick={handleLogout}
            >
              <svg className="menu-item-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Menu - Left Side */}
      <div className="dashboard-left">
        <div className="dashboard-menu">
          <button 
            className="menu-item"
            onClick={() => onNavigate('sales')}
          >
            SALES
          </button>
          <button 
            className="menu-item"
            onClick={() => onNavigate('transaction-enquiry')}
          >
            Transaction Enquiry
          </button>
          <button 
            className="menu-item"
            onClick={() => onNavigate('inventory')}
          >
            Inventory
          </button>
        </div>
        
        {/* Desktop Logout Button - Fixed at Bottom */}
        <div className="dashboard-logout-section">
          <button 
            className="menu-item dashboard-logout-btn"
            onClick={handleLogout}
          >
            <svg className="logout-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Logout
          </button>
        </div>
      </div>

      {/* Desktop Main Content Area */}
      <div className="dashboard-main">
        {/* Top Header (Desktop Only) */}
        <div className="dashboard-header-desktop">
          <div className="dashboard-header-left">
            <h1 className="dashboard-title">Dashboard</h1>
          </div>
          <div className="dashboard-header-right">
            <div className="dashboard-user-info">
              <div className="dashboard-user-avatar">
                <img 
                  src="/assets/rakesh-store-logo.png"
                  alt="User Avatar"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const fallback = e.target.parentElement.querySelector('.avatar-fallback');
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="avatar-fallback" style={{display: 'none'}}>
                  {operatorName ? operatorName.charAt(0).toUpperCase() : 'A'}
                </div>
              </div>
              <div className="dashboard-user-details">
                <span className="dashboard-user-name">{operatorName || 'admin'}</span>
                <span className="dashboard-user-role">Administrator</span>
              </div>
            </div>
          </div>
        </div>

        {/* Welcome Section - Centered */}
        <div className="dashboard-welcome-section">
          <div className="dashboard-welcome-content">
            <div className="dashboard-welcome-logo">
              <img 
                src="/assets/rakesh-store-logo.png"
                alt="STORE Logo" 
                className="welcome-logo-image"
                onError={(e) => {
                  console.error('Failed to load logo image. Please ensure the file exists at: frontend/public/assets/rakesh-store-logo.png');
                  const container = e.target.parentElement;
                  e.target.style.display = 'none';
                  const fallback = container.querySelector('.welcome-logo-fallback');
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <span className="welcome-logo-fallback" style={{display: 'none'}}>Company Logo</span>
            </div>
            <div className="dashboard-welcome-text">
              <h2>Welcome to Demo POS</h2>
              <p>Your trusted point of sale solution</p>
            </div>
          </div>
        </div>
      </div>

      {/* Legacy Center/Right sections - Hidden on desktop, shown on mobile/tablet */}
      <div className="dashboard-center">
        <div className="company-logo-container">
          <div className="company-logo">
            <img 
              src="/assets/rakesh-store-logo.png"
              alt="STORE Logo" 
              className="logo-image"
              onError={(e) => {
                console.error('Failed to load logo image. Please ensure the file exists at: frontend/public/assets/rakesh-store-logo.png');
                const container = e.target.parentElement;
                e.target.style.display = 'none';
                const fallback = container.querySelector('.logo-text-fallback');
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <span className="logo-text logo-text-fallback" style={{display: 'none'}}>Company Logo</span>
          </div>
        </div>
        <div className="store-message">
          <h1>Welcome to Demo POS</h1>
          <p>Your trusted point of sale solution</p>
        </div>
      </div>

      <div className="dashboard-right">
        <div className="software-logo-container">
          <div className="software-logo">
            <img 
              src="/assets/rakesh-store-logo.png"
              alt="STORE Logo" 
              className="logo-image-small"
              onError={(e) => {
                console.error('Failed to load logo image. Please ensure the file exists at: frontend/public/assets/rakesh-store-logo.png');
                const container = e.target.parentElement;
                e.target.style.display = 'none';
                const fallback = container.querySelector('.logo-text-fallback');
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <span className="logo-text logo-text-fallback" style={{display: 'none'}}>Demo POS</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

