import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Star, MapPin, Clock, User, Briefcase, ArrowRight, CheckCircle, Shield, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

const Home = () => {
  const navigate = useNavigate()
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchFilters, setSearchFilters] = useState({
    category: '',
    subcategory: '',
    location: ''
  })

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
    fetchFeaturedWorkers()
  }, [])

  const fetchFeaturedWorkers = async () => {
    try {
      const response = await axios.get('/api/workers/top-rated?limit=6')
      const data = response.data
      const list = Array.isArray(data) ? data : (data?.data || [])
      setWorkers(Array.isArray(list) ? list : [])
    } catch (error) {
      console.error('Error fetching workers:', error)
      toast.error('Failed to load featured workers')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    // Navigate to workers page with filters
    const params = new URLSearchParams()
    Object.entries(searchFilters).forEach(([key, value]) => {
      if (value) params.append(key, value)
    })
    window.location.href = `/workers?${params.toString()}`
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  }

  const fadeInUp = {
    hidden: { y: 60, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  }

  const scaleIn = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-secondary-900 dark:via-secondary-900 dark:to-secondary-900">
      {/* Hero Banner */}
      <motion.section 
        className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 text-white"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div variants={fadeInUp}>
              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
                variants={itemVariants}
              >
                Find Trusted
                <span className="block text-accent-300">Blue-Collar Workers</span>
              </motion.h1>
              <motion.p 
                className="text-xl md:text-2xl text-primary-100 mb-8 leading-relaxed"
                variants={itemVariants}
              >
                Connect with skilled professionals for all your home and business needs. 
                Verified workers, reliable service, guaranteed satisfaction.
              </motion.p>
              <motion.div 
                className="flex flex-col sm:flex-row gap-4"
                variants={itemVariants}
              >
                <button 
                  onClick={() => navigate('/worker-register')}
                  className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <User size={20} />
                  Register as Worker
                </button>
                <button 
                  onClick={() => navigate('/employer-job-post')}
                  className="border-2 border-white text-white hover:bg-white hover:text-primary-700 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Briefcase size={20} />
                  Post a Job
                </button>
              </motion.div>
            </motion.div>
            
            <motion.div 
              className="relative"
              variants={scaleIn}
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">Quick Search</h3>
                  <p className="text-primary-100">Find the right worker for your job</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-primary-100 mb-2">
                      Category
                    </label>
                    <select 
                      value={searchFilters.category}
                      onChange={(e) => setSearchFilters({...searchFilters, category: e.target.value})}
                      className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-accent-400"
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat} className="text-gray-800">
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-primary-100 mb-2">
                      Subcategory
                    </label>
                    <select 
                      value={searchFilters.subcategory}
                      onChange={(e) => setSearchFilters({...searchFilters, subcategory: e.target.value})}
                      className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-accent-400"
                      disabled={!searchFilters.category}
                    >
                      <option value="">Select Subcategory</option>
                      {searchFilters.category && subcategories[searchFilters.category]?.map(sub => (
                        <option key={sub} value={sub} className="text-gray-800">
                          {sub.charAt(0).toUpperCase() + sub.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-primary-100 mb-2">
                      Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-200" size={20} />
                      <input 
                        type="text"
                        placeholder="Enter your location"
                        value={searchFilters.location}
                        onChange={(e) => setSearchFilters({...searchFilters, location: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-accent-400"
                      />
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleSearch}
                    className="w-full bg-accent-500 hover:bg-accent-600 text-white py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <Search size={20} />
                    Search Workers
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section 
        className="py-20 bg-white dark:bg-secondary-900"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose KaamMitra?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              We connect you with verified, skilled professionals who deliver quality work and reliable service.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Verified Workers",
                description: "All workers are background verified and skill-tested for your safety and peace of mind."
              },
              {
                icon: Star,
                title: "Quality Guaranteed",
                description: "Every worker is rated and reviewed by previous customers to ensure quality service."
              },
              {
                icon: Zap,
                title: "Quick & Reliable",
                description: "Find and book skilled workers within minutes, with guaranteed response times."
              }
            ].map((feature, index) => (
              <motion.div 
                key={index}
                className="text-center p-6 rounded-xl bg-gradient-to-br from-primary-50 to-accent-50 dark:from-secondary-800 dark:to-secondary-800 border border-primary-100 dark:border-secondary-700"
                variants={itemVariants}
                whileHover={{ y: -5, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Featured Workers */}
      <motion.section 
        className="py-20 bg-gradient-to-br from-secondary-50 to-white dark:from-secondary-900 dark:to-secondary-900"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Featured Workers
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Top-rated professionals ready to help with your projects
            </p>
          </motion.div>
          
          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {workers.map((worker, index) => (
                <motion.div 
                  key={worker._id}
                  className="bg-white dark:bg-secondary-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-secondary-700"
                  variants={itemVariants}
                  whileHover={{ y: -5, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-xl">
                          {worker.name?.charAt(0)?.toUpperCase() || 'W'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="text-accent-500" size={16} fill="currentColor" />
                        <span className="text-sm font-medium text-gray-700">
                          {worker.rating?.toFixed(1) || '0.0'}
                        </span>
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{worker.name}</h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-3">{worker.description}</p>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="text-primary-500" size={16} />
                      <span className="text-sm text-gray-600 dark:text-gray-300">{worker.location}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <Clock className="text-primary-500" size={16} />
                      <span className="text-sm text-gray-600 dark:text-gray-300">{worker.experienceYears} years experience</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-primary-600">
                        ₹{worker.hourlyRate || 0}/hr
                      </span>
                      <button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        View Profile
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          
          <motion.div className="text-center mt-12" variants={itemVariants}>
            <button 
              onClick={() => navigate('/workers')}
              className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 mx-auto"
            >
              View All Workers
              <ArrowRight size={20} />
            </button>
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section 
        className="py-20 bg-gradient-to-r from-primary-600 to-primary-700 text-white"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-12" variants={itemVariants}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-primary-100 max-w-3xl mx-auto">
              Join thousands of satisfied customers and skilled workers on our platform
            </p>
          </motion.div>
          
          <motion.div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto" variants={itemVariants}>
            <motion.div 
              className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20 text-center"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-4">Are You a Worker?</h3>
              <p className="text-primary-100 mb-6">
                Join our platform to find more jobs and grow your business. 
                Get verified and start earning more.
              </p>
              <button 
                onClick={() => navigate('/worker-register')}
                className="bg-accent-500 hover:bg-accent-600 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
              >
                Register as Worker
              </button>
            </motion.div>
            
            <motion.div 
              className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20 text-center"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              <div className="w-16 h-16 bg-success-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-4">Need a Worker?</h3>
              <p className="text-primary-100 mb-6">
                Post your job requirements and connect with skilled professionals. 
                Get quality work done quickly and reliably.
              </p>
              <button 
                onClick={() => navigate('/employer-job-post')}
                className="bg-success-500 hover:bg-success-600 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
              >
                Post a Job
              </button>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  )
}

export default Home 