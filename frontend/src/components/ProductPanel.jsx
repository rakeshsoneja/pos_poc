import React, { useEffect, useRef, useState } from 'react'
import ProductTile from './ProductTile'
import CartItem from './CartItem'
import './ProductPanel.css'

function ProductPanel({
  categories,
  products,
  selectedCategory,
  onCategorySelect,
  searchQuery,
  onSearchChange,
  onAddToCart,
  loading,
  showCategoryMenu,
  onToggleCategoryMenu,
  modalProducts,
  modalLoading,
  onFetchModalProducts,
  cart,
  onUpdateQuantity,
  onRemoveItem,
}) {
  const searchInputRef = useRef(null)
  const [modalView, setModalView] = useState('categories') // 'categories' or 'products'
  const [modalSelectedCategory, setModalSelectedCategory] = useState(null)

  // Update placeholder text on mobile
  useEffect(() => {
    const updatePlaceholder = () => {
      if (searchInputRef.current) {
        if (window.innerWidth <= 768) {
          searchInputRef.current.setAttribute('placeholder', 'Search Product')
        } else {
          searchInputRef.current.setAttribute('placeholder', 'Search products...')
        }
      }
    }

    updatePlaceholder()
    window.addEventListener('resize', updatePlaceholder)
    return () => window.removeEventListener('resize', updatePlaceholder)
  }, [])

  // Reset modal view when menu opens/closes
  useEffect(() => {
    if (showCategoryMenu) {
      setModalView('categories')
      setModalSelectedCategory(null)
    }
  }, [showCategoryMenu])

  // Handle category selection in modal - show products (DO NOT update main screen)
  const handleModalCategorySelect = (categoryId) => {
    setModalSelectedCategory(categoryId)
    setModalView('products')
    // Fetch products for modal preview only (does not affect main screen)
    if (onFetchModalProducts) {
      onFetchModalProducts(categoryId)
    }
    // DO NOT call onCategorySelect - keep main screen unchanged
    // DO NOT call onSearchChange - keep main screen search unchanged
  }

  // Handle back to categories in modal
  const handleBackToCategories = () => {
    setModalView('categories')
    setModalSelectedCategory(null)
    // DO NOT update main screen state
  }

  // Handle item selection - add to cart and close modal (mobile POS flow)
  const handleModalAddToCart = (product) => {
    onAddToCart(product)
    // Close modal immediately after adding to cart
    onToggleCategoryMenu()
    setModalView('categories')
    setModalSelectedCategory(null)
  }

  // Close category menu when product is added to cart (desktop/non-modal flow)
  const handleAddToCart = (product) => {
    onAddToCart(product)
    // Close category menu if open (mobile only)
    if (showCategoryMenu) {
      onToggleCategoryMenu()
    }
  }

  return (
    <div className="product-panel">
      <div className="product-panel-header">
        <h2 className="products-label">Products</h2>
        <div className="search-container">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value)
              if (e.target.value.trim() === '') {
                onCategorySelect(null) // Clear category when search is cleared
              }
            }}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="category-tabs">
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => {
              onCategorySelect(category.id)
              onSearchChange('') // Clear search when category is selected
            }}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Mobile Category Menu Overlay - Modal-based flow */}
      {showCategoryMenu && (
        <div className="mobile-category-menu-overlay" onClick={() => {
          onToggleCategoryMenu()
          // Clear modal products when closing via backdrop
        }}>
          <div className="mobile-category-menu" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-category-menu-header">
              {modalView === 'products' ? (
                <>
                  <button className="mobile-category-back-btn" onClick={handleBackToCategories}>
                    ←
                  </button>
                  <h3>
                    {categories.find(c => c.id === modalSelectedCategory)?.name || 'Products'}
                  </h3>
                </>
              ) : (
                <h3>Categories</h3>
              )}
              <button className="mobile-category-close-btn" onClick={() => {
                onToggleCategoryMenu()
                // Clear modal products when closing
              }}>
                ×
              </button>
            </div>
            
            {/* Categories View */}
            {modalView === 'categories' && (
              <div className="mobile-category-menu-list">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className="mobile-category-menu-item"
                    onClick={() => handleModalCategorySelect(category.id)}
                  >
                    {category.name}
                    <span className="mobile-category-arrow">→</span>
                  </div>
                ))}
              </div>
            )}

            {/* Products View - Use modalProducts (preview only, not main screen products) */}
            {modalView === 'products' && (
              <div className="mobile-category-menu-content">
                {modalLoading ? (
                  <div className="mobile-modal-loading">Loading...</div>
                ) : !modalProducts || modalProducts.length === 0 ? (
                  <div className="mobile-modal-empty">No products found</div>
                ) : (
                  <div className="mobile-modal-products-grid">
                    {modalProducts.map((product) => (
                      <ProductTile
                        key={product.id}
                        product={product}
                        onAddToCart={handleModalAddToCart}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sales Screen Products Grid - Show cart items on mobile, products on desktop/tablet */}
      <div className={`products-grid ${showCategoryMenu ? 'hide-on-mobile-modal' : ''}`}>
        {/* Desktop/Tablet: Show products from category selection */}
        <div className="desktop-products-view">
          {loading ? (
            <div className="no-products">Loading...</div>
          ) : products.length === 0 ? (
            <div className="no-products">
              {selectedCategory || searchQuery ? 'No products found' : 'Select a category to view products'}
            </div>
          ) : (
            products.map((product) => (
              <ProductTile
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))
          )}
        </div>

        {/* Mobile: Show cart items (active sale) */}
        <div className="mobile-cart-items-view">
          {!cart || cart.length === 0 ? (
            <div className="no-products">
              Select a category to view products
            </div>
          ) : (
            cart.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemoveItem}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductPanel
