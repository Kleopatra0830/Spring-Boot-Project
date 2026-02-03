import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrder } from '../api/orders'
import '../App.css'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    getOrder(id)
      .then((data) => {
        if (!cancelled) setOrder(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Order not found')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [id])

  if (loading) return <p className="page-title">Loading order…</p>
  if (error || !order) return <p className="error-msg">{error || 'Order not found'}</p>

  return (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/orders">← Back to orders</Link>
      </div>
      <h1 className="page-title">{order.orderNumber}</h1>

      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <span className={`status-badge status-${order.status}`}>{order.status}</span>
          <span style={{ color: 'var(--text-muted)' }}>Customer: {order.customerId}</span>
          {order.shippingAddress && <span style={{ color: 'var(--text-muted)' }}>Ship to: {order.shippingAddress}</span>}
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <strong>Total: ${Number(order.totalAmount).toFixed(2)}</strong>
        </div>
        {order.notes && <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Notes: {order.notes}</p>}
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>
          Created: {order.createdAt ? new Date(order.createdAt).toLocaleString() : '—'}
          {order.updatedAt && ` · Updated: ${new Date(order.updatedAt).toLocaleString()}`}
        </p>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', margin: '0 0 1rem' }}>Items</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Product</th>
              <th style={{ padding: '0.5rem 0' }}>Qty</th>
              <th style={{ padding: '0.5rem 0' }}>Unit price</th>
              <th style={{ padding: '0.5rem 0' }}>Line total</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.5rem 0' }}>{item.productName} ({item.productId})</td>
                <td style={{ padding: '0.5rem 0' }}>{item.quantity}</td>
                <td style={{ padding: '0.5rem 0' }}>${Number(item.unitPrice).toFixed(2)}</td>
                <td style={{ padding: '0.5rem 0' }}>${Number(item.lineTotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
