import React, { useState, useContext } from 'react'
import axios from 'axios'
import AuthContext from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Register(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useContext(AuthContext)
  const nav = useNavigate()

  const submit = async (e)=>{
    e.preventDefault()
    setError('')
    if (!name || !email || !password) return setError('All fields required')
    if (!/.+@.+\..+/.test(email)) return setError('Invalid email')
    if (password.length < 6) return setError('Password must be at least 6 chars')
    if (password !== confirm) return setError('Passwords do not match')
    setLoading(true)
    try{
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, { name, email, password })
      login(res.data.token)
      nav('/')
    }catch(err){ setError(err.response?.data?.message || 'Registration failed') } finally { setLoading(false) }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="glass-panel rounded-[2rem] p-8 shadow-soft">
        <div className="rounded-[1.5rem] bg-white p-6 shadow-soft">
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Create account</div>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Join the storefront in a minute.</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Register to save your cart, track your orders, and access the full shopping experience.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="text-sm font-semibold text-slate-900">Secure auth</div>
              <div className="text-sm text-slate-500">bcrypt + JWT</div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="text-sm font-semibold text-slate-900">Protected routes</div>
              <div className="text-sm text-slate-500">Orders and admin</div>
            </div>
          </div>
        </div>
      </aside>

      <section className="glass-panel rounded-[2rem] p-8 shadow-soft">
        <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Get started</span>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900">Create your account</h2>
        {error && <div className="mt-5"><ErrorMessage message={error} /></div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="form-input" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="form-input" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimum 6 characters" className="form-input" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Confirm password</label>
              <input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Repeat password" className="form-input" />
            </div>
          </div>
          <button disabled={loading} className="btn-primary w-full h-12">
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
      </section>
      {loading && <LoadingSpinner label="Creating account" fullScreen />}
    </div>
  )
}
