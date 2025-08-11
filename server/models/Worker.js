const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  contact: {
    type: String,
    required: true,
    trim: true
  },
  category: {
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
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  availabilityStatus: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  experienceYears: {
    type: Number,
    min: 0,
    max: 50,
    default: 0
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviews: [{
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employer'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  completedJobs: {
    type: Number,
    default: 0
  },
  hourlyRate: {
    type: Number,
    min: 0,
    default: 0
  },
  skills: [{
    type: String,
    trim: true
  }],
  certifications: [{
    name: String,
    issuer: String,
    year: Number
  }],
  profileImage: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for better query performance
WorkerSchema.index({ category: 1, subcategory: 1 });
WorkerSchema.index({ location: 1 });
WorkerSchema.index({ availabilityStatus: 1 });
WorkerSchema.index({ rating: -1 });
WorkerSchema.index({ user: 1 });

// Virtual for average rating
WorkerSchema.virtual('averageRating').get(function() {
  if (this.reviews.length === 0) return 0;
  const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  return (totalRating / this.reviews.length).toFixed(1);
});

// Virtual for total reviews count
WorkerSchema.virtual('totalReviews').get(function() {
  return this.reviews.length;
});

// Method to add review
WorkerSchema.methods.addReview = function(employerId, rating, comment) {
  this.reviews.push({
    employer: employerId,
    rating,
    comment
  });
  
  // Update average rating
  const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.rating = totalRating / this.reviews.length;
  
  return this.save();
};

// Method to update availability
WorkerSchema.methods.updateAvailability = function(status) {
  this.availabilityStatus = status;
  return this.save();
};

// Static method to find workers by category
WorkerSchema.statics.findByCategory = function(category) {
  return this.find({ category, availabilityStatus: true });
};

// Static method to find workers by location
WorkerSchema.statics.findByLocation = function(location) {
  return this.find({ 
    location: { $regex: location, $options: 'i' },
    availabilityStatus: true 
  });
};

// Static method to find top rated workers
WorkerSchema.statics.findTopRated = function(limit = 10) {
  return this.find({ availabilityStatus: true })
    .sort({ rating: -1 })
    .limit(limit);
};

// Ensure virtual fields are serialized
WorkerSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Worker', WorkerSchema); 