import React, { useState, useContext } from 'react'
import axios from 'axios'
import AuthContext from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useContext(AuthContext)
  const nav = useNavigate()

  const submit = async (e)=>{
    e.preventDefault(); setError(''); setLoading(true)
    try{
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, { email, password })
      login(res.data.token)
      nav('/')
    }catch(err){ setError(err.response?.data?.message || 'Login failed') } finally { setLoading(false) }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="glass-panel rounded-[2rem] p-8 shadow-soft">
        <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Welcome back</span>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900">Sign in to continue shopping</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">Access your orders, manage your cart, and continue where you left off with a secure login.</p>
        {error && <div className="mt-5"><ErrorMessage message={error} /></div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="form-input" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="form-input" />
          </div>
          <button disabled={loading} className="btn-primary w-full h-12">
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </section>

      <aside className="glass-panel rounded-[2rem] p-8 shadow-soft">
        <div className="rounded-[1.5rem] bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 p-6 text-white shadow-soft">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-300">Premium experience</div>
          <h3 className="mt-4 text-2xl font-bold">Fast checkout, clear inventory, modern cart flow.</h3>
          <ul className="mt-6 space-y-3 text-sm text-slate-200">
            <li>• Live product search and category filtering</li>
            <li>• JWT-based auth with protected pages</li>
            <li>• Admin product and order management</li>
          </ul>
        </div>
      </aside>
      {loading && <LoadingSpinner label="Signing in" fullScreen />}
    </div>
  )
}
