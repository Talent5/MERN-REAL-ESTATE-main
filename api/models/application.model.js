import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled', 'withdrawn'],
    default: 'pending'
  },
  applicationData: {
    moveInDate: {
      type: Date,
      required: true
    },
    moveOutDate: {
      type: Date
    },
    message: {
      type: String,
      maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    employmentInfo: {
      employer: String,
      position: String,
      salary: Number,
      employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'student', 'unemployed', 'self-employed']
      }
    },
    references: [{
      name: String,
      relationship: String,
      phone: String,
      email: String
    }],
    documents: [{
      type: String,
      documentUrl: String,
      documentType: {
        type: String,
        enum: ['id', 'income-proof', 'reference-letter', 'bank-statement', 'other']
      }
    }]
  },
  viewCount: {
    type: Number,
    default: 0
  },
  landlordNotes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
applicationSchema.index({ listing: 1, createdAt: -1 });
applicationSchema.index({ applicant: 1, createdAt: -1 });
applicationSchema.index({ landlord: 1, status: 1, createdAt: -1 });
applicationSchema.index({ status: 1, createdAt: -1 });

// Ensure one application per user per listing
applicationSchema.index({ listing: 1, applicant: 1 }, { unique: true });

// Virtual for application age
applicationSchema.virtual('applicationAge').get(function() {
  return Math.floor((new Date() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Pre-save middleware to set landlord from listing
applicationSchema.pre('save', async function(next) {
  if (this.isNew && !this.landlord) {
    const Listing = mongoose.model('Listing');
    const listing = await Listing.findById(this.listing).select('userRef');
    if (listing) {
      this.landlord = listing.userRef;
    }
  }
  next();
});

const Application = mongoose.model('Application', applicationSchema);

export default Application;
