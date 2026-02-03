import { Routes, Route, Link, useLocation } from 'react-router-dom'
import PlaceOrder from './pages/PlaceOrder'
import CustomerOrders from './pages/CustomerOrders'
import OrderDetail from './pages/OrderDetail'
import './App.css'

function Nav() {
  const loc = useLocation()
  const is = (path) => loc.pathname === path || loc.pathname.startsWith(path + '/')
  return (
    <nav className="nav">
      <Link to="/" className="nav-logo">Async Orders</Link>
      <div className="nav-links">
        <Link to="/" className={is('/') && !loc.pathname.slice(1) ? 'active' : ''}>Place order</Link>
        <Link to="/orders" className={is('/orders') ? 'active' : ''}>Orders by customer</Link>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <div className="app">
      <Nav />
      <main className="main">
        <Routes>
          <Route path="/" element={<PlaceOrder />} />
          <Route path="/orders" element={<CustomerOrders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
        </Routes>
      </main>
    </div>
  )
}
