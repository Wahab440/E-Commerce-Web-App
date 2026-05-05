import React, { useEffect, useState } from 'react'
import axios from 'axios'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import { useSearchParams } from 'react-router-dom'

export default function Home(){
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const search = searchParams.get('search') || ''

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')
      const q = {}
      if (search) q.search = search
      if (category) q.category = category
      const url = new URL(`${import.meta.env.VITE_API_URL}/api/products`)
      Object.entries(q).forEach(([k,v])=>url.searchParams.set(k,v))
      const res = await axios.get(url.toString())
      setProducts(res.data.products)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products')
    } finally { setLoading(false) }
  }

  useEffect(()=>{ fetchProducts() }, [searchParams, category])

  return (
    <div className="space-y-6">
      <section className="glass-panel overflow-hidden rounded-[2.2rem] shadow-soft">
        <div className="grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative overflow-hidden px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.18),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.16),_transparent_25%)]" />
            <div className="relative space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-soft">
                Featured marketplace
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <div className="space-y-4">
                <h1 className="max-w-xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">Discover a cleaner, faster shopping experience.</h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">Browse curated products with smart filters, quick search, live stock indicators, and a polished cart flow designed for a more premium storefront feel.</p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-semibold text-slate-700">
                <span className="rounded-full bg-white/90 px-4 py-2 shadow-sm ring-1 ring-slate-200/70">Secure checkout</span>
                <span className="rounded-full bg-white/90 px-4 py-2 shadow-sm ring-1 ring-slate-200/70">Fast search</span>
                <span className="rounded-full bg-white/90 px-4 py-2 shadow-sm ring-1 ring-slate-200/70">Admin tools</span>
                <span className="rounded-full bg-white/90 px-4 py-2 shadow-sm ring-1 ring-slate-200/70">Live updates</span>
              </div>
            </div>
          </div>
          <div className="grid gap-4 bg-slate-950/95 p-6 text-white sm:grid-cols-3 lg:grid-cols-1 lg:p-8">
            <div className="rounded-[1.8rem] border border-white/10 bg-white/8 px-5 py-5 shadow-soft">
              <div className="text-xs uppercase tracking-[0.25em] text-slate-300">Storefront</div>
              <div className="mt-2 text-4xl font-black">10+</div>
              <div className="mt-1 text-sm text-slate-300">sample products seeded</div>
            </div>
            <div className="rounded-[1.8rem] border border-white/10 bg-white px-5 py-5 text-slate-950 shadow-soft">
              <div className="text-xs uppercase tracking-[0.25em] text-slate-500">Inventory highlights</div>
              <div className="mt-2 text-4xl font-black">Live</div>
              <div className="mt-1 text-sm text-slate-500">stock and rating badges</div>
            </div>
            <div className="rounded-[1.8rem] border border-white/10 bg-gradient-to-br from-blue-600 to-cyan-500 px-5 py-5 shadow-soft">
              <div className="text-xs uppercase tracking-[0.25em] text-white/80">Performance</div>
              <div className="mt-2 text-4xl font-black text-white">Modern</div>
              <div className="mt-1 text-sm text-white/80">React + Tailwind stack</div>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-[2rem] p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Browse products</h2>
            <p className="mt-1 text-sm text-slate-500">Use the search bar in the header or refine by category below.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-56">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-widest text-slate-500">Category</label>
              <select value={category} onChange={e=>setCategory(e.target.value)} className="form-select">
                <option value="">All categories</option>
                <option>Electronics</option>
                <option>Clothing</option>
                <option>Books</option>
                <option>Home</option>
                <option>Sports</option>
              </select>
            </div>
            <button onClick={()=>setSearchParams(search ? { search, category } : (category ? { category } : {}))} className="btn-primary h-[46px]">
              Apply filters
            </button>
          </div>
        </div>
      </section>

      {loading && <LoadingSpinner label="Loading storefront" fullScreen />}
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {products.map(p=> <ProductCard key={p._id} product={p} />)}
      </div>
    </div>
  )
}
