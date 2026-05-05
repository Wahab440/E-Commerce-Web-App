import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import StarRating from '../components/StarRating'
import CartContext from '../context/CartContext'

export default function ProductDetail(){
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { addToCart } = useContext(CartContext)
  const nav = useNavigate()

  useEffect(()=>{
    const fetch = async ()=>{
      try{ setLoading(true); const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products/${id}`); setProduct(res.data.product)}catch(err){setError(err.response?.data?.message||'Failed') }finally{setLoading(false)}
    }
    fetch()
  },[id])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} />
  if (!product) return null

  const add = ()=>{
    addToCart(product, qty)
    nav('/cart')
  }

  return (
    <div className="glass-panel overflow-hidden rounded-[2rem] shadow-soft lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      <div className="relative">
        <img src={product.imageUrl || 'https://placehold.co/600x400'} alt={product.name} className="h-full w-full object-cover min-h-[420px]" />
        {product.stock === 0 && <div className="absolute left-6 top-6 rounded-full bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white shadow-soft">Out of stock</div>}
      </div>
      <div className="p-6 sm:p-8 lg:p-10">
        <div className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{product.category}</div>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900">{product.name}</h2>
        <div className="mt-3 flex items-center gap-3">
          <StarRating rating={product.rating} />
          <span className="text-sm text-slate-500">{product.rating.toFixed(1)} average rating</span>
        </div>
        <div className="mt-5 text-4xl font-black text-slate-900">${product.price.toFixed(2)}</div>
        <p className="mt-5 text-sm leading-7 text-slate-600">{product.description}</p>
        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          <span className="font-semibold text-slate-900">Stock status:</span>{' '}
          {product.stock === 0 ? <span className="text-rose-600">Out of stock</span> : <span className="text-emerald-600">{product.stock} available</span>}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-slate-700">Qty</label>
          <input type="number" min="1" max={product.stock} value={qty} onChange={e=>setQty(Math.max(1, Math.min(product.stock, Number(e.target.value)||1)))} className="form-input w-28" />
          <button disabled={product.stock===0} onClick={add} className="btn-primary h-12 px-6">Add to Cart</button>
        </div>
      </div>
    </div>
  )
}
