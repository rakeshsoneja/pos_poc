import React from 'react'
import './CartItem.css'

function CartItem({ item, onUpdateQuantity, onRemove }) {
  const subtotal = item.price * item.quantity

  return (
    <div className="cart-item">
      <div className="cart-item-image">
        <img
          src={item.imageUrl || 'https://via.placeholder.com/80?text=Product'}
          alt={item.name}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/80?text=Product'
          }}
        />
      </div>
      <div className="cart-item-details">
        <h4 className="cart-item-name">{item.name}</h4>
        <p className="cart-item-price">${item.price.toFixed(2)} each</p>
        <div className="cart-item-controls">
          <button
            className="quantity-btn"
            onClick={() => onUpdateQuantity(item.productId, -1)}
          >
            −
          </button>
          <span className="quantity-value">{item.quantity}</span>
          <button
            className="quantity-btn"
            onClick={() => onUpdateQuantity(item.productId, 1)}
          >
            +
          </button>
        </div>
      </div>
      <div className="cart-item-subtotal">
        <p className="subtotal-amount">${subtotal.toFixed(2)}</p>
        <button
          className="remove-btn"
          onClick={() => onRemove(item.productId)}
          title="Remove item"
        >
          ×
        </button>
      </div>
    </div>
  )
}

export default CartItem

