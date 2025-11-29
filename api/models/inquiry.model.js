import mongoose from "mongoose";

const inquirySchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  inquirer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: {
    type: String,
    required: true,
    maxlength: [100, 'Subject cannot exceed 100 characters']
  },
  message: {
    type: String,
    required: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  inquirerContact: {
    email: String,
    phone: String,
    preferredContactMethod: {
      type: String,
      enum: ['email', 'phone', 'platform'],
      default: 'platform'
    }
  },
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'closed'],
    default: 'new'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  replies: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      maxlength: [1000, 'Reply cannot exceed 1000 characters']
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  metadata: {
    userAgent: String,
    ipAddress: String,
    source: {
      type: String,
      enum: ['web', 'mobile', 'api'],
      default: 'web'
    }
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
inquirySchema.index({ listing: 1, createdAt: -1 });
inquirySchema.index({ inquirer: 1, createdAt: -1 });
inquirySchema.index({ landlord: 1, status: 1, createdAt: -1 });
inquirySchema.index({ status: 1, priority: 1, createdAt: -1 });

// Virtual for last reply
inquirySchema.virtual('lastReply').get(function() {
  return this.replies.length > 0 ? this.replies[this.replies.length - 1] : null;
});

// Pre-save middleware to set landlord from listing
inquirySchema.pre('save', async function(next) {
  if (this.isNew && !this.landlord) {
    const Listing = mongoose.model('Listing');
    const listing = await Listing.findById(this.listing).select('userRef');
    if (listing) {
      this.landlord = listing.userRef;
    }
  }
  next();
});

const Inquiry = mongoose.model('Inquiry', inquirySchema);

export default Inquiry;
