import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';
import Inquiry from '../models/inquiry.model.js';
import Application from '../models/application.model.js';
import Favorite from '../models/favorite.model.js';
import Booking from '../models/booking.model.js';
import Chat from '../models/chat.model.js';
import Rating from '../models/rating.model.js';
import { errorHandler } from '../utilis/error.js';
import mongoose from 'mongoose';

// Get landlord dashboard data
export const getDashboard = async (req, res, next) => {
  try {
    const landlordId = req.user.id;

    // Get statistics
    const totalListings = await Listing.countDocuments({ 
      userRef: landlordId, 
      active: true 
    });
    
    const totalBookings = await Booking.countDocuments({ 
      landlordId,
      bookingType: 'viewing'
    });
    
    const pendingBookings = await Booking.countDocuments({ 
      landlordId,
      status: 'pending'
    });

    const totalViews = await Listing.aggregate([
      { $match: { userRef: landlordId } },
      { $group: { _id: null, totalViews: { $sum: '$totalViews' } } }
    ]);

    // Recent bookings
    const recentBookings = await Booking.find({ landlordId })
      .populate('listingId', 'name address')
      .populate('tenantId', 'username email phoneNumber')
      .sort({ createdAt: -1 })
      .limit(5);

    // Top performing listings
    const topListings = await Listing.find({ userRef: landlordId })
      .sort({ totalViews: -1, totalFavorites: -1 })
      .limit(3)
      .select('name totalViews totalFavorites regularPrice');

    // Monthly stats
    const monthlyStats = await Booking.aggregate([
      {
        $match: {
          landlordId: new mongoose.Types.ObjectId(landlordId),
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          bookings: { $sum: 1 },
          viewings: {
            $sum: {
              $cond: [{ $eq: ['$bookingType', 'viewing'] }, 1, 0]
            }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalListings,
        totalBookings,
        pendingBookings,
        totalViews: totalViews[0]?.totalViews || 0
      },
      recentBookings,
      topListings,
      monthlyStats
    });
  } catch (error) {
    next(error);
  }
};

// Get landlord inquiries
export const getLandlordInquiries = async (req, res, next) => {
  try {
    // Check if user is landlord or admin
    if (req.user.role !== 'landlord' && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access landlord inquiries'));
    }

    const userId = req.query.userId || req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    // If requesting inquiries for another user, ensure requester is admin
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access other landlords\'s inquiries'));
    }

    // Get user's listings
    const listings = await Listing.find({ userRef: userId }).select('_id');
    const listingIds = listings.map(listing => listing._id);

    // Get total count for pagination
    const total = await Inquiry.countDocuments({ listingRef: { $in: listingIds } });
    const totalPages = Math.ceil(total / limit);

    // Get inquiries for user's listings with pagination
    const inquiries = await Inquiry.find({ listingRef: { $in: listingIds } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userRef', 'username email avatar')
      .populate('listingRef', 'name imageUrls');

    res.status(200).json({
      success: true,
      data: {
        inquiries,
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

// Get landlord applications
export const getLandlordApplications = async (req, res, next) => {
  try {
    // Check if user is landlord or admin
    if (req.user.role !== 'landlord' && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access landlord applications'));
    }

    const userId = req.query.userId || req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;
    const status = req.query.status || '';

    // If requesting applications for another user, ensure requester is admin
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access other landlords\'s applications'));
    }

    // Get user's listings
    const listings = await Listing.find({ userRef: userId }).select('_id');
    const listingIds = listings.map(listing => listing._id);

    // Build query
    let query = { listingRef: { $in: listingIds } };
    if (status) {
      query.status = status;
    }

    // Get total count for pagination
    const total = await Application.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // Get applications for user's listings with pagination
    const applications = await Application.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userRef', 'username email avatar')
      .populate('listingRef', 'name imageUrls');

    res.status(200).json({
      success: true,
      data: {
        applications,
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

// Update application status
export const updateApplicationStatus = async (req, res, next) => {
  try {
    // Check if user is landlord or admin
    if (req.user.role !== 'landlord' && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to update application status'));
    }

    const { applicationId, status } = req.body;

    if (!applicationId || !status) {
      return next(errorHandler(400, 'Application ID and status are required'));
    }

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected', 'withdrawn'];
    if (!validStatuses.includes(status)) {
      return next(errorHandler(400, 'Invalid status'));
    }

    // Get application
    const application = await Application.findById(applicationId)
      .populate('listingRef', 'userRef');

    if (!application) {
      return next(errorHandler(404, 'Application not found'));
    }

    // Check if user is the owner of the listing
    if (application.listingRef.userRef.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to update this application'));
    }

    // Update application status
    application.status = status;
    application.updatedAt = Date.now();
    await application.save();

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// Get landlord analytics
export const getLandlordAnalytics = async (req, res, next) => {
  try {
    // Check if user is landlord or admin
    if (req.user.role !== 'landlord' && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access landlord analytics'));
    }

    const userId = req.query.userId || req.user.id;
    const timeRange = req.query.timeRange || 'month'; // week, month, year, all

    // If requesting analytics for another user, ensure requester is admin
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return next(errorHandler(403, 'You are not authorized to access other landlords\'s analytics'));
    }

    // Set date filter based on time range
    let dateFilter = {};
    const now = new Date();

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

    // Get user's listings
    const listings = await Listing.find({ userRef: userId, ...dateFilter });
    const listingIds = listings.map(listing => listing._id);

    // Get inquiries for user's listings with date filter
    const inquiries = await Inquiry.find({ 
      listingRef: { $in: listingIds },
      ...dateFilter
    });

    // Get applications for user's listings with date filter
    const applications = await Application.find({ 
      listingRef: { $in: listingIds },
      ...dateFilter
    });

    // Get favorites for user's listings with date filter
    const favorites = await Favorite.find({ 
      listingRef: { $in: listingIds },
      ...dateFilter
    });

    // Calculate statistics
    const totalListings = listings.length;
    const totalViews = listings.reduce((total, listing) => total + (listing.views || 0), 0);
    const totalInquiries = inquiries.length;
    const totalApplications = applications.length;
    const totalFavorites = favorites.length;

    // Calculate listings by type
    const listingsByType = {
      rent: listings.filter(listing => listing.type === 'rent').length,
      sale: listings.filter(listing => listing.type === 'sale').length
    };

    // Calculate applications by status
    const applicationsByStatus = {
      pending: applications.filter(app => app.status === 'pending').length,
      approved: applications.filter(app => app.status === 'approved').length,
      rejected: applications.filter(app => app.status === 'rejected').length,
      withdrawn: applications.filter(app => app.status === 'withdrawn').length
    };

    // Get most viewed listings
    const mostViewedListings = [...listings]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 5)
      .map(listing => ({
        id: listing._id,
        name: listing.name,
        views: listing.views || 0,
        type: listing.type,
        price: listing.regularPrice,
        imageUrl: listing.imageUrls[0] || ''
      }));

    res.status(200).json({
      success: true,
      data: {
        totalListings,
        totalViews,
        totalInquiries,
        totalApplications,
        totalFavorites,
        listingsByType,
        applicationsByStatus,
        mostViewedListings
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get landlord's booking calendar
export const getBookingCalendar = async (req, res, next) => {
  try {
    const landlordId = req.user.id;
    const { month, year } = req.query;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const bookings = await Booking.find({
      landlordId,
      bookingType: 'viewing',
      scheduledDate: {
        $gte: startDate,
        $lte: endDate
      }
    })
      .populate('listingId', 'name address')
      .populate('tenantId', 'username email phoneNumber')
      .sort({ scheduledDate: 1, scheduledTime: 1 });

    // Group bookings by date
    const calendar = {};
    bookings.forEach(booking => {
      const date = booking.scheduledDate.toISOString().split('T')[0];
      if (!calendar[date]) {
        calendar[date] = [];
      }
      calendar[date].push(booking);
    });

    res.status(200).json({
      success: true,
      calendar,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

// Promote a listing
export const promoteListing = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { promotionType, duration } = req.body; // duration in days
    const landlordId = req.user.id;

    const listing = await Listing.findOne({
      _id: listingId,
      userRef: landlordId
    });

    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Check subscription tier for promotion limits
    const user = await User.findById(landlordId);
    const promotionPrices = {
      'top-listing': { free: 0, basic: 5, premium: 0 },
      'featured': { free: 10, basic: 7, premium: 3 },
      'urgent': { free: 15, basic: 10, premium: 5 }
    };

    const price = promotionPrices[promotionType][user.subscriptionTier];
    
    // TODO: Implement payment processing here
    
    listing.isPromoted = true;
    listing.promotionType = promotionType;
    listing.promotionExpiry = new Date(Date.now() + duration * 24 * 60 * 60 * 1000);
    
    await listing.save();

    // Record payment
    user.paymentHistory.push({
      amount: price,
      date: new Date(),
      type: `promotion-${promotionType}`,
      status: 'completed'
    });
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Listing promoted successfully',
      listing
    });
  } catch (error) {
    next(error);
  }
};

// Update booking status (for landlords)
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { status, notes } = req.body;
    const landlordId = req.user.id;

    const booking = await Booking.findOne({
      _id: bookingId,
      landlordId
    });

    if (!booking) {
      return next(errorHandler(404, 'Booking not found'));
    }

    booking.status = status;
    if (notes) booking.notes = notes;

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    next(error);
  }
};

// Get payment tracking
export const getPaymentTracking = async (req, res, next) => {
  try {
    const landlordId = req.user.id;

    // Get all rent bookings for this landlord
    const rentBookings = await Booking.find({
      landlordId,
      bookingType: 'rent'
    })
      .populate('tenantId', 'username email phoneNumber')
      .populate('listingId', 'name address regularPrice')
      .sort({ moveInDate: -1 });

    // Calculate payment statuses
    const paymentSummary = {
      totalExpected: 0,
      totalReceived: 0,
      totalPending: 0,
      overdue: 0
    };

    rentBookings.forEach(booking => {
      paymentSummary.totalExpected += booking.totalAmount || 0;
      if (booking.paymentStatus === 'full') {
        paymentSummary.totalReceived += booking.totalAmount || 0;
      } else if (booking.paymentStatus === 'partial') {
        paymentSummary.totalReceived += (booking.totalAmount || 0) * 0.5;
        paymentSummary.totalPending += (booking.totalAmount || 0) * 0.5;
      } else {
        paymentSummary.totalPending += booking.totalAmount || 0;
      }
    });

    res.status(200).json({
      success: true,
      rentBookings,
      paymentSummary
    });
  } catch (error) {
    next(error);
  }
};

// Rate a tenant
export const rateTenant = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { listingId, rating, review, categories } = req.body;
    const landlordId = req.user.id;

    // Check if landlord already rated this tenant for this listing
    const existingRating = await Rating.findOne({
      raterId: landlordId,
      ratedUserId: tenantId,
      listingId
    });

    if (existingRating) {
      return next(errorHandler(400, 'You have already rated this tenant for this property'));
    }

    const newRating = new Rating({
      raterId: landlordId,
      ratedUserId: tenantId,
      listingId,
      ratingType: 'tenant',
      rating,
      review,
      categories,
      isVerified: true
    });

    await newRating.save();

    // Update tenant's overall rating
    const allRatings = await Rating.find({
      ratedUserId: tenantId,
      ratingType: 'tenant'
    });

    const tenant = await User.findById(tenantId);
    tenant.rating.average = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
    tenant.rating.count = allRatings.length;
    await tenant.save();

    res.status(201).json({
      success: true,
      message: 'Tenant rated successfully',
      rating: newRating
    });
  } catch (error) {
    next(error);
  }
};

// Send message to tenant
export const sendMessageToTenant = async (req, res, next) => {
  try {
    const { tenantId, listingId, content, messageType = 'text' } = req.body;
    const landlordId = req.user.id;

    let chat = await Chat.findOne({
      'participants.userId': { $all: [landlordId, tenantId] },
      listingId
    });

    if (!chat) {
      chat = new Chat({
        participants: [
          { userId: landlordId, role: 'landlord' },
          { userId: tenantId, role: req.body.tenantRole || 'tenant' }
        ],
        listingId,
        chatType: 'inquiry'
      });
    }

    const newMessage = {
      senderId: landlordId,
      content,
      messageType,
      timestamp: new Date()
    };

    chat.messages.push(newMessage);
    chat.lastMessage = {
      content,
      timestamp: new Date(),
      senderId: landlordId
    };

    await chat.save();

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      chat
    });
  } catch (error) {
    next(error);
  }
};