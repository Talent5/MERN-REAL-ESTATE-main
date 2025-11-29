import mongoose from "mongoose";

const listingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: [10, 'Name must be at least 10 characters long'],
    maxlength: [62, 'Name cannot exceed 62 characters']
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    required: true,
    trim: true,
  },
  regularPrice: {  // Changed from regularprice
    type: Number,
    required: true,
    min: [50, 'Price must be at least 50'],
    max: [10000000, 'Price cannot exceed 10000000']
  },
  discountPrice: {  // Changed from discountedprice
    type: Number,
    required: function () {
      return this.offer === true;  // Only required if offer is true
    },
    min: [0, 'Discounted price cannot be negative'],
    validate: {
      validator: function (value) {
        // Only validate if there's an offer and the discount price exists
        return !this.offer || value < this.regularPrice;
      },
      message: 'Discount price must be lower than regular price'
    }
  },
  bathrooms: {
    type: Number,
    required: true,
    min: [1, 'Must have at least 1 bathroom'],
    max: [10, 'Cannot exceed 10 bathrooms']
  },
  bedrooms: {
    type: Number,
    required: true,
    min: [1, 'Must have at least 1 bedroom'],
    max: [10, 'Cannot exceed 10 bedrooms']
  },
  image: {
    type: String,
    required: false,
  },
  furnished: {
    type: Boolean,
    default: false,
  },
  parking: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    required: true,
    enum: {
      values: ['rent', 'sale'],
      message: '{VALUE} is not supported. Type must be either "rent" or "sale"'
    }
  },
  offer: {
    type: Boolean,
    default: false,
  },
  imageUrls: {
    type: Array,
    required: true,
    validate: {
      validator: function (v) {
        return v.length >= 1 && v.length <= 6;
      },
      message: 'Must have between 1 and 6 images'
    }
  },
  virtualTourUrl: {
    type: String,
    required: false,
    validate: {
      validator: function (v) {
        // Simple validation for URL format if provided
        return !v || /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(v);
      },
      message: 'Please enter a valid URL for the virtual tour'
    }
  },
  userRef: {
    type: String,
    required: true,
  },
  // Enhanced property features
  propertyCategory: {
    type: String,
    enum: ['residential', 'student', 'commercial', 'luxury'],
    default: 'residential'
  },
  studentFriendly: {
    type: Boolean,
    default: false
  },
  nearestInstitution: {
    type: String,
    required: function () {
      return this.propertyCategory === 'student' || this.studentFriendly;
    },
    enum: ['UZ', 'MSU', 'NUST', 'HIT', 'CUT', 'OTHER']
  },
  distanceToInstitution: {
    type: Number, // in kilometers
    required: function () {
      return this.propertyCategory === 'student' || this.studentFriendly;
    }
  },
  billsIncluded: {
    type: Boolean,
    default: false
  },
  availableFrom: {
    type: Date,
    default: Date.now
  },
  availableTo: {
    type: Date
  },
  minimumStay: {
    type: Number, // in months
    default: 12
  },
  maximumTenants: {
    type: Number,
    default: function () {
      return this.bedrooms || 1;
    }
  },
  deposit: {
    type: Number,
    default: function () {
      return this.regularPrice;
    }
  },
  amenities: [{
    type: String,
    enum: ['wifi', 'borehole', 'solar-power', 'generator', 'laundry', 'gym', 'pool', 'garden', 'balcony', 'terrace', 'garage', 'elevator', 'security', 'concierge', 'pets-allowed', 'smoking-allowed', 'kitchen', 'air-conditioning', 'heating', 'dishwasher', 'washer-dryer', 'cctv', 'electric-fence']
  }],
  // Promotion features
  isPromoted: {
    type: Boolean,
    default: false
  },
  promotionExpiry: {
    type: Date
  },
  promotionType: {
    type: String,
    enum: ['top-listing', 'featured', 'urgent'],
    required: function () {
      return this.isPromoted;
    }
  },
  // Admin moderation
  flagged: {
    type: Boolean,
    default: false
  },
  flagReason: {
    type: String,
    enum: ['inappropriate-content', 'fake-listing', 'overpriced', 'duplicate', 'other']
  },
  adminNotes: {
    type: String
  },
  // Booking and viewing
  allowViewings: {
    type: Boolean,
    default: true
  },
  viewingSlots: [{
    date: Date,
    time: String,
    available: Boolean,
    bookedBy: String
  }],
  totalViews: {
    type: Number,
    default: 0
  },
  totalFavorites: {
    type: Number,
    default: 0
  },
  location: {
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    },
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    city: String,
    state: String,
    country: String,
    zipCode: String,
    neighborhood: String
  },
  // Engagement metrics
  views: {
    type: Number,
    default: 0
  },
  inquiries: {
    type: Number,
    default: 0
  },
  applications: {
    type: Number,
    default: 0
  },
  favorites: {
    type: Number,
    default: 0
  },
  // Status and promotion
  status: {
    type: String,
    enum: ['active', 'inactive', 'rented', 'sold', 'pending', 'draft'],
    default: 'active'
  },
  promoted: {
    type: Boolean,
    default: false
  },
  promotionExpiry: {
    type: Date
  },
  featuredUntil: {
    type: Date
  },
  // Rental specific fields
  leaseTerms: {
    type: String,
    maxlength: [1000, 'Lease terms cannot exceed 1000 characters']
  },
  petPolicy: {
    allowed: {
      type: Boolean,
      default: false
    },
    deposit: Number,
    restrictions: String
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Add any indexes if needed
listingSchema.index({ userRef: 1, createdAt: -1 });
listingSchema.index({ type: 1, status: 1 });
listingSchema.index({ propertyCategory: 1, status: 1 });
listingSchema.index({ regularPrice: 1, discountPrice: 1 });
listingSchema.index({ availableFrom: 1, status: 1 });
listingSchema.index({ isPromoted: 1, 'promotion.featuredUntil': 1 });

// Add any virtual properties if needed
listingSchema.virtual('priceReduction').get(function () {
  if (this.offer && this.regularPrice && this.discountPrice) {
    return ((this.regularPrice - this.discountPrice) / this.regularPrice * 100).toFixed(1);
  }
  return 0;
});

// Virtual for engagement score
listingSchema.virtual('engagementScore').get(function () {
  const viewWeight = 0.1;
  const inquiryWeight = 2;
  const applicationWeight = 5;
  const favoriteWeight = 3;

  return (this.views * viewWeight) +
    (this.inquiries * inquiryWeight) +
    (this.applications * applicationWeight) +
    (this.favorites * favoriteWeight);
});

// Virtual for availability status
listingSchema.virtual('isAvailable').get(function () {
  return this.status === 'active' &&
    (!this.availableFrom || this.availableFrom <= new Date()) &&
    (!this.availableTo || this.availableTo >= new Date());
});

// Virtual for featured status
listingSchema.virtual('isFeatured').get(function () {
  return this.featuredUntil && this.featuredUntil > new Date();
});

// Add any pre-save middleware if needed
listingSchema.pre('save', function (next) {
  if (this.offer && this.discountPrice >= this.regularPrice) {
    throw new Error('Discount price must be lower than regular price');
  }

  // Set default deposit to one month's rent if not specified
  if (!this.deposit && this.type === 'rent') {
    this.deposit = this.offer ? this.discountPrice : this.regularPrice;
  }

  // Auto-set maximum tenants based on bedrooms if not specified
  if (!this.maximumTenants) {
    this.maximumTenants = this.bedrooms;
  }

  next();
});

// Create the model
const Listing = mongoose.model('Listing', listingSchema);

export default Listing;