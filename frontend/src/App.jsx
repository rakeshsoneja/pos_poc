import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import Dashboard from './components/Dashboard'
import ProductPanel from './components/ProductPanel'
import CartPanel from './components/CartPanel'
import Inventory from './components/Inventory'
import TransactionEnquiry from './components/TransactionEnquiry'
import Login from './components/Login'
import './App.css'

// Use environment variable in production, fallback to /api for development
const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

function App() {
  const [currentView, setCurrentView] = useState('dashboard') // 'dashboard', 'sales', 'transaction-enquiry', 'inventory'
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [operatorName, setOperatorName] = useState('')
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showMobileCart, setShowMobileCart] = useState(false)
  const [showCategoryMenu, setShowCategoryMenu] = useState(false)
  const [modalProducts, setModalProducts] = useState([]) // Separate products for modal preview
  const [modalLoading, setModalLoading] = useState(false) // Separate loading for modal
  const searchTimeoutRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated) return
    // Check backend connection first
    const checkBackend = async () => {
      try {
        await axios.get('/health', { timeout: 2000 })
        console.log('Backend is reachable')
      } catch (error) {
        console.warn('Backend health check failed:', error.message)
        setError('Cannot connect to backend server. Make sure it is running on http://localhost:8080')
      }
    }
    checkBackend()
    fetchCategories()
    // Don't fetch products on load - only show categories
    setProducts([])
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) return
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    // If search query exists, prioritize search
    if (searchQuery && searchQuery.trim() !== '') {
      // Debounce search to avoid too many API calls
      searchTimeoutRef.current = setTimeout(() => {
        searchProducts(searchQuery)
        setSelectedCategory(null) // Clear category selection when searching
      }, 300)
    } else if (selectedCategory) {
      // Fetch products when category is selected
      fetchProductsByCategory(selectedCategory)
    } else if (currentView === 'dashboard') {
      // On dashboard, fetch all products when "All" is selected (no category, no search)
      fetchProducts()
    } else {
      // On other views, clear products when no category selected and no search
      setProducts([])
    }

    // Cleanup timeout on unmount or dependency change
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [selectedCategory, searchQuery, isAuthenticated, currentView])

  const fetchCategories = async () => {
    try {
      setError(null)
      console.log('Fetching categories from:', `${API_BASE}/categories`)
      const res = await axios.get(`${API_BASE}/categories`)
      console.log('Categories response:', res.data)
      setCategories(res.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
      const errorMsg = error.response 
        ? `Server error: ${error.response.status} - ${error.response.statusText}`
        : error.message === 'Network Error' 
        ? 'Cannot connect to backend server. Make sure the backend is running on http://localhost:8080'
        : `Error: ${error.message}`
      setError(errorMsg)
      console.error('Full error details:', {
        message: error.message,
        response: error.response,
        request: error.request
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async () => {
    try {
      setError(null)
      console.log('Fetching products from:', `${API_BASE}/products`)
      const res = await axios.get(`${API_BASE}/products`)
      console.log('Products response:', res.data)
      setProducts(res.data)
    } catch (error) {
      console.error('Error fetching products:', error)
      const errorMsg = error.response 
        ? `Server error: ${error.response.status} - ${error.response.statusText}`
        : error.message === 'Network Error' 
        ? 'Cannot connect to backend server. Make sure the backend is running on http://localhost:8080'
        : `Error: ${error.message}`
      setError(errorMsg)
    }
  }

  const fetchProductsByCategory = async (categoryId) => {
    try {
      setError(null)
      const res = await axios.get(`${API_BASE}/products/category/${categoryId}`)
      setProducts(res.data)
    } catch (error) {
      console.error('Error fetching products by category:', error)
      const errorMsg = error.response 
        ? `Server error: ${error.response.status}`
        : 'Network error. Check backend connection.'
      setError(errorMsg)
    }
  }

  // Separate fetch function for modal products (does not affect main screen)
  const fetchModalProductsByCategory = async (categoryId) => {
    try {
      setModalLoading(true)
      const res = await axios.get(`${API_BASE}/products/category/${categoryId}`)
      setModalProducts(res.data)
    } catch (error) {
      console.error('Error fetching modal products by category:', error)
      setModalProducts([])
    } finally {
      setModalLoading(false)
    }
  }

  const searchProducts = async (query) => {
    try {
      setError(null)
      if (!query || query.trim() === '') {
        setProducts([])
        return
      }
      console.log('Searching products with query:', query)
      const res = await axios.get(`${API_BASE}/products/search`, {
        params: { q: query.trim() }
      })
      console.log('Search response:', res.data)
      setProducts(res.data)
    } catch (error) {
      console.error('Error searching products:', error)
      const errorMsg = error.response 
        ? `Server error: ${error.response.status} - ${error.response.statusText}`
        : error.message === 'Network Error' 
        ? 'Cannot connect to backend server. Make sure the backend is running on http://localhost:8080'
        : `Error: ${error.message}`
      setError(errorMsg)
      console.error('Full search error details:', {
        message: error.message,
        response: error.response,
        request: error.request,
        url: error.config?.url
      })
    }
  }

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === product.id)
      if (existingItem) {
        return prevCart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [
        ...prevCart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity: 1,
        },
      ]
    })
  }

  const updateQuantity = (productId, delta) => {
    setCart((prevCart) => {
      const item = prevCart.find((item) => item.productId === productId)
      if (!item) return prevCart

      const newQuantity = item.quantity + delta
      if (newQuantity <= 0) {
        return prevCart.filter((item) => item.productId !== productId)
      }

      return prevCart.map((item) =>
        item.productId === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    })
  }

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId))
  }

  const clearCart = () => {
    setCart([])
  }

  const calculateTotals = () => {
    // Prices are inclusive of tax (8%)
    // Calculate total as sum of all item prices (tax already included)
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    
    // Extract tax and subtotal from tax-inclusive total
    // If total is tax-inclusive: subtotal = total / 1.08, tax = total - subtotal
    const subtotal = total / 1.08
    const tax = total - subtotal
    
    return { subtotal, tax, total }
  }

  const handlePayment = async (method) => {
    const totals = calculateTotals()
    if (cart.length === 0) {
      alert('Cart is empty!')
      return
    }

    try {
      // Save transaction to backend
      const transactionData = {
        subtotal: totals.subtotal,
        tax: totals.tax,
        total: totals.total,
        paymentMethod: method,
        items: cart
      }

      const response = await axios.post(`${API_BASE}/transactions`, transactionData)
      const transaction = response.data
      
      alert(`Transaction ${transaction.transactionNo} completed successfully!\nTotal: $${totals.total.toFixed(2)}`)
      clearCart()
    } catch (error) {
      console.error('Error saving transaction:', error)
      alert('Payment processed but failed to save transaction. Please contact support.')
      clearCart()
    }
  }

  const getViewTitle = (view) => {
    const titles = {
      'dashboard': 'Dashboard',
      'sales': 'Sales',
      'transaction-enquiry': 'Transaction Enquiry',
      'inventory': 'Inventory'
    }
    return titles[view] || 'Demo POS'
  }

  const handleNavigate = (view) => {
    setCurrentView(view)
    setShowCategoryMenu(false) // Close category menu when navigating to any view
    setModalProducts([]) // Clear modal products on navigation
    if (view === 'sales') {
      // Reset sales screen state
      setSelectedCategory(null)
      setSearchQuery('')
      setProducts([])
    }
  }

  const handleLoginSuccess = (name) => {
    setIsAuthenticated(true)
    setOperatorName(name || 'Operator')
    setCurrentView('dashboard')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setOperatorName('')
    setCurrentView('dashboard')
    setCart([])
    setSelectedCategory(null)
    setSearchQuery('')
    setProducts([])
    setModalProducts([]) // Clear modal products on logout
    setShowCategoryMenu(false) // Close category menu on logout
  }

  const renderView = () => {
    if (currentView === 'dashboard') {
      return (
        <Dashboard 
          onNavigate={handleNavigate} 
          operatorName={operatorName} 
          onLogout={handleLogout}
        />
      )
    }

    if (currentView === 'transaction-enquiry') {
      return (
        <TransactionEnquiry onBack={() => setCurrentView('dashboard')} />
      )
    }

    if (currentView === 'inventory') {
      return (
        <Inventory onBack={() => setCurrentView('dashboard')} />
      )
    }

    // Sales view (default POS screen)
    const { subtotal, tax, total } = calculateTotals()
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

    return (
      <div className="app">
        {error && (
          <div className="error-banner">
            <div className="error-content">
              <strong>⚠️ Connection Error:</strong> {error}
              <button onClick={() => { setError(null); fetchCategories(); }} className="retry-btn">
                Retry
              </button>
            </div>
          </div>
        )}
        <div className="app-container">
          <ProductPanel
            categories={categories}
            products={products}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAddToCart={addToCart}
            loading={loading}
            showCategoryMenu={showCategoryMenu}
            onToggleCategoryMenu={() => {
              const newState = !showCategoryMenu
              setShowCategoryMenu(newState)
              if (!newState) {
                // When closing modal, clear modal products
                setModalProducts([])
              }
            }}
            modalProducts={modalProducts}
            modalLoading={modalLoading}
            onFetchModalProducts={fetchModalProductsByCategory}
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
          />
          <CartPanel
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
            onPayment={handlePayment}
            calculateTotals={calculateTotals}
          />
        </div>

        {/* Mobile Cart Summary Bar - Only show when cart has items */}
        {itemCount > 0 && (
          <div className="mobile-cart-summary-bar" onClick={() => setShowMobileCart(true)}>
            <div className="mobile-cart-summary-left">
              <span className="mobile-cart-item-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
            </div>
            <div className="mobile-cart-summary-right">
              <span className="mobile-cart-total">${total.toFixed(2)}</span>
            </div>
          </div>
        )}

        {/* Mobile Cart Modal */}
        {showMobileCart && (
          <div className="mobile-cart-modal-overlay" onClick={() => setShowMobileCart(false)}>
            <div className="mobile-cart-modal" onClick={(e) => e.stopPropagation()}>
              <div className="mobile-cart-modal-header">
                <h2>Cart</h2>
                <button className="mobile-cart-close-btn" onClick={() => setShowMobileCart(false)}>
                  ×
                </button>
              </div>
              <div className="mobile-cart-modal-content">
                <CartPanel
                  cart={cart}
                  onUpdateQuantity={updateQuantity}
                  onRemoveItem={removeFromCart}
                  onClearCart={() => {
                    clearCart()
                    setShowMobileCart(false)
                  }}
                  onPayment={(method) => {
                    handlePayment(method)
                    setShowMobileCart(false)
                  }}
                  calculateTotals={calculateTotals}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Render login first
  if (!isAuthenticated) {
    return (
      <Login
        apiBase={API_BASE}
        onSuccess={(name) => {
          handleLoginSuccess(name)
        }}
      />
    )
  }

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-left">
          {currentView !== 'dashboard' && (
            <button className="home-btn" onClick={() => setCurrentView('dashboard')} title="Home">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </button>
          )}
        </div>
        <div className="top-nav-center">
          <span className="app-brand">{getViewTitle(currentView)}</span>
        </div>
        <div className="top-nav-right">
          {/* Mobile Category Menu Hamburger (Sales screen only) */}
          {currentView === 'sales' && (
            <button 
              className="category-menu-btn" 
              onClick={() => setShowCategoryMenu(!showCategoryMenu)} 
              title="Categories"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          )}
          <span className="operator-chip">{operatorName || '—'}</span>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </header>
      {renderView()}
    </div>
  )
}

export default App

