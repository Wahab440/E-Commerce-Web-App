import React, { useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CartContext from '../context/CartContext'
import AuthContext from '../context/AuthContext'

export default function Navbar() {
  const { cartCount } = useContext(CartContext)
  const { user, logout } = useContext(AuthContext)
  const [q, setQ] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [orderUpdateCount, setOrderUpdateCount] = useState(() => Number(localStorage.getItem('order-updates-count') || '0'))
  const navigate = useNavigate()

  useEffect(() => {
    const syncOrderUpdates = () => {
      setOrderUpdateCount(Number(localStorage.getItem('order-updates-count') || '0'))
    }

    window.addEventListener('order-updates', syncOrderUpdates)
    window.addEventListener('storage', syncOrderUpdates)
    return () => {
      window.removeEventListener('order-updates', syncOrderUpdates)
      window.removeEventListener('storage', syncOrderUpdates)
    }
  }, [])

  const submit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q) params.set('search', q)
    navigate(`/?${params.toString()}`)
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-white/70 bg-white/72 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 rounded-[1.1rem] bg-slate-950 px-4 py-2.5 text-white shadow-soft transition hover:bg-slate-800">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-bold ring-1 ring-white/10">A</span>
          <span className="text-sm font-semibold tracking-wide">Aurora Store</span>
        </Link>

        <form onSubmit={submit} className="flex flex-1 items-center">
          <div className={`relative transition-all duration-300 ease-out ${searchFocused || q ? 'w-full' : 'w-12'}`}>
            <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-opacity duration-200 opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35m1.9-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={q}
              onChange={e=>setQ(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => {
                if (!q) setSearchFocused(false)
              }}
              placeholder=""
              aria-label="Search products"
              className={`h-14 w-full rounded-[1.1rem] border border-slate-200 bg-white/95 text-sm shadow-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 ${searchFocused || q ? 'pl-12 pr-32 text-slate-900 caret-slate-900' : 'cursor-pointer pl-12 pr-4 text-transparent caret-transparent'}`}
            />
            {(searchFocused || q) && (
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700">
              Search
              </button>
            )}
          </div>
        </form>

        <div className="flex items-center gap-3">
          <Link to="/cart" className="relative inline-flex items-center gap-2 rounded-[1rem] border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4"/></svg>
            <span>Cart</span>
            {cartCount > 0 && <span className="ml-1 inline-flex min-w-6 items-center justify-center rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">{cartCount}</span>}
          </Link>
          {user ? (
            <div className="flex items-center gap-2 rounded-[1.1rem] border border-slate-200 bg-white px-3 py-2 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-sm font-bold text-white shadow-inner">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-slate-900">{user.name}</div>
                <div className="text-xs text-slate-500">{user.role}</div>
              </div>
              <Link to="/orders" className="relative rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100">
                Order History
                {orderUpdateCount > 0 && (
                  <span className="absolute -right-2 -top-2 inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow">
                    {orderUpdateCount}
                  </span>
                )}
              </Link>
              {user.role === 'admin' && <Link to="/admin" className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">Admin</Link>}
              <button onClick={() => logout()} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200">Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
