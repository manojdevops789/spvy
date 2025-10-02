const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  // Personal Information
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  dob: {
    type: Date,
    required: true
  },

  // Education Details
  institution: {
    type: String,
    required: true,
    trim: true
  },
  degree: {
    type: String,
    required: true,
    trim: true
  },
  gradYear: {
    type: Number,
    required: true,
    min: 1900,
    max: 2100
  },

  // Experience and Skills
  experience: {
    type: String,
    default: ''
  },
  skills: {
    type: String,
    default: ''
  },

  // Emergency Contact
  emergencyName: {
    type: String,
    required: true,
    trim: true
  },
  emergencyRelation: {
    type: String,
    required: true,
    trim: true
  },
  emergencyPhone: {
    type: String,
    required: true,
    trim: true
  },

  // Document Links (Cloud URLs)
  photoLink: {
    type: String,
    required: true
  },
  govIdLink: {
    type: String,
    required: true
  },
  panLink: {
    type: String,
    required: true
  },
  eduCertLink: {
    type: String,
    required: true
  },

  // Status and Metadata
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  
  // Admin notes
  adminNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for better query performance
submissionSchema.index({ email: 1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ submissionDate: -1 });

// Virtual for age calculation
submissionSchema.virtual('age').get(function() {
  const today = new Date();
  const birthDate = new Date(this.dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Pre-save middleware to update lastModified
submissionSchema.pre('save', function(next) {
  this.lastModified = new Date();
  next();
});

module.exports = mongoose.model('Submission', submissionSchema);
