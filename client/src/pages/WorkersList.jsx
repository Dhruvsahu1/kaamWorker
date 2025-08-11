import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, MapPin, Clock, Phone, Star, Filter, User, Briefcase } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const WorkersList = () => {
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    subcategory: '',
    location: ''
  })
  const [selectedCategory, setSelectedCategory] = useState('')

  const categories = [
    'plumber', 'electrician', 'carpenter', 'painter', 
    'cleaner', 'gardener', 'mechanic', 'cook', 'driver'
  ]

  const subcategories = {
    plumber: ['residential', 'commercial', 'emergency', 'maintenance'],
    electrician: ['residential', 'commercial', 'industrial', 'emergency'],
    carpenter: ['furniture', 'construction', 'repair', 'installation'],
    painter: ['interior', 'exterior', 'commercial', 'residential'],
    cleaner: ['house', 'office', 'deep', 'regular'],
    gardener: ['lawn', 'landscape', 'maintenance', 'design'],
    mechanic: ['car', 'bike', 'heavy', 'general'],
    cook: ['home', 'party', 'catering', 'restaurant'],
    driver: ['personal', 'delivery', 'commercial', 'emergency']
  }

  useEffect(() => {
    fetchWorkers()
  }, [filters])

  const fetchWorkers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      if (filters.category) params.append('category', filters.category)
      if (filters.subcategory) params.append('subcategory', filters.subcategory)
      if (filters.location) params.append('location', filters.location)

      const response = await axios.get(`/api/workers?${params.toString()}`)
      
      if (response.data.success) {
        setWorkers(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching workers:', error)
      toast.error('Failed to fetch workers')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
    
    // Reset subcategory when category changes
    if (key === 'category') {
      setSelectedCategory(value)
      setFilters(prev => ({
        ...prev,
        subcategory: ''
      }))
    }
  }

  const handleContact = (worker) => {
    // You can implement contact functionality here
    // For now, just show a toast with contact info
    toast.success(`Contact ${worker.name} at ${worker.contact}`)
  }

  const clearFilters = () => {
    setFilters({
      category: '',
      subcategory: '',
      location: ''
    })
    setSelectedCategory('')
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.3
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Find Skilled Workers
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse through our verified workers and find the perfect match for your job requirements.
          </p>
        </motion.div>

        {/* Filters Section */}
        <motion.div 
          className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-8"
          initial="hidden"
          animate="visible"
          variants={itemVariants}
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="text-primary-600" size={20} />
            <h2 className="text-xl font-semibold text-gray-900">Filters</h2>
          </div>
          
          <div className="grid md:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategory
              </label>
              <select
                value={filters.subcategory}
                onChange={(e) => handleFilterChange('subcategory', e.target.value)}
                disabled={!selectedCategory}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">All Subcategories</option>
                {selectedCategory && subcategories[selectedCategory]?.map(sub => (
                  <option key={sub} value={sub}>
                    {sub.charAt(0).toUpperCase() + sub.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Enter location"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Clear Filters Button */}
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-lg font-medium transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </motion.div>

        {/* Results Section */}
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Results Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {loading ? 'Loading...' : `${workers.length} Workers Found`}
            </h2>
            <div className="flex items-center gap-2 text-gray-600">
              <Search size={20} />
              <span>Filtered Results</span>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <motion.div 
              className="flex justify-center items-center py-12"
              variants={itemVariants}
            >
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </motion.div>
          )}

          {/* Workers Grid */}
          {!loading && workers.length === 0 && (
            <motion.div 
              className="text-center py-12"
              variants={itemVariants}
            >
              <User className="mx-auto text-gray-400 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Workers Found</h3>
              <p className="text-gray-600">Try adjusting your filters or check back later.</p>
            </motion.div>
          )}

          {!loading && workers.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workers.map((worker, index) => (
                <motion.div
                  key={worker._id}
                  className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ y: -5 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {/* Worker Card Header */}
                  <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-4 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User size={20} />
                        <span className="font-semibold">{worker.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="text-yellow-300" size={16} fill="currentColor" />
                        <span className="text-sm">{worker.rating || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Worker Card Body */}
                  <div className="p-6">
                    {/* Category and Subcategory */}
                    <div className="flex items-center gap-2 mb-3">
                      <Briefcase className="text-primary-500" size={16} />
                      <span className="text-sm font-medium text-gray-700">
                        {worker.category.charAt(0).toUpperCase() + worker.category.slice(1)}
                      </span>
                      {worker.subcategory && (
                        <>
                          <span className="text-gray-400">•</span>
                          <span className="text-sm text-gray-600">
                            {worker.subcategory.charAt(0).toUpperCase() + worker.subcategory.slice(1)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Experience */}
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="text-primary-500" size={16} />
                      <span className="text-sm text-gray-600">
                        {worker.experienceYears} years experience
                      </span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="text-primary-500" size={16} />
                      <span className="text-sm text-gray-600">{worker.location}</span>
                    </div>

                    {/* Description */}
                    {worker.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {worker.description}
                      </p>
                    )}

                    {/* Hourly Rate */}
                    {worker.hourlyRate > 0 && (
                      <div className="mb-4">
                        <span className="text-lg font-semibold text-primary-600">
                          ₹{worker.hourlyRate}/hr
                        </span>
                      </div>
                    )}

                    {/* Availability Status */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className={`w-2 h-2 rounded-full ${worker.availabilityStatus ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className="text-sm text-gray-600">
                        {worker.availabilityStatus ? 'Available' : 'Not Available'}
                      </span>
                    </div>

                    {/* Contact Button */}
                    <button
                      onClick={() => handleContact(worker)}
                      disabled={!worker.availabilityStatus}
                      className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Phone size={16} />
                      {worker.availabilityStatus ? 'Contact Worker' : 'Not Available'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default WorkersList 