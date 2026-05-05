import React, { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly=false }) {
  const { token, user } = useContext(AuthContext)
  if (!token) return <Navigate to="/login" />
  if (adminOnly && user && user.role !== 'admin') return <Navigate to="/" />
  return children
}
