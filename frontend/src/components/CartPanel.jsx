import React from 'react'
import CartItem from './CartItem'
import PaymentButtons from './PaymentButtons'
import './CartPanel.css'

function CartPanel({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPayment,
  calculateTotals,
}) {
  const { subtotal, tax, total } = calculateTotals()

  return (
    <div className="cart-panel">
      <div className="cart-header">
        <h2>Current Order</h2>
        {cart.length > 0 && (
          <button className="clear-cart-btn" onClick={onClearCart}>
            Clear
          </button>
        )}
      </div>

      <div className="cart-items-container">
        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <p>Your cart is empty</p>
            <p className="empty-cart-hint">Add products to get started</p>
          </div>
        ) : (
          <div className="cart-items-list">
            {cart.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemoveItem}
              />
            ))}
          </div>
        )}
      </div>

      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal (ex-tax):</span>
          <span className="summary-value">${subtotal.toFixed(2)}</span>
        </div>
        <div className="summary-row">
          <span>Tax (8%):</span>
          <span className="summary-value">${tax.toFixed(2)}</span>
        </div>
        <div className="summary-row total-row">
          <span>Total (inc. tax):</span>
          <span className="summary-value total-value">${total.toFixed(2)}</span>
        </div>
      </div>

      <PaymentButtons onPayment={onPayment} disabled={cart.length === 0} />
    </div>
  )
}

export default CartPanel

