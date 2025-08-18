const express = require('express');
const { body, validationResult } = require('express-validator');
const Employer = require('../models/Employer');
const Worker = require('../models/Worker');
const auth = require('../middleware/auth');
const jwt = require('jsonwebtoken');
const Task = require('../models/Task');

const router = express.Router();

// @route   GET /api/employers
// @desc    Get all employers with optional filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, subcategory, location, status, urgency } = req.query;
    let query = {};

    // Filter by category
    if (category) {
      query.requiredCategory = category;
    }

    // Filter by subcategory
    if (subcategory) {
      query.subcategory = subcategory;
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
// @desc    Create a new employer job post
// @access  Public
router.post('/', [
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
      preferredTiming
    });

    // If token provided, attach user to employer post
    const token = req.header('x-auth-token');
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded?.user?.id) {
          newEmployer.user = decoded.user.id;
        }
      } catch (e) {
        // ignore invalid token for public posting
      }
    }

    const employer = await newEmployer.save();
    res.status(201).json({ success: true, data: employer });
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

// @route   PUT /api/employers/:id/status
// @desc    Update employer post status and sync a task for the owner
// @access  Conditional (requires owner if employer has user)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive', 'pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    let employer = await Employer.findById(req.params.id);
    if (!employer) return res.status(404).json({ message: 'Employer not found' });

    // Ownership check if employer has user
    const token = req.header('x-auth-token');
    let requesterId = null;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        requesterId = decoded?.user?.id || null;
      } catch (e) {}
    }

    if (employer.user && (!requesterId || employer.user.toString() !== requesterId)) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    employer.status = status;
    await employer.save();

    // Sync task for the owner if present
    if (employer.user) {
      const title = `Job: ${employer.requiredCategory} - ${employer.subcategory}`;
      const description = employer.jobDescription || `Location: ${employer.location}`;
      const statusMap = {
        active: 'pending',
        pending: 'pending',
        inactive: 'cancelled',
        completed: 'completed'
      };
      const taskStatus = statusMap[status] || 'pending';

      let task = await Task.findOne({ user: employer.user, title });
      if (!task) {
        task = new Task({
          user: employer.user,
          title,
          description,
          status: taskStatus,
          priority: 'medium',
          category: 'job'
        });
      } else {
        task.status = taskStatus;
        if (taskStatus === 'completed') task.completedAt = new Date();
      }
      await task.save();
    }

    res.json({ success: true, data: employer });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/employers/:id/start
// @desc    Worker starts a task: marks employer post in-progress and creates a task for current user
// @access  Private
router.post('/:id/start', auth, async (req, res) => {
  try {
    const employer = await Employer.findById(req.params.id);
    if (!employer) return res.status(404).json({ message: 'Employer not found' });

    employer.status = 'pending'; // keep employer post active for others
    await employer.save();

    const title = `Job: ${employer.requiredCategory} - ${employer.subcategory}`;
    const description = employer.jobDescription || `Location: ${employer.location}`;

    const task = new Task({
      user: req.user.id,
      title,
      description,
      status: 'in-progress',
      priority: 'medium',
      category: 'job'
    });
    await task.save();

    res.status(201).json({ success: true, data: { employer, task } });
  } catch (err) {
    console.error(err.message);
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