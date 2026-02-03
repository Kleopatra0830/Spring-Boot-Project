import { useState } from 'react'
import { Link } from 'react-router-dom'
import { placeOrder } from '../api/orders'
import '../App.css'

const emptyItem = { productId: '', productName: '', quantity: 1, unitPrice: '' }

export default function PlaceOrder() {
  const [customerId, setCustomerId] = useState('cust-001')
  const [shippingAddress, setShippingAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([{ ...emptyItem }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [created, setCreated] = useState(null)

  const addItem = () => setItems((prev) => [...prev, { ...emptyItem }])

  const updateItem = (index, field, value) => {
    setItems((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      if (field === 'quantity' || field === 'unitPrice') {
        const q = Number(next[index].quantity) || 0
        const p = Number(next[index].unitPrice) || 0
        next[index].lineTotal = (q * p).toFixed(2)
      }
      return next
    })
  }

  const removeItem = (index) => {
    if (items.length <= 1) return
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setCreated(null)
    const payload = {
      customerId: customerId.trim(),
      shippingAddress: shippingAddress.trim() || undefined,
      notes: notes.trim() || undefined,
      items: items
        .filter((i) => i.productId?.trim() && i.productName?.trim() && Number(i.quantity) >= 1 && Number(i.unitPrice) >= 0)
        .map((i) => ({
          productId: i.productId.trim(),
          productName: i.productName.trim(),
          quantity: Number(i.quantity) || 1,
          unitPrice: Number(i.unitPrice) || 0,
        })),
    }
    if (payload.items.length === 0) {
      setError('Add at least one item with product ID, name, quantity ≥ 1, and unit price.')
      return
    }
    setLoading(true)
    try {
      const order = await placeOrder(payload)
      setCreated(order)
      setItems([{ ...emptyItem }])
      setNotes('')
    } catch (err) {
      setError(err.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="page-title">Place order</h1>

      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label>Customer ID</label>
          <input
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            placeholder="e.g. cust-001"
            required
          />
        </div>
        <div className="form-group">
          <label>Shipping address (optional)</label>
          <input
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="123 Main St"
          />
        </div>
        <div className="form-group">
          <label>Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Order notes"
            rows={2}
          />
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label style={{ marginBottom: 0 }}>Items</label>
            <button type="button" className="btn btn-secondary" onClick={addItem}>
              + Add item
            </button>
          </div>
          {items.map((item, index) => (
            <div key={index} className="card" style={{ padding: '1rem', marginBottom: '0.75rem', background: 'var(--bg)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.75rem', alignItems: 'end' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Product ID</label>
                  <input
                    value={item.productId}
                    onChange={(e) => updateItem(index, 'productId', e.target.value)}
                    placeholder="P1"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Product name</label>
                  <input
                    value={item.productName}
                    onChange={(e) => updateItem(index, 'productName', e.target.value)}
                    placeholder="Widget"
                  />
                </div>
                <button type="button" className="btn btn-secondary" onClick={() => removeItem(index)} disabled={items.length <= 1}>
                  Remove
                </button>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Unit price</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                  />
                </div>
                <div />
              </div>
            </div>
          ))}
        </div>

        {error && <p className="error-msg">{error}</p>}
        {created && (
          <p className="success-msg">
            Order created: <Link to={`/orders/${created.id}`}>{created.orderNumber}</Link> (status: {created.status})
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Placing…' : 'Place order'}
        </button>
      </form>
    </>
  )
}
