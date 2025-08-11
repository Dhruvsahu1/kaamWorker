const express = require('express');
const { body, validationResult } = require('express-validator');
const Employer = require('../models/Employer');
const Worker = require('../models/Worker');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/employers
// @desc    Get all employers with optional filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, location, status } = req.query;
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

    const employers = await Employer.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(employers);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/employers/top
// @desc    Get top employers
// @access  Public
router.get('/top', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const employers = await Employer.findTopEmployers(parseInt(limit))
      .populate('user', 'name email');

    res.json(employers);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/employers/category/:category
// @desc    Get employers by category
// @access  Public
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const employers = await Employer.findByCategory(category)
      .populate('user', 'name email');

    res.json(employers);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/employers/:id
// @desc    Get employer by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const employer = await Employer.findById(req.params.id)
      .populate('user', 'name email')
      .populate('jobHistory.worker', 'name category rating');

    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    res.json(employer);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/employers
// @desc    Create a new employer profile
// @access  Private
router.post('/', [
  auth,
  body('name', 'Name is required').not().isEmpty(),
  body('email', 'Please include a valid email').isEmail(),
  body('phone', 'Phone is required').not().isEmpty(),
  body('location', 'Location is required').not().isEmpty(),
  body('requiredCategory', 'Required category is required').isIn(['plumber', 'electrician', 'carpenter', 'painter', 'cleaner', 'gardener', 'mechanic', 'cook', 'driver', 'other']),
  body('subcategory', 'Subcategory is required').not().isEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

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
      preferredTiming
    } = req.body;

    // Check if employer profile already exists for this user
    const existingEmployer = await Employer.findOne({ user: req.user.id });
    if (existingEmployer) {
      return res.status(400).json({ message: 'Employer profile already exists for this user' });
    }

    const newEmployer = new Employer({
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
      user: req.user.id
    });

    const employer = await newEmployer.save();
    await employer.populate('user', 'name email');

    res.json(employer);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/employers/:id
// @desc    Update employer profile
// @access  Private
router.put('/:id', [
  auth,
  body('name', 'Name is required').not().isEmpty(),
  body('email', 'Please include a valid email').isEmail(),
  body('phone', 'Phone is required').not().isEmpty(),
  body('location', 'Location is required').not().isEmpty(),
  body('requiredCategory', 'Required category is required').isIn(['plumber', 'electrician', 'carpenter', 'painter', 'cleaner', 'gardener', 'mechanic', 'cook', 'driver', 'other']),
  body('subcategory', 'Subcategory is required').not().isEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const employer = await Employer.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    // Check if employer belongs to user
    if (employer.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedEmployer = await Employer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('user', 'name email');

    res.json(updatedEmployer);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/employers/:id/hire
// @desc    Hire a worker
// @access  Private
router.post('/:id/hire', [
  auth,
  body('workerId', 'Worker ID is required').not().isEmpty(),
  body('jobTitle', 'Job title is required').not().isEmpty(),
  body('description', 'Job description is required').not().isEmpty(),
  body('amount', 'Amount is required').isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { workerId, jobTitle, description, amount, startDate, endDate } = req.body;

    const employer = await Employer.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    // Check if employer belongs to user
    if (employer.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    // Check if worker is available
    if (!worker.availabilityStatus) {
      return res.status(400).json({ message: 'Worker is not available' });
    }

    // Add job to employer's history
    await employer.addJob(workerId, {
      jobTitle,
      description,
      amount,
      startDate,
      endDate
    });

    // Update worker's completed jobs count
    worker.completedJobs += 1;
    await worker.save();

    await employer.populate('user', 'name email');
    await employer.populate('jobHistory.worker', 'name category rating');

    res.json(employer);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/employers/:id/jobs/:jobId/status
// @desc    Update job status
// @access  Private
router.put('/:id/jobs/:jobId/status', [
  auth,
  body('status', 'Status is required').isIn(['pending', 'in-progress', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;

    const employer = await Employer.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    // Check if employer belongs to user
    if (employer.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await employer.updateJobStatus(req.params.jobId, status);
    await employer.populate('user', 'name email');
    await employer.populate('jobHistory.worker', 'name category rating');

    res.json(employer);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/employers/:id/jobs/:jobId/review
// @desc    Add a review to a job
// @access  Private
router.post('/:id/jobs/:jobId/review', [
  auth,
  body('rating', 'Rating is required and must be between 1 and 5').isInt({ min: 1, max: 5 }),
  body('review', 'Review is required').not().isEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rating, review } = req.body;

    const employer = await Employer.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    // Check if employer belongs to user
    if (employer.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await employer.addJobReview(req.params.jobId, rating, review);
    await employer.populate('user', 'name email');
    await employer.populate('jobHistory.worker', 'name category rating');

    res.json(employer);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/employers/:id
// @desc    Delete employer profile
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const employer = await Employer.findById(req.params.id);
    
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    // Check if employer belongs to user
    if (employer.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Employer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Employer profile removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 