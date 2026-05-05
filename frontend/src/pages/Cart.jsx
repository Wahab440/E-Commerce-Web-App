import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import CartContext from '../context/CartContext'
import AuthContext from '../context/AuthContext'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage'

const PAYMENT_METHODS = [
  { value: 'cod', label: 'Cash on Delivery (COD)' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'easypaisa', label: 'Easypaisa' },
  { value: 'jazzcash', label: 'JazzCash' },
]

const PAYMENT_BUTTON_TEXT = {
  cod: 'Place Order (Pay on Delivery)',
  card: 'Pay Now & Place Order',
  easypaisa: 'Pay via Easypaisa',
  jazzcash: 'Pay via JazzCash',
}

const methodLabel = {
  cod: 'Cash on Delivery',
  card: 'Credit / Debit Card',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
}

export default function Cart(){
  const { cart, updateQuantity, removeFromCart, cartTotal, clearCart } = useContext(CartContext)
  const { token } = useContext(AuthContext)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const navigate = useNavigate()
  const redirectTimer = useRef(null)

  const items = useMemo(() => cart.map(i => ({ product: i.product._id, quantity: i.quantity, price: i.product.price })), [cart])

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current)
    }
  }, [])

  const paymentFormValid = () => {
    const digitsOnlyCard = cardNumber.replace(/\s+/g, '')
    const cardPattern = /^\d{16}$/
    const expiryPattern = /^(0[1-9]|1[0-2])\/[0-9]{2}$/
    const cvvPattern = /^\d{3}$/
    const mobilePattern = /^03\d{2}-\d{7}$/

    if (paymentMethod === 'card') {
      if (!cardPattern.test(digitsOnlyCard)) return 'Card number must be 16 digits.'
      if (!expiryPattern.test(expiry)) return 'Expiry must be in MM/YY format.'
      if (!cvvPattern.test(cvv)) return 'CVV must be 3 digits.'
    }

    if ((paymentMethod === 'easypaisa' || paymentMethod === 'jazzcash') && !mobilePattern.test(mobileNumber)) {
      return 'Mobile number must be in 03XX-XXXXXXX format.'
    }

    return ''
  }

  const finalizeOrder = () => {
    if (redirectTimer.current) clearTimeout(redirectTimer.current)
    clearCart()
    navigate('/orders')
  }

  const openConfirmation = (order) => {
    const digitalPayment = paymentMethod !== 'cod'
    setConfirmation({
      orderId: order._id,
      paymentMethod,
      total: order.total,
      transactionId: order.payment?.transactionId || '',
      digitalPayment,
    })

    if (redirectTimer.current) clearTimeout(redirectTimer.current)
    redirectTimer.current = setTimeout(() => finalizeOrder(), 3000)
  }

  const placeOrder = async ()=>{
    if (!token) return navigate('/login')
    setError('')

    if (cart.length === 0) {
      setError('Your cart is empty.')
      return
    }

    const validationError = paymentFormValid()
    if (validationError) {
      setError(validationError)
      return
    }

    try{
      setSubmitting(true)
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/orders`,
        { items, payment: { method: paymentMethod } },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      openConfirmation(res.data.order)
    }catch(err){
      setError(err.response?.data?.message || 'Order failed')
    }finally{
      setSubmitting(false)
    }
  }

  const buttonText = PAYMENT_BUTTON_TEXT[paymentMethod] || PAYMENT_BUTTON_TEXT.cod

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Cart</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Review your order</h2>
            <p className="mt-2 text-sm text-slate-500">Adjust quantities and choose how you want to pay before checkout.</p>
          </div>
          <div className="rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-soft">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-300">Grand total</div>
            <div className="mt-1 text-2xl font-bold">${cartTotal.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {cart.length===0 ? <div className="glass-panel rounded-3xl p-6 text-slate-600 shadow-soft">Your cart is empty</div> : (
        <div className="grid gap-4">
          {cart.map(i=> (
            <div key={i.product._id} className="glass-panel flex flex-col gap-4 rounded-3xl p-4 shadow-soft sm:flex-row sm:items-center">
              <img src={i.product.imageUrl||'https://placehold.co/80x80'} alt="" className="h-24 w-24 rounded-2xl object-cover" />
              <div className="flex-1">
                <div className="text-lg font-semibold text-slate-900">{i.product.name}</div>
                <div className="mt-1 text-sm text-slate-500">Unit price ${i.product.price.toFixed(2)}</div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button onClick={()=>updateQuantity(i.product._id, Math.max(1, i.quantity-1))} className="btn-secondary h-10 w-10 px-0">−</button>
                  <div className="min-w-12 rounded-xl bg-slate-50 px-4 py-2 text-center text-sm font-semibold text-slate-900">{i.quantity}</div>
                  <button onClick={()=>updateQuantity(i.product._id, i.quantity+1)} className="btn-secondary h-10 w-10 px-0">+</button>
                  <button onClick={()=>removeFromCart(i.product._id)} className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">Remove</button>
                </div>
              </div>
              <div className="text-right sm:min-w-32">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Subtotal</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">${(i.quantity * i.product.price).toFixed(2)}</div>
              </div>
            </div>
          ))}

          <div className="glass-panel rounded-3xl p-5 shadow-soft">
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Payment Method</div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {PAYMENT_METHODS.map(method => (
                <label key={method.value} className={`cursor-pointer rounded-2xl border p-4 transition ${paymentMethod === method.value ? 'border-blue-500 bg-blue-50/70' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                    />
                    <div>
                      <div className="font-semibold text-slate-900">{method.label}</div>
                      <div className="text-sm text-slate-500">{method.value === 'cod' ? 'Pay when the order is delivered.' : 'Instant processing for digital checkout.'}</div>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="mt-5 grid gap-4 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700">Card Number</label>
                  <input
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Expiry MM/YY</label>
                  <input
                    value={expiry}
                    onChange={e => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">CVV</label>
                  <input
                    type="password"
                    value={cvv}
                    onChange={e => setCvv(e.target.value)}
                    placeholder="123"
                    className="form-input"
                  />
                </div>
              </div>
            )}

            {(paymentMethod === 'easypaisa' || paymentMethod === 'jazzcash') && (
              <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
                <label className="mb-1 block text-sm font-medium text-slate-700">Mobile Number</label>
                <input
                  value={mobileNumber}
                  onChange={e => setMobileNumber(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="form-input max-w-md"
                />
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button onClick={placeOrder} disabled={submitting} className="btn-primary h-12 px-6 bg-emerald-600 hover:bg-emerald-500">
                {submitting ? 'Processing...' : buttonText}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-[2rem] p-6 text-center shadow-soft sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">✓</div>
            <h3 className="mt-5 text-2xl font-black text-slate-900">
              {confirmation.digitalPayment ? 'Payment Successful!' : 'Order Placed Successfully!'}
            </h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div><span className="font-semibold text-slate-900">Order #</span>{confirmation.orderId.slice(-6)}</div>
              <div>
                <span className="font-semibold text-slate-900">Payment:</span>{' '}
                {confirmation.digitalPayment ? methodLabel[confirmation.paymentMethod] : 'Cash on Delivery'}
              </div>
              {confirmation.digitalPayment ? (
                <>
                  <div><span className="font-semibold text-slate-900">Amount Paid:</span> ${confirmation.total.toFixed(2)}</div>
                  <div><span className="font-semibold text-slate-900">Transaction ID:</span> {confirmation.transactionId || 'TXN-PENDING'}</div>
                </>
              ) : null}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button onClick={finalizeOrder} className="btn-primary h-12 px-6">Go to My Orders</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}