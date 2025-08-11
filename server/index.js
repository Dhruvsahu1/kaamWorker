const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kaamMitra', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Import models
const Worker = require('./models/Worker');
const Employer = require('./models/Employer');

// ==================== WORKER ROUTES ====================

// @route   GET /api/workers
// @desc    Get all workers with optional filtering
// @access  Public
app.get('/api/workers', async (req, res) => {
  try {
    const { category, subcategory, location, availability, rating, experience } = req.query;
    let query = {};

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by subcategory
    if (subcategory) {
      query.subcategory = subcategory;
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by availability
    if (availability !== undefined) {
      query.availabilityStatus = availability === 'true';
    }

    // Filter by minimum rating
    if (rating) {
      query.rating = { $gte: parseFloat(rating) };
    }

    // Filter by minimum experience
    if (experience) {
      query.experienceYears = { $gte: parseInt(experience) };
    }

    const workers = await Worker.find(query)
      .populate('user', 'name email')
      .sort({ rating: -1, experienceYears: -1 });

    res.json({
      success: true,
      count: workers.length,
      data: workers,
      filters: {
        category: category || null,
        subcategory: subcategory || null,
        location: location || null,
        availability: availability || null,
        rating: rating || null,
        experience: experience || null
      }
    });
  } catch (err) {
    console.error('Error fetching workers:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching workers' 
    });
  }
});

// @route   POST /api/workers
// @desc    Create a new worker profile
// @access  Public (for now, can be made private later)
app.post('/api/workers', async (req, res) => {
  try {
    const {
      name,
      contact,
      category,
      subcategory,
      description,
      location,
      experienceYears,
      hourlyRate,
      skills,
      userId
    } = req.body;

    // Validate required fields
    if (!name || !contact || !category || !subcategory || !description || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, contact, category, subcategory, description, location'
      });
    }

    // Check if worker profile already exists for this user
    if (userId) {
      const existingWorker = await Worker.findOne({ user: userId });
      if (existingWorker) {
        return res.status(400).json({
          success: false,
          message: 'Worker profile already exists for this user'
        });
      }
    }

    const newWorker = new Worker({
      name,
      contact,
      category,
      subcategory,
      description,
      location,
      experienceYears: experienceYears || 0,
      hourlyRate: hourlyRate || 0,
      skills: skills || [],
      user: userId || null,
      availabilityStatus: true
    });

    const worker = await newWorker.save();
    await worker.populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Worker profile created successfully',
      data: worker
    });
  } catch (err) {
    console.error('Error creating worker:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while creating worker profile'
    });
  }
});

// @route   PUT /api/workers/:id/availability
// @desc    Update worker availability status
// @access  Public (for now, can be made private later)
app.put('/api/workers/:id/availability', async (req, res) => {
  try {
    const { availabilityStatus } = req.body;

    if (typeof availabilityStatus !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'availabilityStatus must be a boolean value'
      });
    }

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    worker.availabilityStatus = availabilityStatus;
    await worker.save();

    res.json({
      success: true,
      message: `Worker availability updated to ${availabilityStatus ? 'available' : 'unavailable'}`,
      data: worker
    });
  } catch (err) {
    console.error('Error updating worker availability:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating worker availability'
    });
  }
});

// ==================== JOB REQUEST ROUTES ====================

// @route   GET /api/job-requests
// @desc    Get all job requests with optional filtering
// @access  Public
app.get('/api/job-requests', async (req, res) => {
  try {
    const { category, location, status, urgency } = req.query;
    let query = {};

    // Filter by category
    if (category) {
      query.requiredCategory = category;
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by urgency
    if (urgency) {
      query.urgency = urgency;
    }

    const jobRequests = await Employer.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: jobRequests.length,
      data: jobRequests
    });
  } catch (err) {
    console.error('Error fetching job requests:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching job requests'
    });
  }
});

// @route   POST /api/job-requests
// @desc    Create a new job request from employer
// @access  Public (for now, can be made private later)
app.post('/api/job-requests', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      location,
      requiredCategory,
      subcategory,
      jobDescription,
      budget,
      urgency,
      preferredTiming,
      userId
    } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !location || !requiredCategory || !subcategory) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, phone, location, requiredCategory, subcategory'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Check if employer profile already exists for this user
    if (userId) {
      const existingEmployer = await Employer.findOne({ user: userId });
      if (existingEmployer) {
        return res.status(400).json({
          success: false,
          message: 'Employer profile already exists for this user'
        });
      }
    }

    const newJobRequest = new Employer({
      name,
      email,
      phone,
      location,
      requiredCategory,
      subcategory,
      jobDescription,
      budget: budget || { min: 0, max: 0 },
      urgency: urgency || 'medium',
      preferredTiming: preferredTiming || {},
      status: 'active',
      user: userId || null
    });

    const jobRequest = await newJobRequest.save();
    await jobRequest.populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Job request created successfully',
      data: jobRequest
    });
  } catch (err) {
    console.error('Error creating job request:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while creating job request'
    });
  }
});

// ==================== ADDITIONAL UTILITY ROUTES ====================

// @route   GET /api/workers/top-rated
// @desc    Get top rated workers
// @access  Public
app.get('/api/workers/top-rated', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const workers = await Worker.find({ availabilityStatus: true })
      .populate('user', 'name email')
      .sort({ rating: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: workers.length,
      data: workers
    });
  } catch (err) {
    console.error('Error fetching top rated workers:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching top rated workers'
    });
  }
});

// @route   GET /api/workers/category/:category
// @desc    Get workers by category
// @access  Public
app.get('/api/workers/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const workers = await Worker.findByCategory(category)
      .populate('user', 'name email');

    res.json({
      success: true,
      count: workers.length,
      data: workers,
      filter: { category }
    });
  } catch (err) {
    console.error('Error fetching workers by category:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching workers by category'
    });
  }
});

// @route   GET /api/workers/subcategory/:subcategory
// @desc    Get workers by subcategory
// @access  Public
app.get('/api/workers/subcategory/:subcategory', async (req, res) => {
  try {
    const { subcategory } = req.params;
    const workers = await Worker.find({ 
      subcategory: { $regex: subcategory, $options: 'i' },
      availabilityStatus: true 
    })
    .populate('user', 'name email')
    .sort({ rating: -1, experienceYears: -1 });

    res.json({
      success: true,
      count: workers.length,
      data: workers,
      filter: { subcategory }
    });
  } catch (err) {
    console.error('Error fetching workers by subcategory:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching workers by subcategory'
    });
  }
});

// @route   GET /api/workers/location/:location
// @desc    Get workers by location
// @access  Public
app.get('/api/workers/location/:location', async (req, res) => {
  try {
    const { location } = req.params;
    const workers = await Worker.find({ 
      location: { $regex: location, $options: 'i' },
      availabilityStatus: true 
    })
    .populate('user', 'name email')
    .sort({ rating: -1, experienceYears: -1 });

    res.json({
      success: true,
      count: workers.length,
      data: workers,
      filter: { location }
    });
  } catch (err) {
    console.error('Error fetching workers by location:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching workers by location'
    });
  }
});

// @route   GET /api/workers/search
// @desc    Search workers with flexible query
// @access  Public
app.get('/api/workers/search', async (req, res) => {
  try {
    const { q, category, subcategory, location, availability, rating, experience } = req.query;
    let query = {};

    // Text search across multiple fields
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { subcategory: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
        { skills: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    // Additional filters
    if (category) {
      query.category = category;
    }

    if (subcategory) {
      query.subcategory = subcategory;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (availability !== undefined) {
      query.availabilityStatus = availability === 'true';
    }

    if (rating) {
      query.rating = { $gte: parseFloat(rating) };
    }

    if (experience) {
      query.experienceYears = { $gte: parseInt(experience) };
    }

    const workers = await Worker.find(query)
      .populate('user', 'name email')
      .sort({ rating: -1, experienceYears: -1 });

    res.json({
      success: true,
      count: workers.length,
      data: workers,
      searchQuery: q || null,
      filters: {
        category: category || null,
        subcategory: subcategory || null,
        location: location || null,
        availability: availability || null,
        rating: rating || null,
        experience: experience || null
      }
    });
  } catch (err) {
    console.error('Error searching workers:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while searching workers'
    });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'KaamMitra API is running',
    timestamp: new Date().toISOString(),
    status: 'OK'
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to KaamMitra API',
    version: '1.0.0',
    endpoints: {
      workers: '/api/workers',
      jobRequests: '/api/job-requests',
      health: '/api/health'
    },
    examples: {
      'Get all workers': '/api/workers',
      'Get workers by category': '/api/workers?category=plumber',
      'Get workers by subcategory': '/api/workers?subcategory=residential',
      'Get workers by location': '/api/workers?location=Delhi',
      'Get available workers': '/api/workers?availability=true',
      'Get top rated workers': '/api/workers/top-rated',
      'Get workers by category (path)': '/api/workers/category/plumber',
      'Get workers by subcategory (path)': '/api/workers/subcategory/Plumber',
      'Get workers by location (path)': '/api/workers/location/Delhi'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API Base URL: http://localhost:${PORT}`);
}); 