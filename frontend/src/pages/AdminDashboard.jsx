import React, { useCallback, useEffect, useMemo, useState, useContext } from 'react'
import axios from 'axios'
import AuthContext from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import { useNavigate } from 'react-router-dom'

const STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered ✓',
  cancelled: 'Cancelled',
}

const STATUS_CLASSES = {
  pending: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
  processing: 'bg-blue-100 text-blue-800 ring-1 ring-blue-200',
  shipped: 'bg-violet-100 text-violet-800 ring-1 ring-violet-200',
  delivered: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 ring-1 ring-rose-200',
}

const PAYMENT_LABELS = {
  cod: 'COD',
  card: 'Card',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
}

const PAYMENT_STATUS_CLASSES = {
  unpaid: 'bg-rose-100 text-rose-800 ring-1 ring-rose-200',
  paid: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200',
  refunded: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
}

const ORDER_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminDashboard(){
  const { token } = useContext(AuthContext)
  const [activeTab, setActiveTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [error, setError] = useState('')
  const [ordersError, setOrdersError] = useState('')
  const [rowErrors, setRowErrors] = useState({})
  const [toast, setToast] = useState('')
  const nav = useNavigate()

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`)
      setProducts(res.data.products)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchOrders = useCallback(async () => {
    try {
      setOrdersLoading(true)
      setOrdersError('')
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders`, { headers: { Authorization: `Bearer ${token}` } })
      setOrders(res.data.orders)
    } catch (err) {
      setOrdersError(err.response?.data?.message || 'Failed to load orders')
    } finally {
      setOrdersLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    if (activeTab === 'orders' && orders.length === 0 && !ordersLoading) {
      fetchOrders()
    }
  }, [activeTab, fetchOrders, orders.length, ordersLoading])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const removeProduct = async (id) => {
    if (!confirm('Delete?')) return
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/products/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      setProducts(prev => prev.filter(product => product._id !== id))
      setToast('Product deleted')
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed')
    }
  }

  const updateOrder = async (orderId, payload) => {
    setRowErrors(prev => ({ ...prev, [orderId]: '' }))
    try {
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}`, payload, { headers: { Authorization: `Bearer ${token}` } })
      setOrders(prev => prev.map(order => (order._id === orderId ? res.data.order : order)))
      const updatedStatus = payload.status ? payload.status : (payload.paymentStatus === 'paid' ? 'paid' : 'updated')
      setToast(`Order #${orderId.slice(-6)} updated to ${updatedStatus}`)
    } catch (err) {
      setRowErrors(prev => ({ ...prev, [orderId]: err.response?.data?.message || 'Update failed' }))
    }
  }

  const orderItemsLabel = useCallback((order) => {
    return order.items
      .map(item => `${item.product?.name || 'Item'} x${item.quantity}`)
      .join(', ')
  }, [])

  const renderProducts = () => (
    <>
      <div className="glass-panel rounded-[2rem] p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Admin</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Dashboard</h2>
            <p className="mt-2 text-sm text-slate-500">Manage products, pricing, inventory, and order fulfillment from one place.</p>
          </div>
          <button onClick={()=>nav('/admin/product')} className="btn-primary h-12 px-5">New Product</button>
        </div>
      </div>
      {error && <ErrorMessage message={error} />}
      {loading ? <LoadingSpinner label="Loading products" fullScreen /> : (
        <div className="glass-panel overflow-x-auto rounded-[2rem] p-2 shadow-soft">
          <table className="w-full min-w-[900px] table-auto border-separate border-spacing-0">
            <thead className="sticky top-0 bg-white/90 backdrop-blur">
              <tr>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Image</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Name</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Category</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Price</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Stock</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Rating</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p=> (
                <tr key={p._id} className="hover:bg-slate-50/80">
                  <td className="border-b border-slate-100 p-4"><img src={p.imageUrl||'https://placehold.co/60x40'} alt="" className="h-16 w-24 rounded-2xl object-cover" /></td>
                  <td className="border-b border-slate-100 p-4 font-semibold text-slate-900">{p.name}</td>
                  <td className="border-b border-slate-100 p-4 text-slate-600">{p.category}</td>
                  <td className="border-b border-slate-100 p-4 font-semibold text-slate-900">${p.price.toFixed(2)}</td>
                  <td className="border-b border-slate-100 p-4 text-slate-600">{p.stock}</td>
                  <td className="border-b border-slate-100 p-4 text-slate-600">{p.rating}</td>
                  <td className="border-b border-slate-100 p-4">
                    <div className="flex items-center gap-2">
                      <button onClick={()=>nav(`/admin/product/${p._id}`)} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100">Edit</button>
                      <button onClick={()=>removeProduct(p._id)} className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )

  const renderOrders = () => (
    <>
      <div className="glass-panel rounded-[2rem] p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Admin</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Orders</h2>
            <p className="mt-2 text-sm text-slate-500">Review customer orders, update order status, and manage payment state.</p>
          </div>
          <button onClick={fetchOrders} className="btn-secondary h-12 px-5">Refresh Orders</button>
        </div>
      </div>
      {ordersError && <ErrorMessage message={ordersError} />}
      {ordersLoading ? <LoadingSpinner label="Loading orders" fullScreen /> : (
        <div className="glass-panel overflow-x-auto rounded-[2rem] p-2 shadow-soft">
          <table className="w-full min-w-[1200px] table-auto border-separate border-spacing-0">
            <thead className="sticky top-0 bg-white/90 backdrop-blur">
              <tr>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Order ID</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Customer</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Date</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Items</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Payment</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Total</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Status</th>
                <th className="border-b border-slate-200 p-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id} className="align-top hover:bg-slate-50/80">
                  <td className="border-b border-slate-100 p-4 font-semibold text-slate-900">{order._id.slice(-6)}</td>
                  <td className="border-b border-slate-100 p-4 text-slate-600">{order.user?.name}<div className="text-xs text-slate-400">{order.user?.email}</div></td>
                  <td className="border-b border-slate-100 p-4 text-slate-600">{new Date(order.createdAt).toLocaleString()}</td>
                  <td className="border-b border-slate-100 p-4 text-sm text-slate-600">{orderItemsLabel(order)}</td>
                  <td className="border-b border-slate-100 p-4">
                    <div className="flex flex-col gap-2">
                      <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${PAYMENT_STATUS_CLASSES[order.payment?.status] || PAYMENT_STATUS_CLASSES.unpaid}`}>{order.payment?.status ? order.payment.status.charAt(0).toUpperCase() + order.payment.status.slice(1) : 'Unpaid'}</span>
                      <span className="inline-flex w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{PAYMENT_LABELS[order.payment?.method] || order.payment?.method || 'COD'}</span>
                      {order.payment?.status === 'paid' && order.payment?.paidAt && <div className="text-xs text-slate-500">Paid on {new Date(order.payment.paidAt).toLocaleString()}</div>}
                      {order.payment?.status === 'unpaid' && (
                        <button
                          onClick={() => updateOrder(order._id, { paymentStatus: 'paid' })}
                          className="btn-secondary h-9 px-3 text-xs"
                        >
                          Mark as Paid
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="border-b border-slate-100 p-4 font-semibold text-slate-900">${order.total.toFixed(2)}</td>
                  <td className="border-b border-slate-100 p-4">
                    <div className="flex flex-col gap-2">
                      <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASSES[order.status] || STATUS_CLASSES.pending}`}>{STATUS_LABELS[order.status] || order.status}</span>
                      {rowErrors[order._id] && <span className="text-xs font-medium text-rose-600">{rowErrors[order._id]}</span>}
                    </div>
                  </td>
                  <td className="border-b border-slate-100 p-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrder(order._id, { status: e.target.value })}
                      className="form-select min-w-44"
                    >
                      {ORDER_OPTIONS.map(option => (
                        <option key={option} value={option}>{STATUS_LABELS[option]}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] p-4 shadow-soft sm:p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex rounded-2xl bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab('products')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${activeTab === 'products' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Products Tab
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${activeTab === 'orders' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Orders Tab
            </button>
          </div>
          {toast && <div className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-soft">{toast}</div>}
        </div>
      </div>

      {activeTab === 'products' ? renderProducts() : renderOrders()}
    </div>
  )
}