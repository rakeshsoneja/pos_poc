import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './TransactionEnquiry.css'

const API_BASE = '/api'

function TransactionEnquiry({ onBack }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await axios.get(`${API_BASE}/transactions`)
      setTransactions(res.data)
    } catch (error) {
      console.error('Error fetching transactions:', error)
      setError('Failed to load transactions. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const parseItems = (itemsJSON) => {
    try {
      return JSON.parse(itemsJSON)
    } catch {
      return []
    }
  }

  const openModal = (transaction) => {
    setSelectedTransaction(transaction)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedTransaction(null)
  }

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return dateString
    }
  }

  return (
    <div className="transaction-enquiry">
      <div className="transaction-controls">
        <button className="refresh-btn" onClick={fetchTransactions} title="Refresh">
          🔄
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchTransactions} className="retry-btn">Retry</button>
        </div>
      )}

      <div className="transaction-content">
        {loading ? (
          <div className="loading-state">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <p>No transactions found</p>
          </div>
        ) : (
          <>
            <div className="transaction-table-container">
              <table className="transaction-table">
                <thead>
                  <tr className="table-header">
                    <th>Transaction Date</th>
                    <th>Transaction Number</th>
                    <th>Total Sale Value</th>
                    <th>Customer Name</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr 
                      key={transaction.id}
                      className="table-row"
                      onClick={() => openModal(transaction)}
                    >
                      <td>{formatDate(transaction.createdAt)}</td>
                      <td>{transaction.transactionNo}</td>
                      <td className="total-value-cell">
                        ${transaction.total.toFixed(2)}
                      </td>
                      <td>{transaction.customerName || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal for Transaction Details */}
            {isModalOpen && selectedTransaction && (
              <div className="modal-overlay" onClick={closeModal}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>Transaction Details</h2>
                    <button className="modal-close-btn" onClick={closeModal}>×</button>
                  </div>
                  <div className="modal-body">
                    <div className="transaction-info-header">
                      <div className="info-item">
                        <span className="info-label">Transaction #:</span>
                        <span className="info-value">{selectedTransaction.transactionNo}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Date:</span>
                        <span className="info-value">{formatDate(selectedTransaction.createdAt)}</span>
                      </div>
                      {selectedTransaction.customerName && (
                        <div className="info-item">
                          <span className="info-label">Customer:</span>
                          <span className="info-value">{selectedTransaction.customerName}</span>
                        </div>
                      )}
                    </div>

                    <div className="modal-details-section">
                      <h3>Items</h3>
                      <div className="items-list">
                        {parseItems(selectedTransaction.items).map((item, index) => (
                          <div key={index} className="item-row">
                            <span className="item-name">{item.name}</span>
                            <span className="item-qty">Qty: {item.quantity}</span>
                            <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="modal-details-section">
                      <h3>Summary</h3>
                      <div className="summary-list">
                        <div className="summary-row">
                          <span className="summary-label">Subtotal:</span>
                          <span className="summary-value">${selectedTransaction.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                          <span className="summary-label">Tax:</span>
                          <span className="summary-value">${selectedTransaction.tax.toFixed(2)}</span>
                        </div>
                        <div className="summary-row total">
                          <span className="summary-label">Total:</span>
                          <span className="summary-value">${selectedTransaction.total.toFixed(2)}</span>
                        </div>
                        <div className="summary-row payment-method">
                          <span className="summary-label">Payment Method:</span>
                          <span className="summary-value">{selectedTransaction.paymentMethod}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default TransactionEnquiry

