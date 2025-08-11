const mongoose = require('mongoose');

const EmployerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  requiredCategory: {
    type: String,
    required: true,
    enum: ['plumber', 'electrician', 'carpenter', 'painter', 'cleaner', 'gardener', 'mechanic', 'cook', 'driver', 'other'],
    default: 'other'
  },
  subcategory: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'completed'],
    default: 'active'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobHistory: [{
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker'
    },
    jobTitle: String,
    description: String,
    amount: Number,
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'cancelled'],
      default: 'pending'
    },
    startDate: Date,
    endDate: Date,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalSpent: {
    type: Number,
    default: 0
  },
  completedJobs: {
    type: Number,
    default: 0
  },
  preferredWorkers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker'
  }],
  budget: {
    min: {
      type: Number,
      default: 0
    },
    max: {
      type: Number,
      default: 0
    }
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  jobDescription: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  preferredTiming: {
    startTime: String,
    endTime: String,
    days: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }]
  }
}, {
  timestamps: true
});

// Index for better query performance
EmployerSchema.index({ requiredCategory: 1, subcategory: 1 });
EmployerSchema.index({ location: 1 });
EmployerSchema.index({ status: 1 });
EmployerSchema.index({ user: 1 });
EmployerSchema.index({ email: 1 });

// Virtual for active jobs count
EmployerSchema.virtual('activeJobsCount').get(function() {
  return this.jobHistory.filter(job => 
    job.status === 'pending' || job.status === 'in-progress'
  ).length;
});

// Virtual for average rating given
EmployerSchema.virtual('averageRatingGiven').get(function() {
  const ratedJobs = this.jobHistory.filter(job => job.rating);
  if (ratedJobs.length === 0) return 0;
  const totalRating = ratedJobs.reduce((sum, job) => sum + job.rating, 0);
  return (totalRating / ratedJobs.length).toFixed(1);
});

// Method to add job to history
EmployerSchema.methods.addJob = function(workerId, jobData) {
  this.jobHistory.push({
    worker: workerId,
    ...jobData
  });
  return this.save();
};

// Method to update job status
EmployerSchema.methods.updateJobStatus = function(jobId, status) {
  const job = this.jobHistory.id(jobId);
  if (job) {
    job.status = status;
    if (status === 'completed') {
      this.completedJobs += 1;
    }
    return this.save();
  }
  throw new Error('Job not found');
};

// Method to add job review
EmployerSchema.methods.addJobReview = function(jobId, rating, review) {
  const job = this.jobHistory.id(jobId);
  if (job) {
    job.rating = rating;
    job.review = review;
    return this.save();
  }
  throw new Error('Job not found');
};

// Method to update total spent
EmployerSchema.methods.updateTotalSpent = function(amount) {
  this.totalSpent += amount;
  return this.save();
};

// Static method to find employers by category
EmployerSchema.statics.findByCategory = function(category) {
  return this.find({ requiredCategory: category, status: 'active' });
};

// Static method to find employers by location
EmployerSchema.statics.findByLocation = function(location) {
  return this.find({ 
    location: { $regex: location, $options: 'i' },
    status: 'active'
  });
};

// Static method to find top employers
EmployerSchema.statics.findTopEmployers = function(limit = 10) {
  return this.find({ status: 'active' })
    .sort({ completedJobs: -1, totalSpent: -1 })
    .limit(limit);
};

// Ensure virtual fields are serialized
EmployerSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Employer', EmployerSchema); 