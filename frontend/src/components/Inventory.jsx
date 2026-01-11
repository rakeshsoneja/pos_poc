import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Inventory.css'

const API_BASE = '/api'

function Inventory({ onBack }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categories, setCategories] = useState([])
  const [viewMode, setViewMode] = useState('tile') // 'tile' or 'list'

  useEffect(() => {
    fetchCategories()
    fetchAllProducts()
  }, [])

  useEffect(() => {
    if (searchQuery && searchQuery.trim() !== '') {
      searchProducts(searchQuery)
    } else if (selectedCategory) {
      fetchProductsByCategory(selectedCategory)
    } else {
      fetchAllProducts()
    }
  }, [searchQuery, selectedCategory])

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE}/categories`)
      setCategories(res.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchAllProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await axios.get(`${API_BASE}/products`)
      setProducts(res.data)
    } catch (error) {
      console.error('Error fetching products:', error)
      setError('Failed to load products. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fetchProductsByCategory = async (categoryId) => {
    try {
      setLoading(true)
      setError(null)
      const res = await axios.get(`${API_BASE}/products/category/${categoryId}`)
      setProducts(res.data)
    } catch (error) {
      console.error('Error fetching products by category:', error)
      setError('Failed to load products. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const searchProducts = async (query) => {
    try {
      setLoading(true)
      setError(null)
      const res = await axios.get(`${API_BASE}/products/search`, {
        params: { q: query.trim() }
      })
      setProducts(res.data)
    } catch (error) {
      console.error('Error searching products:', error)
      setError('Failed to search products. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="inventory">
      <div className="inventory-layout">
        {/* Left Menu - Categories */}
        <div className="inventory-menu">
          <div className="category-menu-list">
            <button
              className={`category-menu-item ${selectedCategory === null && !searchQuery ? 'active' : ''}`}
              onClick={() => {
                setSelectedCategory(null)
                setSearchQuery('')
              }}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                className={`category-menu-item ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCategory(category.id)
                  setSearchQuery('')
                }}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Right Content - Products */}
        <div className="inventory-content-area">
          <div className="inventory-controls">
            <div className="search-container">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSelectedCategory(null)
                }}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>

            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'tile' ? 'active' : ''}`}
                onClick={() => setViewMode('tile')}
                title="Tile View"
              >
                ⬜
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                ☰
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
              <button onClick={fetchAllProducts} className="retry-btn">Retry</button>
            </div>
          )}

          <div className="inventory-content">
            {loading ? (
              <div className="loading-state">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <p>No products found</p>
                {searchQuery && <p className="hint">Try a different search term</p>}
              </div>
            ) : viewMode === 'tile' ? (
              <div className="inventory-grid inventory-grid-tile">
                {products.map((product) => (
                  <div key={product.id} className="inventory-item inventory-item-tile">
                    <div className="item-image">
                      <img
                        src={product.imageUrl || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0PC90ZXh0Pjwvc3ZnPg=='}
                        alt={product.name}
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0PC90ZXh0Pjwvc3ZnPg=='
                          e.target.onerror = null
                        }}
                      />
                    </div>
                    <div className="item-details">
                      <h3 className="item-name">{product.name}</h3>
                      <p className="item-description">{product.description || 'No description available'}</p>
                      <div className="item-meta">
                        <div className="meta-row">
                          <span className="meta-label">Price:</span>
                          <span className="meta-value price">${product.price.toFixed(2)}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Category:</span>
                          <span className="meta-value">{product.category || 'N/A'}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">SOH:</span>
                          <span className={`meta-value soh ${product.stockOnHand === 0 ? 'out-of-stock' : product.stockOnHand < 10 ? 'low-stock' : ''}`}>
                            {product.stockOnHand || 0}
                          </span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">ID:</span>
                          <span className="meta-value">#{product.id}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="inventory-table-container">
                <table className="inventory-table">
                  <thead>
                    <tr className="table-header">
                      <th>Image</th>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>SOH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="table-row">
                        <td className="image-cell">
                          <div className="item-image-table">
                            <img
                              src={product.imageUrl || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0PC90ZXh0Pjwvc3ZnPg=='}
                              alt={product.name}
                              onError={(e) => {
                                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0PC90ZXh0Pjwvc3ZnPg=='
                                e.target.onerror = null
                              }}
                            />
                          </div>
                        </td>
                        <td className="id-cell">#{product.id}</td>
                        <td className="name-cell">{product.name}</td>
                        <td className="description-cell">{product.description || 'No description available'}</td>
                        <td className="category-cell">{product.category || 'N/A'}</td>
                        <td className="price-cell">${product.price.toFixed(2)}</td>
                        <td className={`soh-cell ${product.stockOnHand === 0 ? 'out-of-stock' : product.stockOnHand < 10 ? 'low-stock' : ''}`}>
                          {product.stockOnHand || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Inventory

