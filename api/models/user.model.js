import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: true,
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false // Don't include password in query results by default
  },
  avatar: {
    type: String,
    default: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJ4AAACUCAMAAABVwGAvAAAAMFBMVEXh4eGjo6OgoKDk5OSurq7c3NzV1dXS0tLKysq0tLTOzs65ubmrq6vFxcWxsbG8vLyvb7MZAAADkElEQVR4nO2c29ajIAyFhXCQk77/2w6i/odOW6ECYWZl37S96rc2hEMSnSYSiUQikUgkEol/EABMUqaP0RSRVDCLiFpMUNNYiNIaxjlnSdsXYyU20ymYgj/RTnHuwzSGgzN7YDsI2YxNFq2T7ilcAnQS2UBQz607DVSofGBfs+2yiHygr+gY03h86s3Afg2wwqKT/pqOMY+1Ai4Z5kX7FhQ4sFl0kQ8lPPKGFmt4IWSaF+0LCPZlmxft6w6XPfOSfd1nH5gSPNMbLz8w0uh2Do6c7eynem9toQwv9KWb1oKpFyff2hnv9SH0KZ7rjJe3337h9d53RRmeILyfGnxwSzaNbdvojDf4wjL2shzvt0Xqft8tOxJ0hpugZNvgrvt5T5fgIdzF8xfm7ovypjkfDyOTNvZFMn/2Ycy8KTt4+4ftIZkTHVygJcHlu9ToQcfwUvTxvnbBxzHTj3Hr9W/5uEdOLr/lw6bbtL4aYM7WASovYJ8HMBeYWflvAcyC/bYw/hDzMGU/AL0unKeiX/pYVj0M3KbIonQwRghjglbTAJPuL8EhbA4SiUQikUjIGvI8sHfGKW3tHGWtVsP0yW1kOjgj/HESTWdSL4wLWqL2ycW/lioYz/lj/1k6z0d5E5REOZpGX/SO9vaemxB1bxcj2+rZdQrjuBb5VfezECYb77ZldY1457VdCEEGkWfbo4kitG7n2wb1E7aTsO0gg3Kfw+2Arl3WRbqyGfcUkLtGCb9wz7lvBxsU2ECVFZjfAorqIzzfH9cffJUrHbDWY9u11vSvrPado5r18bKmlUy+Wq0tRbXREr4q4wv5tb1CvrkGX1krXIlqlAKhrOeiRLxG+Daji3z3zWs18xLe/dnXJmwPvNuLi1za0TG23A6O+hvGtypsHbIl3v2VpWFs1FmXWwVHrV230bZRqbGqtIU6V7XK+NfPU32ietXeBuFRJyxOvvxnRzLp6j5hUtm/qt4lvpr+NXg6B+Z6eLW9S3y2VpagTYfGVctPJl2z1huQ948v3LRM8t0NEN62vxrUHQO5ad1TBZ/n0bbMWfv0MsiPUqScdXpSHECb0nQa56Zn25I2ZXhGd0PbBKDWv96V8Mo4v6ruxTWYZFiuATlfgsRp+AKQs3tdVtsKam6WuFVJqYMR7HdVMv0SJpVM8dhOxMiobHD7+062N564YBVuMfdRe9+ejDq/k0gkEolEIpFI/7r+AATRIuUv6F05AAAAAElFTkSuQmCC",
  },
  bio: {
    type: String,
    default: '',
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  phoneNumber: {
    type: String,
    default: ''
  },
  specialization: {
    type: String,
    default: '',
    maxlength: [100, 'Specialization cannot exceed 100 characters']
  },
  yearsOfExperience: {
    type: Number,
    default: 0
  },
  listings: {
    type: Number,
    default: 0
  },
  deals: {
    type: Number,
    default: 0
  },
  role: {
    type: String,
    required: true,
    enum: ['landlord', 'tenant', 'student', 'admin'],
    default: 'tenant'
  },
  university: {
    type: String,
    required: function() {
      return this.role === 'student';
    },
    enum: ['UZ', 'MSU', 'NUST', 'HIT', 'CUT', 'OTHER']
  },
  // Landlord specific fields
  businessName: {
    type: String,
    required: function() {
      return this.role === 'landlord';
    }
  },
  businessLicense: {
    type: String,
    required: function() {
      return this.role === 'landlord';
    }
  },
  subscriptionTier: {
    type: String,
    enum: ['free', 'basic', 'premium'],
    default: 'free'
  },
  subscriptionExpiry: {
    type: Date
  },
  paymentHistory: [{
    amount: Number,
    date: Date,
    type: String,
    status: String
  }],
  // Rating system for landlords and tenants
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  // Communication preferences
  communicationMethods: [{
    type: String,
    enum: ['email', 'sms', 'whatsapp', 'in-app']
  }],
  whatsappNumber: {
    type: String
  },
  active: {
    type: Boolean,
    default: true
  },
  verificationToken: {
    type: String,
    select: false
  },
  verified: {
    type: Boolean,
    default: false
  },
  authProvider: {
    type: String,
    enum: ['local', 'google', 'facebook', 'apple'],
    default: 'local'
  },
  resetPasswordToken: {
    type: String,
    select: false
  },
  resetPasswordExpires: {
    type: Date,
    select: false
  },
  lastLogin: {
    type: Date
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      }
    },
    language: {
      type: String,
      default: 'en'
    }
  },
  refreshTokens: {
    type: [String],
    select: false
  },
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorSecret: {
    type: String,
    select: false
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Add virtual property for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName || ''} ${this.lastName || ''}`.trim();
});

// Virtual for user's active listings
userSchema.virtual('activeListings', {
  ref: 'Listing',
  localField: '_id',
  foreignField: 'userRef',
  count: true,
  match: { active: true }
});

// Add index for role searches only (email and username already have unique indexes)
userSchema.index({ role: 1 });

// Pre-save hook to hash password if changed
userSchema.pre('save', async function(next) {
  // Only hash the password if it's modified or new
  if (!this.isModified('password')) return next();
  
  try {
    // Generate a salt and hash the password
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to check password validity
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error(error);
  }
};

// Remove sensitive information when converting to JSON
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.refreshTokens;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpires;
  delete user.verificationToken;
  delete user.twoFactorSecret;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
