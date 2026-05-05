import React, { useCallback, useEffect, useRef, useState, useContext } from 'react'
import axios from 'axios'
import AuthContext from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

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

const PAYMENT_STATUS_CLASSES = {
  unpaid: 'bg-rose-100 text-rose-800 ring-1 ring-rose-200',
  paid: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200',
  refunded: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
}

const PAYMENT_LABELS = {
  cod: 'Cash on Delivery',
  card: 'Card',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
}

export default function OrderHistory(){
  const { token } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const previousOrdersRef = useRef({})
  const lastChangedOrderIdRef = useRef('')

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders/my`, { headers: { Authorization: `Bearer ${token}` } })
      const nextOrders = res.data.orders || []
      const previousOrders = previousOrdersRef.current || {}
      const changedOrders = []

      for (const order of nextOrders) {
        const previousOrder = previousOrders[order._id]
        if (previousOrder && (previousOrder.status !== order.status || previousOrder.payment?.status !== order.payment?.status)) {
          changedOrders.push(order._id)
        }
      }

      previousOrdersRef.current = nextOrders.reduce((acc, order) => {
        acc[order._id] = {
          status: order.status,
          payment: {
            status: order.payment?.status,
          },
        }
        return acc
      }, {})

      if (changedOrders.length > 0) {
        lastChangedOrderIdRef.current = changedOrders[0]
        const currentCount = Number(localStorage.getItem('order-updates-count') || '0')
        localStorage.setItem('order-updates-count', String(currentCount + changedOrders.length))
        window.dispatchEvent(new Event('order-updates'))
        window.requestAnimationFrame(() => {
          const element = document.getElementById(`order-${changedOrders[0]}`)
          element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
      }

      setOrders(nextOrders)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchOrders()
    const intervalId = setInterval(fetchOrders, 10000)

    const handleFocus = () => fetchOrders()
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchOrders()
      }
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      clearInterval(intervalId)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [fetchOrders])

  useEffect(() => {
    localStorage.setItem('order-updates-count', '0')
    window.dispatchEvent(new Event('order-updates'))
    return () => {
      localStorage.setItem('order-updates-count', '0')
      window.dispatchEvent(new Event('order-updates'))
    }
  }, [])

  if (loading) return <LoadingSpinner label="Loading orders" fullScreen />
  if (error) return <ErrorMessage message={error} />

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] p-6 shadow-soft sm:p-8">
        <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Orders</span>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Your order history</h2>
        <p className="mt-2 text-sm text-slate-500">Track the status, payment state, and contents of each purchase. Orders show up here after checkout and update when the admin approves or fulfills them.</p>
      </div>

      {orders.length===0 ? <div className="glass-panel rounded-3xl p-6 text-slate-600 shadow-soft">No orders yet</div> : (
        <div className="space-y-4">
          {orders.map(o=> (
            <div key={o._id} id={`order-${o._id}`} className="glass-panel rounded-3xl p-5 shadow-soft">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Order #{o._id.slice(-6)}</div>
                <div className="text-sm text-slate-500">{new Date(o.createdAt).toLocaleString()}</div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASSES[o.status] || STATUS_CLASSES.pending}`}>{STATUS_LABELS[o.status] || o.status}</span>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${PAYMENT_STATUS_CLASSES[o.payment?.status] || PAYMENT_STATUS_CLASSES.unpaid}`}>{o.payment?.status ? o.payment.status.charAt(0).toUpperCase() + o.payment.status.slice(1) : 'Unpaid'}</span>
                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{PAYMENT_LABELS[o.payment?.method] || 'Cash on Delivery'}</span>
              </div>

              <div className="mt-4 space-y-3">
                {o.items.map(it=> (
                  <div key={it._id} className="flex items-center gap-3 rounded-2xl bg-white/70 p-3">
                    <img src={it.product?.imageUrl||'https://placehold.co/60x60'} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">{it.product?.name}</div>
                      <div className="text-sm text-slate-500">{it.quantity} × ${it.price.toFixed(2)}</div>
                    </div>
                    <div className="font-bold text-slate-900">${(it.quantity*it.price).toFixed(2)}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl bg-white/70 p-4 text-sm text-slate-600">
                <div><span className="font-semibold text-slate-900">Payment Method:</span> {PAYMENT_LABELS[o.payment?.method] || 'Cash on Delivery'}</div>
                <div className="mt-2"><span className="font-semibold text-slate-900">Payment Status:</span> <span className={`ml-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${PAYMENT_STATUS_CLASSES[o.payment?.status] || PAYMENT_STATUS_CLASSES.unpaid}`}>{o.payment?.status ? o.payment.status.charAt(0).toUpperCase() + o.payment.status.slice(1) : 'Unpaid'}</span></div>
                {o.payment?.status === 'paid' && o.payment?.paidAt && <div className="mt-2"><span className="font-semibold text-slate-900">Paid on:</span> {new Date(o.payment.paidAt).toLocaleString()}</div>}
              </div>

              {o.status === 'delivered' && (
                <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">✓ Order Complete</div>
              )}

              {o.status === 'cancelled' && (
                <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">Order Cancelled — contact support</div>
              )}

              <div className="mt-4 text-right text-lg font-black text-slate-900">Total: ${o.total.toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}