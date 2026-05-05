import React, { createContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const restore = async () => {
      if (!token) return
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        setUser(res.data.user)
      } catch (err) {
        console.error('Session restore failed', err.response?.data || err.message)
        // Clear invalid token
        setToken(null)
        localStorage.removeItem('token')
      }
    }
    restore()
  }, [token])

  const login = (newToken) => {
    setToken(newToken)
    localStorage.setItem('token', newToken)
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
  }

  return <AuthContext.Provider value={{ token, user, setUser, login, logout }}>{children}</AuthContext.Provider>
}

export default AuthContext
