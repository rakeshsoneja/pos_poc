import React from 'react'
import './PaymentButtons.css'

function PaymentButtons({ onPayment, disabled }) {
  return (
    <div className="payment-buttons">
      <button
        className="payment-btn payment-btn-pay"
        onClick={() => onPayment('Pay')}
        disabled={disabled}
      >
        <span className="payment-text">PAY</span>
      </button>
      <button
        className="payment-btn payment-btn-hold"
        onClick={() => onPayment('Hold')}
        disabled={disabled}
      >
        <span className="payment-text">HOLD/RECALL</span>
      </button>
    </div>
  )
}

export default PaymentButtons

