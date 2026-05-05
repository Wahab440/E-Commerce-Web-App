import React, { useEffect, useState, useContext } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import AuthContext from '../context/AuthContext'
import ErrorMessage from '../components/ErrorMessage'

export default function AdminProductForm(){
  const { id } = useParams()
  const editMode = Boolean(id)
  const { token } = useContext(AuthContext)
  const [form, setForm] = useState({ name:'', description:'', price:0, category:'', imageUrl:'', stock:0, rating:0 })
  const [error, setError] = useState('')
  const nav = useNavigate()

  useEffect(()=>{
    if (!editMode) return
    const fetch = async ()=>{
      try{ const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products/${id}`); setForm(res.data.product) }catch(err){ setError(err.response?.data?.message||'Failed') }
    }
    fetch()
  },[id])

  const submit = async (e)=>{
    e.preventDefault(); setError('')
    try{
      if (form.price < 0 || form.stock < 0 || form.rating < 0 || form.rating > 5) return setError('Validation failed')
      if (editMode) await axios.put(`${import.meta.env.VITE_API_URL}/api/products/${id}`, form, { headers: { Authorization: `Bearer ${token}` } })
      else await axios.post(`${import.meta.env.VITE_API_URL}/api/products`, form, { headers: { Authorization: `Bearer ${token}` } })
      nav('/admin')
    }catch(err){ setError(err.response?.data?.message || 'Save failed') }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="glass-panel rounded-[2rem] p-6 shadow-soft sm:p-8">
        <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Product editor</span>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">{editMode? 'Edit product' : 'Create product'}</h2>
        <p className="mt-2 text-sm text-slate-500">Manage product content, stock, and presentation from one focused form.</p>
      </div>
      {error && <ErrorMessage message={error} />}
      <form onSubmit={submit} className="glass-panel grid gap-4 rounded-[2rem] p-6 shadow-soft sm:grid-cols-2 sm:p-8">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
          <input value={form.name} onChange={e=>setForm({...form, name: e.target.value})} placeholder="Name" className="form-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
          <textarea value={form.description} onChange={e=>setForm({...form, description: e.target.value})} placeholder="Description" rows="5" className="form-input" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Price</label>
          <input type="number" value={form.price} onChange={e=>setForm({...form, price: Number(e.target.value)})} placeholder="Price" className="form-input" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
          <input value={form.category} onChange={e=>setForm({...form, category: e.target.value})} placeholder="Category" className="form-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">Image URL</label>
          <input value={form.imageUrl} onChange={e=>setForm({...form, imageUrl: e.target.value})} placeholder="Image URL" className="form-input" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Stock</label>
          <input type="number" value={form.stock} onChange={e=>setForm({...form, stock: Number(e.target.value)})} placeholder="Stock" className="form-input" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Rating</label>
          <input type="number" value={form.rating} onChange={e=>setForm({...form, rating: Number(e.target.value)})} placeholder="Rating" className="form-input" />
        </div>
        <div className="sm:col-span-2 flex gap-3 pt-2">
          <button className="btn-primary h-12 px-6">Save</button>
          <button type="button" onClick={()=>nav('/admin')} className="btn-secondary h-12 px-6">Cancel</button>
        </div>
      </form>
    </div>
  )
}
