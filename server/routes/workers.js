const express = require('express');
const { body, validationResult } = require('express-validator');
const Worker = require('../models/Worker');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/workers
// @desc    Get all workers with optional filtering
// @access  Public
router.get('/', async (req, res) => {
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

    res.json(workers);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/workers/top-rated
// @desc    Get top rated workers
// @access  Public
router.get('/top-rated', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const workers = await Worker.find({ availabilityStatus: true })
      .populate('user', 'name email')
      .sort({ rating: -1 })
      .limit(parseInt(limit));

    res.json(workers);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/workers/category/:category
// @desc    Get workers by category
// @access  Public
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const workers = await Worker.findByCategory(category)
      .populate('user', 'name email');

    res.json(workers);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/workers/:id
// @desc    Get worker by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id)
      .populate('user', 'name email')
      .populate('reviews.employer', 'name');

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    res.json(worker);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Worker not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/workers
// @desc    Create a new worker profile
// @access  Private
router.post('/', [
  auth,
  body('name', 'Name is required').not().isEmpty(),
  body('contact', 'Contact is required').not().isEmpty(),
  body('category', 'Category is required').isIn(['plumber', 'electrician', 'carpenter', 'painter', 'cleaner', 'gardener', 'mechanic', 'cook', 'driver', 'other']),
  body('subcategory', 'Subcategory is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('location', 'Location is required').not().isEmpty(),
  body('experienceYears', 'Experience years must be a number').isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      contact,
      category,
      subcategory,
      description,
      location,
      experienceYears,
      hourlyRate,
      skills
    } = req.body;

    // Check if worker profile already exists for this user
    const existingWorker = await Worker.findOne({ user: req.user.id });
    if (existingWorker) {
      return res.status(400).json({ message: 'Worker profile already exists for this user' });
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
      user: req.user.id
    });

    const worker = await newWorker.save();
    await worker.populate('user', 'name email');

    res.json(worker);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/workers/:id
// @desc    Update worker profile
// @access  Private
router.put('/:id', [
  auth,
  body('name', 'Name is required').not().isEmpty(),
  body('contact', 'Contact is required').not().isEmpty(),
  body('category', 'Category is required').isIn(['plumber', 'electrician', 'carpenter', 'painter', 'cleaner', 'gardener', 'mechanic', 'cook', 'driver', 'other']),
  body('subcategory', 'Subcategory is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('location', 'Location is required').not().isEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    // Check if worker belongs to user
    if (worker.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedWorker = await Worker.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('user', 'name email');

    res.json(updatedWorker);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Worker not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/workers/:id/availability
// @desc    Update worker availability status
// @access  Private
router.put('/:id/availability', auth, async (req, res) => {
  try {
    const { availabilityStatus } = req.body;

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    // Check if worker belongs to user
    if (worker.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    worker.availabilityStatus = availabilityStatus;
    await worker.save();

    res.json(worker);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Worker not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/workers/:id/reviews
// @desc    Add a review to a worker
// @access  Private
router.post('/:id/reviews', [
  auth,
  body('rating', 'Rating is required and must be between 1 and 5').isInt({ min: 1, max: 5 }),
  body('comment', 'Comment is required').not().isEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rating, comment } = req.body;

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    // Check if user has already reviewed this worker
    const existingReview = worker.reviews.find(
      review => review.employer.toString() === req.user.id
    );

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this worker' });
    }

    await worker.addReview(req.user.id, rating, comment);
    await worker.populate('user', 'name email');

    res.json(worker);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Worker not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/workers/:id
// @desc    Delete worker profile
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    // Check if worker belongs to user
    if (worker.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Worker.findByIdAndDelete(req.params.id);
    res.json({ message: 'Worker profile removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Worker not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 