import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';
import Booking from '../models/booking.model.js';
import Chat from '../models/chat.model.js';
import Rating from '../models/rating.model.js';
import { errorHandler } from '../utilis/error.js';

// Get admin dashboard statistics
export const getAdminDashboard = async (req, res, next) => {
  try {
    // Verify admin role
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'Access denied. Admin role required.'));
    }

    // User statistics
    const totalUsers = await User.countDocuments();
    const totalLandlords = await User.countDocuments({ role: 'landlord' });
    const totalTenants = await User.countDocuments({ role: { $in: ['tenant', 'student'] } });
    const totalStudents = await User.countDocuments({ role: 'student' });

    // Listing statistics
    const totalListings = await Listing.countDocuments();
    const activeListings = await Listing.countDocuments({ active: true });
    const flaggedListings = await Listing.countDocuments({ flagged: true });
    const studentListings = await Listing.countDocuments({ propertyCategory: 'student' });

    // Booking statistics
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });

    // Revenue statistics (subscriptions)
    const paidSubscriptions = await User.countDocuments({ 
      subscriptionTier: { $in: ['basic', 'premium'] },
      subscriptionExpiry: { $gt: new Date() }
    });

    // Recent activities
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('username email role createdAt');

    const recentListings = await Listing.find()
      .populate('userRef', 'username businessName')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name address type regularPrice createdAt userRef');

    // Geographic distribution
    const locationStats = await Listing.aggregate([
      {
        $group: {
          _id: '$location.city',
          count: { $sum: 1 },
          avgPrice: { $avg: '$regularPrice' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // University distribution for student accommodations
    const universityStats = await Listing.aggregate([
      {
        $match: { 
          propertyCategory: 'student',
          nearestInstitution: { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: '$nearestInstitution',
          count: { $sum: 1 },
          avgPrice: { $avg: '$regularPrice' },
          avgDistance: { $avg: '$distanceToInstitution' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          landlords: totalLandlords,
          tenants: totalTenants,
          students: totalStudents
        },
        listings: {
          total: totalListings,
          active: activeListings,
          flagged: flaggedListings,
          student: studentListings
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          completed: completedBookings
        },
        subscriptions: {
          paid: paidSubscriptions
        }
      },
      recentActivities: {
        users: recentUsers,
        listings: recentListings
      },
      analytics: {
        locationHeatmap: locationStats,
        universityDistribution: universityStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get users with pagination, search, and filtering
export const getUsers = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access user management'));
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';

    // Build query
    let query = {};

    // Add search if provided
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Add role filter if provided
    if (role) {
      query.role = role;
    }

    // Count total matching documents for pagination
    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // Get users
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires -twoFactorSecret');

    // Add listing count to each user
    const usersWithListingCount = await Promise.all(
      users.map(async (user) => {
        const listingsCount = await Listing.countDocuments({ userRef: user._id });
        return {
          ...user._doc,
          listingsCount
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        users: usersWithListingCount,
        page,
        limit,
        totalPages,
        total
      }
    });
  } catch (error) {
    next(error);
  }
};

// Toggle user active status
export const toggleUserStatus = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to manage users'));
    }

    const { userId, active } = req.body;

    if (!userId) {
      return next(errorHandler(400, 'User ID is required'));
    }

    // Find user and update active status
    const user = await User.findByIdAndUpdate(
      userId,
      { active },
      { new: true }
    ).select('-password -refreshToken -resetPasswordToken -resetPasswordExpires -twoFactorSecret');

    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// Update user role
export const updateUserRole = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to manage user roles'));
    }

    const { userId, role } = req.body;

    if (!userId || !role) {
      return next(errorHandler(400, 'User ID and role are required'));
    }

    // Validate role
    const validRoles = ['admin', 'landlord', 'tenant', 'student'];
    if (!validRoles.includes(role)) {
      return next(errorHandler(400, 'Invalid role'));
    }

    // Find user and update role
    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password -refreshToken -resetPasswordToken -resetPasswordExpires -twoFactorSecret');

    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// Delete user
export const deleteUser = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to delete users'));
    }

    const userId = req.params.id;

    if (!userId) {
      return next(errorHandler(400, 'User ID is required'));
    }

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    // Delete user's listings
    await Listing.deleteMany({ userRef: userId });

    // Delete user's inquiries
    await Inquiry.deleteMany({ userRef: userId });

    // Delete user's applications
    await Application.deleteMany({ userRef: userId });

    // Delete user's favorites
    await Favorite.deleteMany({ userRef: userId });

    // Delete the user
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: 'User and all associated data deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get analytics data with time range filtering
export const getAnalytics = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access analytics'));
    }

    const timeRange = req.query.timeRange || 'week';
    let dateFilter = {};
    const now = new Date();

    // Set date filter based on time range
    switch (timeRange) {
      case 'week':
        dateFilter = { createdAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
        break;
      case 'month':
        dateFilter = { createdAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
        break;
      case 'year':
        dateFilter = { createdAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } };
        break;
      default:
        dateFilter = {};
    }

    // Get counts with date filter
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ active: true });
    const totalListings = await Listing.countDocuments();
    const activeListings = await Listing.countDocuments({ active: true });
    const totalInquiries = await Inquiry.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Get new users in time period
    const newUsers = await User.countDocuments({ ...dateFilter });

    // Get new listings in time period
    const newListings = await Listing.countDocuments({ ...dateFilter });

    // Get new inquiries in time period
    const newInquiries = await Inquiry.countDocuments({ ...dateFilter });

    // Get new applications in time period
    const newApplications = await Application.countDocuments({ ...dateFilter });

    // Get users by role
    const usersByRole = {
      admin: await User.countDocuments({ role: 'admin' }),
      landlord: await User.countDocuments({ role: 'landlord' }),
      tenant: await User.countDocuments({ role: 'tenant' }),
      student: await User.countDocuments({ role: 'student' })
    };

    // Get listings by type
    const listingsByType = {
      rent: await Listing.countDocuments({ type: 'rent' }),
      sale: await Listing.countDocuments({ type: 'sale' })
    };

    // Get recent activity with time filter
    const recentActivity = [];

    // Get recent users with time filter
    const recentUsers = await User.find(dateFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .select('username role createdAt');

    // Get recent listings with time filter
    const recentListings = await Listing.find(dateFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name type createdAt userRef');

    // Get recent inquiries with time filter
    const recentInquiries = await Inquiry.find(dateFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .select('subject createdAt userRef listingRef');

    // Get recent applications with time filter
    const recentApplications = await Application.find(dateFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .select('status createdAt userRef listingRef');

    // Format recent activity
    for (const user of recentUsers) {
      recentActivity.push({
        type: 'user_created',
        description: `New ${user.role} account created: ${user.username}`,
        timestamp: user.createdAt
      });
    }

    for (const listing of recentListings) {
      recentActivity.push({
        type: 'listing_created',
        description: `New listing created: ${listing.name} (${listing.type})`,
        timestamp: listing.createdAt
      });
    }

    for (const inquiry of recentInquiries) {
      recentActivity.push({
        type: 'inquiry_created',
        description: `New inquiry received: ${inquiry.subject}`,
        timestamp: inquiry.createdAt
      });
    }

    for (const application of recentApplications) {
      recentActivity.push({
        type: 'application_created',
        description: `New application received with status: ${application.status}`,
        timestamp: application.createdAt
      });
    }

    // Sort all activity by timestamp (newest first)
    recentActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalListings,
        activeListings,
        totalInquiries,
        totalApplications,
        newUsers,
        newListings,
        newInquiries,
        newApplications,
        usersByRole,
        listingsByType,
        recentActivity: recentActivity.slice(0, 20) // Limit to 20 most recent activities
      }
    });
  } catch (error) {
    next(error);
  }
};

// Flag or unflag a listing
export const flagListing = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'Access denied. Admin role required.'));
    }

    const { listingId } = req.params;
    const { flagged, flagReason, adminNotes } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    listing.flagged = flagged;
    if (flagged) {
      listing.flagReason = flagReason;
      listing.adminNotes = adminNotes;
    } else {
      listing.flagReason = undefined;
      listing.adminNotes = undefined;
    }

    await listing.save();

    res.status(200).json({
      success: true,
      message: `Listing ${flagged ? 'flagged' : 'unflagged'} successfully`,
      listing
    });
  } catch (error) {
    next(error);
  }
};

// Get all flagged listings
export const getFlaggedListings = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'Access denied. Admin role required.'));
    }

    const { page = 1, limit = 10, flagReason } = req.query;

    let query = { flagged: true };
    if (flagReason) {
      query.flagReason = flagReason;
    }

    const skip = (page - 1) * limit;

    const flaggedListings = await Listing.find(query)
      .populate('userRef', 'username email businessName')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalFlagged = await Listing.countDocuments(query);

    res.status(200).json({
      success: true,
      listings: flaggedListings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalFlagged / limit),
        totalListings: totalFlagged
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get location heatmap data
export const getLocationHeatmap = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'Access denied. Admin role required.'));
    }

    const { timeframe = '30' } = req.query;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(timeframe));

    const locationData = await Listing.aggregate([
      {
        $match: {
          createdAt: { $gte: cutoffDate },
          'location.coordinates': { $exists: true }
        }
      },
      {
        $group: {
          _id: {
            city: '$location.city',
            coordinates: '$location.coordinates'
          },
          listingCount: { $sum: 1 },
          totalViews: { $sum: '$totalViews' },
          totalFavorites: { $sum: '$totalFavorites' },
          avgPrice: { $avg: '$regularPrice' }
        }
      },
      {
        $project: {
          city: '$_id.city',
          coordinates: '$_id.coordinates',
          listingCount: 1,
          totalViews: 1,
          totalFavorites: 1,
          avgPrice: { $round: ['$avgPrice', 2] },
          popularityScore: {
            $add: [
              { $multiply: ['$totalViews', 0.3] },
              { $multiply: ['$totalFavorites', 0.7] }
            ]
          }
        }
      },
      { $sort: { popularityScore: -1 } }
    ]);

    res.status(200).json({
      success: true,
      locationHeatmap: locationData,
      timeframe: parseInt(timeframe)
    });
  } catch (error) {
    next(error);
  }
};

// Manage user subscriptions
export const updateUserSubscription = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return next(errorHandler(403, 'Access denied. Admin role required.'));
    }

    const { userId } = req.params;
    const { subscriptionTier, duration } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    user.subscriptionTier = subscriptionTier;
    
    if (subscriptionTier !== 'free') {
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + duration);
      user.subscriptionExpiry = expiryDate;
    } else {
      user.subscriptionExpiry = undefined;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User subscription updated successfully',
      user: {
        id: user._id,
        subscriptionTier: user.subscriptionTier,
        subscriptionExpiry: user.subscriptionExpiry
      }
    });
  } catch (error) {
    next(error);
  }
};