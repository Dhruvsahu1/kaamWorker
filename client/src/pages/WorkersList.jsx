import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, MapPin, Clock, Phone, Star, Filter, User, Briefcase, Mail, Copy } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'

const WorkersList = () => {
  const { isAuthenticated, user } = useAuth()
  const [workers, setWorkers] = useState([])
  const [jobPosts, setJobPosts] = useState([])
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

  // Minimal India locations dataset (states and a few major cities per state). For production, replace with a full dataset/API.
  const indiaLocations = {
    'Delhi': ['New Delhi'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik'],
    'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
    'Telangana': ['Hyderabad', 'Warangal'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Noida'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Siliguri'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur'],
    'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'],
    'Haryana': ['Gurugram', 'Faridabad', 'Ambala', 'Panipat'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad'],
    'Chhattisgarh': ['Raipur', 'Bhilai'],
    'Jammu and Kashmir': ['Srinagar', 'Jammu'],
    'Uttarakhand': ['Dehradun', 'Haridwar'],
    'Himachal Pradesh': ['Shimla', 'Dharamshala'],
    'Goa': ['Panaji', 'Margao'],
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Tirupati'],
    'Arunachal Pradesh': ['Itanagar'],
    'Meghalaya': ['Shillong'],
    'Manipur': ['Imphal'],
    'Mizoram': ['Aizawl'],
    'Nagaland': ['Kohima', 'Dimapur'],
    'Sikkim': ['Gangtok'],
    'Tripura': ['Agartala'],
    'Andaman and Nicobar Islands': ['Port Blair'],
    'Chandigarh': ['Chandigarh'],
    'Dadra and Nagar Haveli and Daman and Diu': ['Daman', 'Silvassa'],
    'Ladakh': ['Leh', 'Kargil'],
    'Lakshadweep': ['Kavaratti'],
    'Puducherry': ['Puducherry']
  }

  const [locationQuery, setLocationQuery] = useState('')
  const [locationSuggestions, setLocationSuggestions] = useState([])
  const [showLocationDropdown, setShowLocationDropdown] = useState(false)

  const buildLocationSuggestions = (query) => {
    if (!query || query.length < 1) return []
    const q = query.toLowerCase()
    const results = []
    Object.entries(indiaLocations).forEach(([state, cities]) => {
      if (state.toLowerCase().includes(q)) {
        results.push(state)
      }
      cities.forEach((city) => {
        const label = `${city}, ${state}`
        if (city.toLowerCase().includes(q) || label.toLowerCase().includes(q)) {
          results.push(label)
        }
      })
    })
    // de-duplicate and limit
    return Array.from(new Set(results)).slice(0, 10)
  }

  const onLocationInput = (value) => {
    setLocationQuery(value)
    setShowLocationDropdown(true)
    setLocationSuggestions(buildLocationSuggestions(value))
    handleFilterChange('location', value)
  }

  const selectLocation = (value) => {
    setLocationQuery(value)
    setShowLocationDropdown(false)
    handleFilterChange('location', value)
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copied to clipboard')
    } catch {
      toast.error('Failed to copy')
    }
  }

  // Initialize filters from URL once on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const category = params.get('category') || ''
    const subcategory = params.get('subcategory') || ''
    const location = params.get('location') || ''
    if (category || subcategory || location) {
      setFilters({ category, subcategory, location })
      setSelectedCategory(category)
    }
  }, [])

  // Fetch data whenever filters change
  useEffect(() => {
    fetchWorkers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  const fetchWorkers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      if (filters.category) params.append('category', filters.category)
      if (filters.subcategory) params.append('subcategory', filters.subcategory)
      if (filters.location) params.append('location', filters.location)

      const response = await axios.get(`/api/workers?${params.toString()}`)
      
      const data = response.data
      const list = Array.isArray(data) ? data : (data?.data || [])
      setWorkers(Array.isArray(list) ? list : [])

      // Fetch related employer job posts
      const jobParams = new URLSearchParams()
      if (filters.category) jobParams.append('category', filters.category)
      if (filters.location) jobParams.append('location', filters.location)
      const jobsRes = await axios.get(`/api/employers?${jobParams.toString()}`)
      const jobsData = jobsRes.data
      const jobs = Array.isArray(jobsData) ? jobsData : (jobsData?.data || [])
      setJobPosts(Array.isArray(jobs) ? jobs : [])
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

  const startTaskForJob = async (jobId) => {
    try {
      const res = await axios.post(`/api/employers/${jobId}/start`)
      if (res.data?.success) toast.success('Task started and added to your Tasks')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to start task')
    }
  }

  const completeJob = async (jobId) => {
    try {
      const res = await axios.put(`/api/employers/${jobId}/status`, { status: 'completed' })
      if (res.data?.success) {
        toast.success('Marked job as completed')
        fetchWorkers()
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update job')
    }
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
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-secondary-900 dark:via-secondary-900 dark:to-secondary-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Find Skilled Workers
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Browse through our verified workers and find the perfect match for your job requirements.
          </p>
        </motion.div>

        {/* Filters Section */}
        <motion.div 
          className="bg-white dark:bg-secondary-800 rounded-xl shadow-lg border border-gray-100 dark:border-secondary-700 p-6 mb-8"
          initial="hidden"
          animate="visible"
          variants={itemVariants}
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="text-primary-600" size={20} />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Filters</h2>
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
              >
                <option value="">All Subcategories</option>
                {selectedCategory && subcategories[selectedCategory]?.map(sub => (
                  <option key={sub} value={sub}>
                    {sub.charAt(0).toUpperCase() + sub.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter with Suggestions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Type state or city (India)"
                  value={locationQuery || filters.location}
                  onChange={(e) => onLocationInput(e.target.value)}
                  onFocus={() => setShowLocationDropdown(true)}
                  onBlur={() => setTimeout(() => setShowLocationDropdown(false), 150)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                />
                {showLocationDropdown && locationSuggestions.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full bg-white dark:bg-secondary-800 border border-gray-200 dark:border-secondary-700 rounded-lg shadow-lg max-h-56 overflow-auto">
                    {locationSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectLocation(s)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-secondary-700 text-sm text-gray-700 dark:text-gray-100"
                      >
                        {s}
                      </button>
                    ))}
                    {locationSuggestions.length === 0 && (
                      <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-300">No matches</div>
                    )}
                  </div>
                )}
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {loading ? 'Loading...' : `${workers.length} Workers Found`}
            </h2>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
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
                  className="bg-white dark:bg-secondary-800 rounded-xl shadow-lg border border-gray-100 dark:border-secondary-700 overflow-hidden hover:shadow-xl transition-shadow duration-300"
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
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {worker.category.charAt(0).toUpperCase() + worker.category.slice(1)}
                      </span>
                      {worker.subcategory && (
                        <>
                          <span className="text-gray-400">•</span>
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {worker.subcategory.charAt(0).toUpperCase() + worker.subcategory.slice(1)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Experience */}
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="text-primary-500" size={16} />
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {worker.experienceYears} years experience
                      </span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="text-primary-500" size={16} />
                      <span className="text-sm text-gray-600 dark:text-gray-300">{worker.location}</span>
                    </div>

                    {/* Description */}
                    {worker.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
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

                    {/* Contact Section */}
                    <div className="border-t border-gray-200 dark:border-secondary-700 pt-4 mt-4">
                      <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 mb-3">
                        <Phone size={16} className="text-primary-500" />
                        <a href={`tel:${worker.contact}`} className="hover:underline">{worker.contact}</a>
                        <button
                          onClick={() => copyToClipboard(worker.contact)}
                          className="ml-auto text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                          title="Copy phone"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                      {worker.user?.email && (
                        <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <Mail size={16} className="text-primary-500" />
                          <a href={`mailto:${worker.user.email}?subject=Regarding your services - KaamMitra`} className="hover:underline">{worker.user.email}</a>
                          <button
                            onClick={() => copyToClipboard(worker.user.email)}
                            className="ml-auto text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            title="Copy email"
                          >
                            <Copy size={16} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Contact Button */}
                    <button
                      onClick={() => handleContact(worker)}
                      disabled={!worker.availabilityStatus}
                      className="w-full mt-4 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Phone size={16} />
                      {worker.availabilityStatus ? 'Contact Worker' : 'Not Available'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Related Job Posts Section */}
          {!loading && (
            <div className="mt-12">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Related Job Posts</h3>
              {jobPosts.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-300">No job posts found for the selected filters.</p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {jobPosts.map((job) => (
                    <div key={job._id} className="bg-white dark:bg-secondary-800 rounded-xl shadow-lg border border-gray-100 dark:border-secondary-700 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Briefcase className="text-primary-500" size={16} />
                          <span className="font-semibold text-gray-900 dark:text-gray-100">{job.requiredCategory}</span>
                        </div>
                        <span className="text-xs px-2 py-1 rounded bg-primary-50 text-primary-700 dark:bg-secondary-700 dark:text-gray-100">{job.status || 'active'}</span>
                      </div>
                      <div className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                        {job.subcategory}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-3">
                        <MapPin size={14} className="text-primary-500" />
                        <span>{job.location}</span>
                      </div>
                      {job.jobDescription && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4">{job.jobDescription}</p>
                      )}

                      {/* Contact section for job poster */}
                      <div className="border-t border-gray-200 dark:border-secondary-700 pt-4 mt-4 space-y-2">
                        {job.phone && (
                          <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                            <Phone size={16} className="text-primary-500" />
                            <a href={`tel:${job.phone}`} className="hover:underline">{job.phone}</a>
                            <button
                              onClick={() => copyToClipboard(job.phone)}
                              className="ml-auto text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                              title="Copy phone"
                            >
                              <Copy size={16} />
                            </button>
                          </div>
                        )}
                        {job.email && (
                          <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                            <Mail size={16} className="text-primary-500" />
                            <a href={`mailto:${job.email}?subject=Regarding your job post - KaamMitra`} className="hover:underline">{job.email}</a>
                            <button
                              onClick={() => copyToClipboard(job.email)}
                              className="ml-auto text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                              title="Copy email"
                            >
                              <Copy size={16} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-4">
                        {job.phone && (
                          <a href={`tel:${job.phone}`} className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2 rounded-lg text-center text-sm font-medium">Call</a>
                        )}
                        {job.email && (
                          <a href={`mailto:${job.email}?subject=Regarding your job post - KaamMitra`} className="flex-1 bg-white border border-primary-600 text-primary-700 hover:bg-primary-50 py-2 rounded-lg text-center text-sm font-medium">Email</a>
                        )}
                        {isAuthenticated && (
                          <>
                            {job.user?._id === user?._id ? (
                              <button onClick={() => completeJob(job._id)} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-center text-sm font-medium">Mark Completed</button>
                            ) : (
                              <button onClick={() => startTaskForJob(job._id)} className="flex-1 bg-secondary-100 dark:bg-secondary-700 dark:text-gray-100 hover:bg-secondary-200 dark:hover:bg-secondary-600 text-secondary-800 py-2 rounded-lg text-center text-sm font-medium">Start Task</button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default WorkersList 