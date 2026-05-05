import React, { createContext, useEffect, useState, useContext } from 'react'
import AuthContext from './AuthContext'

const CartContext = createContext()

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem('cart')
      return raw ? JSON.parse(raw) : []
    } catch (e) {
      return []
    }
  })
  const { token } = useContext(AuthContext)

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (product, qty) => {
    setCart(prev => {
      const found = prev.find(i => i.product._id === product._id)
      if (found) return prev.map(i => i.product._id === product._id ? { ...i, quantity: i.quantity + qty } : i)
      return [...prev, { product, quantity: qty }]
    })
  }

  const removeFromCart = (productId) => setCart(prev => prev.filter(i => i.product._id !== productId))
  const updateQuantity = (productId, qty) => setCart(prev => prev.map(i => i.product._id === productId ? { ...i, quantity: qty } : i))
  const clearCart = () => setCart([])
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)
  const cartTotal = cart.reduce((s, i) => s + i.quantity * i.product.price, 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal, token }}>
      {children}
    </CartContext.Provider>
  )
}

export default CartContext
