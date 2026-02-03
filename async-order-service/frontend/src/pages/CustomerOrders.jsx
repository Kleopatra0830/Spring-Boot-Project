import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getOrdersByCustomer } from '../api/orders'
import '../App.css'

export default function CustomerOrders() {
  const [customerId, setCustomerId] = useState('cust-001')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searched, setSearched] = useState(false)

  const fetchOrders = async () => {
    if (!customerId.trim()) return
    setError(null)
    setLoading(true)
    setSearched(true)
    try {
      const data = await getOrdersByCustomer(customerId.trim())
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Failed to load orders')
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (customerId.trim()) fetchOrders()
    else setSearched(false)
  }, [])

  return (
    <>
      <h1 className="page-title">Orders by customer</h1>

      <div className="card">
        <div className="form-group">
          <label>Customer ID</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              placeholder="e.g. cust-001"
              onKeyDown={(e) => e.key === 'Enter' && fetchOrders()}
            />
            <button type="button" className="btn btn-primary" onClick={fetchOrders} disabled={loading}>
              {loading ? 'Loading…' : 'Load orders'}
            </button>
          </div>
        </div>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {searched && !loading && (
        <div className="card">
          {orders.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No orders found for this customer.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {orders.map((order) => (
                <li
                  key={order.id}
                  style={{
                    padding: '0.75rem 0',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <Link to={`/orders/${order.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
                    <span style={{ fontWeight: 600 }}>{order.orderNumber}</span>
                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  </Link>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Total: ${Number(order.totalAmount).toFixed(2)} · {order.createdAt ? new Date(order.createdAt).toLocaleString() : ''}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  )
}
