import Booking from '../models/booking.model.js';
import Chat from '../models/chat.model.js';
import Listing from '../models/listing.model.js';
import User from '../models/user.model.js';
import { errorHandler } from '../utilis/error.js';

// Book a viewing
export const bookViewing = async (req, res, next) => {
  try {
    const { listingId, scheduledDate, scheduledTime, notes, communicationMethod } = req.body;
    const tenantId = req.user.id;

    // Check if listing exists and get landlord info
    const listing = await Listing.findById(listingId).populate('userRef');
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Check if user already has a pending/confirmed booking for this listing
    const existingBooking = await Booking.findOne({
      listingId,
      tenantId,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingBooking) {
      return next(errorHandler(400, 'You already have an active booking for this property'));
    }

    const booking = new Booking({
      listingId,
      tenantId,
      landlordId: listing.userRef,
      bookingType: 'viewing',
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      notes,
      communicationMethod: communicationMethod || 'in-app'
    });

    await booking.save();

    // Create or update chat for this inquiry
    let chat = await Chat.findOne({
      'participants.userId': { $all: [tenantId, listing.userRef] },
      listingId
    });

    if (!chat) {
      chat = new Chat({
        participants: [
          { userId: tenantId, role: req.user.role },
          { userId: listing.userRef, role: 'landlord' }
        ],
        listingId,
        chatType: 'booking',
        messages: [{
          senderId: tenantId,
          content: `I would like to schedule a viewing for ${listing.name} on ${scheduledDate} at ${scheduledTime}.${notes ? ` Note: ${notes}` : ''}`,
          messageType: 'text'
        }],
        lastMessage: {
          content: `Viewing request for ${listing.name}`,
          timestamp: new Date(),
          senderId: tenantId
        }
      });
      await chat.save();
    }

    res.status(201).json({
      success: true,
      message: 'Viewing booked successfully',
      booking
    });
  } catch (error) {
    next(error);
  }
};

// Get user's bookings
export const getMyBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, type } = req.query;

    let query = {};
    if (req.user.role === 'landlord') {
      query.landlordId = userId;
    } else {
      query.tenantId = userId;
    }

    if (status) query.status = status;
    if (type) query.bookingType = type;

    const bookings = await Booking.find(query)
      .populate('listingId', 'name address imageUrls regularPrice type')
      .populate('tenantId', 'username email phoneNumber')
      .populate('landlordId', 'username email phoneNumber businessName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings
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

    // Send notification to tenant
    // TODO: Implement notification system

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    next(error);
  }
};

// Search properties with advanced filters
export const searchProperties = async (req, res, next) => {
  try {
    const {
      searchTerm,
      type,
      university,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      amenities,
      location,
      propertyCategory,
      sort,
      page = 1,
      limit = 9
    } = req.query;

    let query = { active: true };

    // Basic filters
    if (searchTerm) {
      query.$or = [
        { name: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } },
        { address: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    if (type && type !== 'all') query.type = type;
    if (propertyCategory && propertyCategory !== 'all') query.propertyCategory = propertyCategory;
    if (university) query.nearestInstitution = university;
    if (bedrooms) query.bedrooms = { $gte: parseInt(bedrooms) };
    if (bathrooms) query.bathrooms = { $gte: parseInt(bathrooms) };

    // Price range
    if (minPrice || maxPrice) {
      query.regularPrice = {};
      if (minPrice) query.regularPrice.$gte = parseInt(minPrice);
      if (maxPrice) query.regularPrice.$lte = parseInt(maxPrice);
    }

    // Amenities filter
    if (amenities) {
      const amenityList = amenities.split(',');
      query.amenities = { $in: amenityList };
    }

    // Location filter
    if (location) {
      query['location.city'] = { $regex: location, $options: 'i' };
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortOption = { regularPrice: 1 };
        break;
      case 'price_desc':
        sortOption = { regularPrice: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'popular':
        sortOption = { totalViews: -1, totalFavorites: -1 };
        break;
    }

    // Promoted listings first
    const promotedListings = await Listing.find({
      ...query,
      isPromoted: true,
      promotionExpiry: { $gt: new Date() }
    })
      .populate('userRef', 'username businessName rating')
      .sort(sortOption)
      .limit(3);

    // Regular listings
    const skip = (page - 1) * limit;
    const regularListings = await Listing.find({
      ...query,
      $or: [
        { isPromoted: false },
        { promotionExpiry: { $lte: new Date() } },
        { isPromoted: { $exists: false } }
      ]
    })
      .populate('userRef', 'username businessName rating')
      .sort(sortOption)
      .skip(skip)
      .limit(limit - promotedListings.length);

    const totalListings = await Listing.countDocuments(query);
    const totalPages = Math.ceil(totalListings / limit);

    const allListings = [...promotedListings, ...regularListings];

    res.status(200).json({
      success: true,
      listings: allListings,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalListings,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get property details with distance calculation for students
export const getPropertyDetails = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { university } = req.query;

    const listing = await Listing.findById(listingId)
      .populate('userRef', 'username businessName rating phoneNumber whatsappNumber');

    if (!listing) {
      return next(errorHandler(404, 'Property not found'));
    }

    // Increment view count
    listing.totalViews += 1;
    await listing.save();

    // If user is a student and university is provided, calculate distance
    let distanceInfo = null;
    if (university && listing.location.coordinates) {
      // TODO: Implement actual distance calculation using university coordinates
      distanceInfo = {
        university,
        distance: listing.distanceToInstitution || 'Unknown',
        transportOptions: ['Bus', 'Taxi', 'Walking']
      };
    }

    res.status(200).json({
      success: true,
      listing,
      distanceInfo
    });
  } catch (error) {
    next(error);
  }
};

// Get saved favorites
export const getFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const favorites = await Favorite.find({ userId })
      .populate({
        path: 'listingId',
        populate: {
          path: 'userRef',
          select: 'username businessName'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      favorites: favorites.map(fav => fav.listingId)
    });
  } catch (error) {
    next(error);
  }
};
