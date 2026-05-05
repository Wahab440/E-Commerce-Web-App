import React from 'react'
import { useNavigate } from 'react-router-dom'
import StarRating from './StarRating'

export default function ProductCard({ product }) {
  const nav = useNavigate()
  return (
    <div onClick={() => nav(`/products/${product._id}`)} className="group glass-panel overflow-hidden rounded-[2rem] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_60px_rgba(15,23,42,0.14)] cursor-pointer">
      <div className="relative">
        <img src={product.imageUrl || 'https://placehold.co/400x300'} alt={product.name} className="h-60 w-full object-cover transition duration-300 group-hover:scale-105" />
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-white/80">{product.category}</div>
        {product.stock === 0 && <div className="absolute right-4 top-4 rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">Out of stock</div>}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/65 to-transparent" />
      </div>
      <div className="space-y-4 p-5">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Product</span>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${product.stock === 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {product.stock === 0 ? 'Sold out' : 'In stock'}
            </span>
          </div>
          <h3 className="truncate-2 text-lg font-bold leading-7 text-slate-950">{product.name}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500 truncate-2">{product.description}</p>
        </div>
        <div className="flex items-end justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3">
          <div>
            <div className="text-2xl font-black text-slate-950">${product.price.toFixed(2)}</div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Premium selection</div>
          </div>
          <div className="text-right">
            <StarRating rating={product.rating} />
            <div className={`mt-1 text-xs font-semibold ${product.stock===0? 'text-rose-600':'text-emerald-600'}`}>{product.stock===0? 'Unavailable' : `${product.stock} left`}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
