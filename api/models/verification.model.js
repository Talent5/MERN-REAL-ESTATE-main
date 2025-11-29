import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  verificationType: {
    type: String,
    enum: ['identity', 'ownership', 'income', 'student', 'address'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'expired', 'resubmitted'],
    default: 'pending'
  },
  documents: [{
    documentType: {
      type: String,
      enum: ['passport', 'drivers-license', 'national-id', 'utility-bill', 'bank-statement', 'payslip', 'tax-return', 'property-deed', 'student-id', 'enrollment-letter'],
      required: true
    },
    documentUrl: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  verificationData: {
    // For identity verification
    fullName: String,
    dateOfBirth: Date,
    idNumber: String,
    
    // For property ownership
    propertyAddress: String,
    ownershipProof: String,
    
    // For income verification
    annualIncome: Number,
    employmentStatus: String,
    employer: String,
    
    // For student verification
    institution: String,
    studentId: String,
    enrollmentStatus: String,
    graduationDate: Date
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewNotes: {
    type: String,
    maxlength: [500, 'Review notes cannot exceed 500 characters']
  },
  expiryDate: {
    type: Date
  },
  verifiedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    maxlength: [300, 'Rejection reason cannot exceed 300 characters']
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
verificationSchema.index({ user: 1, verificationType: 1 });
verificationSchema.index({ status: 1, createdAt: -1 });
verificationSchema.index({ expiryDate: 1 });

// Virtual for verification validity
verificationSchema.virtual('isValid').get(function() {
  return this.status === 'approved' && (!this.expiryDate || this.expiryDate > new Date());
});

// Pre-save middleware to set expiry date
verificationSchema.pre('save', function(next) {
  if (this.status === 'approved' && !this.expiryDate) {
    // Set expiry date based on verification type
    const expiryMonths = {
      'identity': 24,
      'ownership': 12,
      'income': 6,
      'student': 12,
      'address': 12
    };
    
    this.expiryDate = new Date();
    this.expiryDate.setMonth(this.expiryDate.getMonth() + expiryMonths[this.verificationType]);
  }
  
  if (this.status === 'approved' && !this.verifiedAt) {
    this.verifiedAt = new Date();
  }
  
  next();
});

const Verification = mongoose.model('Verification', verificationSchema);

export default Verification;
