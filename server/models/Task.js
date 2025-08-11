const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    default: 'general',
    trim: true
  },
  dueDate: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  tags: [{
    type: String,
    trim: true
  }],
  attachments: [{
    filename: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  notes: {
    type: String,
    default: ''
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for better query performance
TaskSchema.index({ user: 1, status: 1 });
TaskSchema.index({ user: 1, dueDate: 1 });
TaskSchema.index({ user: 1, priority: 1 });

// Virtual for task status color
TaskSchema.virtual('statusColor').get(function() {
  const colors = {
    'pending': 'yellow',
    'in-progress': 'blue',
    'completed': 'green',
    'cancelled': 'red'
  };
  return colors[this.status] || 'gray';
});

// Virtual for priority color
TaskSchema.virtual('priorityColor').get(function() {
  const colors = {
    'low': 'green',
    'medium': 'yellow',
    'high': 'orange',
    'urgent': 'red'
  };
  return colors[this.priority] || 'gray';
});

// Virtual for overdue status
TaskSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate || this.status === 'completed') return false;
  return new Date() > this.dueDate;
});

// Method to mark task as completed
TaskSchema.methods.markCompleted = function() {
  this.status = 'completed';
  this.completedAt = new Date();
  return this.save();
};

// Method to mark task as in progress
TaskSchema.methods.markInProgress = function() {
  this.status = 'in-progress';
  return this.save();
};

// Static method to get tasks by status
TaskSchema.statics.getByStatus = function(userId, status) {
  return this.find({ user: userId, status });
};

// Static method to get overdue tasks
TaskSchema.statics.getOverdueTasks = function(userId) {
  return this.find({
    user: userId,
    dueDate: { $lt: new Date() },
    status: { $nin: ['completed', 'cancelled'] }
  });
};

// Ensure virtual fields are serialized
TaskSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Task', TaskSchema); 