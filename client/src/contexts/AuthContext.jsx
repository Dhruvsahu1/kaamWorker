import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  // Set up axios defaults with base URL
  const API_BASE_URL = (import.meta?.env?.VITE_API_URL) || 'http://localhost:5000'
  
  useEffect(() => {
    if (!axios.defaults.baseURL) {
      axios.defaults.baseURL = API_BASE_URL
    }
    if (token) {
      axios.defaults.headers.common['x-auth-token'] = token
      loadUser()
    } else {
      setLoading(false)
    }
  }, [token, API_BASE_URL])

  const loadUser = async () => {
    try {
      const res = await axios.get('/api/auth/user')
      setUser(res.data)
    } catch (err) {
      // silent auth failure: clear token and user without toast to avoid UI flicker/loops
      localStorage.removeItem('token')
      setToken(null)
      setUser(null)
      delete axios.defaults.headers.common['x-auth-token']
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const res = await axios.post('/api/auth/login', { email, password })
      const { token } = res.data
      
      localStorage.setItem('token', token)
      setToken(token)
      axios.defaults.headers.common['x-auth-token'] = token
      
      await loadUser()
      toast.success('Login successful!')
      return true
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed'
      toast.error(message)
      return false
    }
  }

  const register = async (name, email, password) => {
    try {
      const res = await axios.post('/api/auth/register', { name, email, password })
      const { token } = res.data
      
      localStorage.setItem('token', token)
      setToken(token)
      axios.defaults.headers.common['x-auth-token'] = token
      
      await loadUser()
      toast.success('Registration successful!')
      return true
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed'
      toast.error(message)
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    delete axios.defaults.headers.common['x-auth-token']
    toast.success('Logged out successfully')
  }

  const updateProfile = async (profileData) => {
    try {
      const res = await axios.put('/api/users/profile', profileData)
      setUser(res.data)
      toast.success('Profile updated successfully!')
      return true
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update profile'
      toast.error(message)
      return false
    }
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!token
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
} 