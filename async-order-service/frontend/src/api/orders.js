const API_BASE = '/api/orders';

export async function placeOrder(order) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to place order: ${res.status}`);
  }
  return res.json();
}

export async function getOrder(id) {
  const res = await fetch(`${API_BASE}/${id}`);
  if (!res.ok) throw new Error('Order not found');
  return res.json();
}

export async function getOrdersByCustomer(customerId) {
  const res = await fetch(`${API_BASE}/customer/${encodeURIComponent(customerId)}`);
  if (!res.ok) throw new Error('Failed to load orders');
  return res.json();
}

export async function getOrderByNumber(orderNumber) {
  const res = await fetch(`${API_BASE}/number/${encodeURIComponent(orderNumber)}`);
  if (!res.ok) throw new Error('Order not found');
  return res.json();
}
