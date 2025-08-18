import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { User, Mail, Phone, MapPin, Briefcase, CheckCircle, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

// Minimal India locations dataset (states and a few major cities per state). Keep in sync with WorkersList.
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
  return Array.from(new Set(results)).slice(0, 10)
}

const TopWorkers = () => {
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchTop = async () => {
    try {
      const res = await axios.get('/api/workers/top-rated?limit=5')
      const data = res.data
      const list = Array.isArray(data) ? data : (data?.data || [])
      setWorkers(Array.isArray(list) ? list : [])
    } catch (e) {
      // silent fail
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTop()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (workers.length === 0) {
    return <div className="text-sm text-gray-600">No workers found.</div>
  }

  return (
    <div className="space-y-4">
      {workers.map((w) => (
        <div key={w._id} className="flex items-center justify-between">
          <div>
            <div className="font-medium text-gray-900">{w.name}</div>
            <div className="text-xs text-gray-500">{w.category} • {w.location}</div>
          </div>
          <div className="text-sm font-semibold text-primary-600">₹{w.hourlyRate || 0}/hr</div>
        </div>
      ))}
    </div>
  )
}

const EmployerJobPost = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('')
  const navigate = useNavigate()
  const [locationQuery, setLocationQuery] = useState('')
  const [locationSuggestions, setLocationSuggestions] = useState([])
  const [showLocationDropdown, setShowLocationDropdown] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm()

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

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const response = await axios.post('/api/employers', {
        name: data.name,
        email: data.email,
        phone: data.phone,
        location: data.location,
        requiredCategory: data.requiredCategory,
        subcategory: data.subcategory,
        status: 'active',
        jobDescription: data.jobDescription || '',
        budget: {
          min: Number.isFinite(parseFloat(data.budget)) ? parseFloat(data.budget) : 0,
          max: Number.isFinite(parseFloat(data.budget)) ? parseFloat(data.budget) : 0
        },
        urgency: data.urgency || 'medium'
      })

      if (response.status === 201 || response.data?.success) {
        toast.success('Job posted successfully! Workers will be notified.')
        reset()
        setSelectedCategory('')
        // Navigate to dashboard or jobs page after successful posting
        setTimeout(() => {
          navigate('/dashboard')
        }, 2000)
      }
    } catch (error) {
      console.error('Error posting job:', error)
      const message = error.response?.data?.message || 'Failed to post job'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  }

  const formVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-4 transition-colors"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Post a Job Requirement
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find the perfect worker for your job. Post your requirement and get matched with qualified professionals.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Job Posting Form */}
          <motion.div 
            className="lg:col-span-2 bg-white dark:bg-secondary-800 rounded-2xl shadow-xl border border-gray-100 dark:border-secondary-700 overflow-hidden"
            initial="hidden"
            animate="visible"
            variants={formVariants}
          >
            <div className="bg-gradient-to-r from-accent-600 to-accent-700 px-6 py-4">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Briefcase size={24} />
                Job Requirement Details
              </h2>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
              {/* Contact Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Your Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      {...register('name', {
                        required: 'Name is required',
                        minLength: {
                          value: 2,
                          message: 'Name must be at least 2 characters'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="email"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Please enter a valid email address'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                      placeholder="Enter your email address"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>
              </div>

              {/* Phone and Location */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="tel"
                      {...register('phone', {
                        required: 'Phone number is required',
                        pattern: {
                          value: /^[0-9+\-\s()]+$/,
                          message: 'Please enter a valid phone number'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                      placeholder="Enter your phone number"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Location *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      {...register('location', {
                        required: 'Location is required',
                        minLength: {
                          value: 2,
                          message: 'Location must be at least 2 characters'
                        }
                      })}
                      value={locationQuery}
                      onChange={(e) => {
                        setLocationQuery(e.target.value)
                        setShowLocationDropdown(true)
                        setLocationSuggestions(buildLocationSuggestions(e.target.value))
                      }}
                      onFocus={() => setShowLocationDropdown(true)}
                      onBlur={() => setTimeout(() => setShowLocationDropdown(false), 150)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                      placeholder="Type state or city (India)"
                    />
                    {showLocationDropdown && locationSuggestions.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full bg-white dark:bg-secondary-800 border border-gray-200 dark:border-secondary-700 rounded-lg shadow-lg max-h-56 overflow-auto">
                        {locationSuggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setLocationQuery(s)
                              setShowLocationDropdown(false)
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-secondary-700 text-sm text-gray-700 dark:text-gray-100"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.location && (
                    <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
                  )}
                </div>
              </div>

              {/* Category and Subcategory */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Required Category *
                  </label>
                  <select
                    {...register('requiredCategory', {
                      required: 'Category is required'
                    })}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                  {errors.requiredCategory && (
                    <p className="mt-1 text-sm text-red-600">{errors.requiredCategory.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Subcategory *
                  </label>
                  <select
                    {...register('subcategory', {
                      required: 'Subcategory is required'
                    })}
                    disabled={!selectedCategory}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent disabled:bg-gray-100 dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                  >
                    <option value="">Select Subcategory</option>
                    {selectedCategory && subcategories[selectedCategory]?.map(sub => (
                      <option key={sub} value={sub}>
                        {sub.charAt(0).toUpperCase() + sub.slice(1)}
                      </option>
                    ))}
                  </select>
                  {errors.subcategory && (
                    <p className="mt-1 text-sm text-red-600">{errors.subcategory.message}</p>
                  )}
                </div>
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                  Job Description
                </label>
                <textarea
                  {...register('jobDescription', {
                    maxLength: {
                      value: 1000,
                      message: 'Description cannot exceed 1000 characters'
                    }
                  })}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                  placeholder="Describe the job requirements, specific tasks, and any special requirements..."
                />
                {errors.jobDescription && (
                  <p className="mt-1 text-sm text-red-600">{errors.jobDescription.message}</p>
                )}
              </div>

              {/* Budget and Urgency */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Budget (₹)
                  </label>
                  <input
                    type="number"
                    {...register('budget', {
                      min: {
                        value: 0,
                        message: 'Budget cannot be negative'
                      }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                    placeholder="Enter your budget"
                  />
                  {errors.budget && (
                    <p className="mt-1 text-sm text-red-600">{errors.budget.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Urgency Level
                  </label>
                  <select
                    {...register('urgency')}
                    defaultValue="medium"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:bg-secondary-800 dark:border-secondary-700 dark:text-gray-100"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Preferred Timing */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                  Preferred Timing
                </label>
                <div className="text-sm text-gray-500 dark:text-gray-400">(Optional)</div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-4 pt-6 border-t border-gray-200 dark:border-secondary-700">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors dark:border-secondary-700 dark:text-gray-200 dark:hover:bg-secondary-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-accent-600 hover:bg-accent-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Posting Job...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      Post Job Requirement
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>

          {/* Sidebar: Top Workers */}
          <div>
            <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-xl border border-gray-100 dark:border-secondary-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Workers</h3>
              <TopWorkers />
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <motion.div 
          className="mt-8 grid md:grid-cols-3 gap-6"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {[
            {
              icon: CheckCircle,
              title: "Quick Matching",
              description: "Get matched with qualified workers within hours"
            },
            {
              icon: Briefcase,
              title: "Verified Workers",
              description: "All workers are verified and background checked"
            },
            {
              icon: MapPin,
              title: "Local Workers",
              description: "Find workers in your area for convenience"
            }
          ].map((benefit, index) => (
            <motion.div
              key={index}
              className="text-center p-4 bg-white dark:bg-secondary-800 rounded-lg shadow-sm border border-gray-100 dark:border-secondary-700"
              variants={containerVariants}
              whileHover={{ y: -2, scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <benefit.icon className="text-accent-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{benefit.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{benefit.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export default EmployerJobPost 