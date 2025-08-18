import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { LogOut, User, Home, CheckSquare, Menu, X, Users, Sun, Moon } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  return (
    <nav className="bg-white dark:bg-secondary-900 shadow-sm border-b border-gray-200 dark:border-secondary-800">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">K</span>
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">KaamMitra</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/" 
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-1"
                >
                  <Home size={18} />
                  <span>Home</span>
                </Link>
                <Link 
                  to="/workers" 
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-1"
                >
                  <Users size={18} />
                  <span>Workers</span>
                </Link>
                <Link 
                  to="/dashboard" 
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-1"
                >
                  <Home size={18} />
                  <span>Dashboard</span>
                </Link>
                <Link 
                  to="/tasks" 
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-1"
                >
                  <CheckSquare size={18} />
                  <span>Tasks</span>
                </Link>
                <Link 
                  to="/profile" 
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-1"
                >
                  <User size={18} />
                  <span>Profile</span>
                </Link>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Welcome, {user?.name}
                  </span>
                  <button
                    onClick={toggleTheme}
                    className="p-2 rounded-md bg-secondary-100 dark:bg-secondary-800 text-gray-700 dark:text-gray-200"
                    title="Toggle theme"
                  >
                    {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-red-600 hover:text-red-700 transition-colors"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="btn btn-primary"
                >
                  Register
                </Link>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-md bg-secondary-100 dark:bg-secondary-800 text-gray-700 dark:text-gray-200"
                  title="Toggle theme"
                >
                  {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-secondary-800"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-secondary-800">
            {isAuthenticated ? (
              <div className="space-y-4">
                <Link 
                  to="/" 
                  className="block text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Home size={18} />
                  <span>Home</span>
                </Link>
                <Link 
                  to="/workers" 
                  className="block text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Users size={18} />
                  <span>Workers</span>
                </Link>
                <Link 
                  to="/dashboard" 
                  className="block text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Home size={18} />
                  <span>Dashboard</span>
                </Link>
                <Link 
                  to="/tasks" 
                  className="block text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <CheckSquare size={18} />
                  <span>Tasks</span>
                </Link>
                <Link 
                  to="/profile" 
                  className="block text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors flex items-center space-x-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User size={18} />
                  <span>Profile</span>
                </Link>
                <div className="pt-4 border-t border-gray-200 dark:border-secondary-800">
                  <span className="block text-sm text-gray-600 dark:text-gray-300 mb-2">
                    Welcome, {user?.name}
                  </span>
                  <button
                    onClick={() => {
                      toggleTheme()
                      setIsMenuOpen(false)
                    }}
                    className="mb-3 flex items-center gap-2 p-2 rounded-md bg-secondary-100 dark:bg-secondary-800 text-gray-700 dark:text-gray-200"
                  >
                    {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    <span>Toggle theme</span>
                  </button>
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMenuOpen(false)
                    }}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 transition-colors"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <Link 
                  to="/login" 
                  className="block text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="btn btn-primary block text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Register
                </Link>
                <button
                  onClick={() => {
                    toggleTheme()
                    setIsMenuOpen(false)
                  }}
                  className="w-full p-2 rounded-md bg-secondary-100 dark:bg-secondary-800 text-gray-700 dark:text-gray-200"
                >
                  {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar 