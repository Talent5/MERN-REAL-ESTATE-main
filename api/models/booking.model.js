import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  landlordId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookingType: {
    type: String,
    enum: ['viewing', 'rent'],
    required: true
  },
  scheduledDate: {
    type: Date,
    required: function() {
      return this.bookingType === 'viewing';
    }
  },
  scheduledTime: {
    type: String,
    required: function() {
      return this.bookingType === 'viewing';
    }
  },
  moveInDate: {
    type: Date,
    required: function() {
      return this.bookingType === 'rent';
    }
  },
  leaseDuration: {
    type: Number, // in months
    required: function() {
      return this.bookingType === 'rent';
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  notes: {
    type: String,
    maxlength: 500
  },
  communicationMethod: {
    type: String,
    enum: ['email', 'sms', 'whatsapp', 'in-app'],
    default: 'in-app'
  },
  totalAmount: {
    type: Number,
    required: function() {
      return this.bookingType === 'rent';
    }
  },
  depositPaid: {
    type: Boolean,
    default: false
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'full'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
bookingSchema.index({ listingId: 1, tenantId: 1 });
bookingSchema.index({ landlordId: 1, status: 1 });
bookingSchema.index({ scheduledDate: 1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
