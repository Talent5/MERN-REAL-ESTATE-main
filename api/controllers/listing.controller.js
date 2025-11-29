import { ObjectId } from 'mongodb';
import Listing from '../models/listing.model.js';
import { errorHandler } from '../utilis/error.js';
import { createLogger } from '../utilis/logger.js';
import { createClient } from 'redis';

const logger = createLogger('listing.controller');

// Initialize Redis client if REDIS_URL is available
let redisClient;
try {
  if (process.env.REDIS_URL) {
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.connect().catch(err => {
      logger.error('Redis connection failed', { error: err.message });
      redisClient = null;
    });
    
    redisClient.on('error', (err) => {
      logger.error('Redis client error', { error: err.message });
    });
    
    logger.info('Redis client initialized for listing caching');
  }
} catch (error) {
  logger.error('Redis initialization error', { error: error.message });
  redisClient = null;
}

// Cache TTL settings
const CACHE_TTL = {
  LISTING_DETAIL: 60 * 30, // 30 minutes for individual listing
  LISTING_SEARCH: 60 * 5,  // 5 minutes for search results
  USER_LISTINGS: 60 * 10   // 10 minutes for user listings
};

/**
 * Create a new property listing
 */
export const createListing = async (req, res, next) => {
  try {
    // Data validation
    if (!req.body.name || !req.body.description) {
      return next(errorHandler(400, 'Name and description are required'));
    }
    
    // Check for valid price
    if (req.body.regularPrice <= 0) {
      return next(errorHandler(400, 'Regular price must be greater than 0'));
    }
    
    // Add user reference and timestamps
    const listingData = {
      ...req.body,
      userRef: req.userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const listing = await Listing.create(listingData);
    
    // Invalidate related caches
    if (redisClient) {
      try {
        // Clear user listings cache
        await redisClient.del(`user-listings:${req.userId}`);
        
        // Clear any search caches that could include this new listing
        const searchKeys = await redisClient.keys('listing-search:*');
        if (searchKeys.length > 0) {
          await redisClient.del(searchKeys);
          logger.debug('Cleared search caches after new listing creation');
        }
      } catch (cacheError) {
        logger.error('Cache invalidation error', { error: cacheError.message });
      }
    }
    
    logger.info('New listing created', { 
      listingId: listing._id, 
      userId: req.userId,
      listingType: listing.type
    });
    
    return res.status(201).json(listing);
  } catch (error) {
    logger.error('Error creating listing', { error: error.message });
    next(error);
  }
};

/**
 * Delete a property listing
 */
export const deleteListing = async (req, res, next) => {
  try {
    const listingId = req.params.id;
    
    // Validate listing ID
    if (!ObjectId.isValid(listingId)) {
      return next(errorHandler(400, 'Invalid listing ID format'));
    }
    
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }
    
    // Authorization check
    if (req.userId !== listing.userRef) {
      logger.warn('Unauthorized deletion attempt', { 
        listingId, 
        requestUserId: req.userId, 
        ownerUserId: listing.userRef 
      });
      return next(errorHandler(403, 'You can only delete your own listings'));
    }

    await Listing.findByIdAndDelete(listingId);
    
    // Invalidate caches
    if (redisClient) {
      try {
        // Remove listing detail cache
        await redisClient.del(`listing:${listingId}`);
        
        // Remove from user listings cache
        await redisClient.del(`user-listings:${req.userId}`);
        
        // Clear any search caches
        const searchKeys = await redisClient.keys('listing-search:*');
        if (searchKeys.length > 0) {
          await redisClient.del(searchKeys);
        }
      } catch (cacheError) {
        logger.error('Cache invalidation error after deletion', { error: cacheError.message });
      }
    }
    
    logger.info('Listing deleted', { listingId, userId: req.userId });
    
    res.status(200).json({ 
      success: true,
      message: 'Listing deleted successfully' 
    });
  } catch (error) {
    logger.error('Error deleting listing', { 
      listingId: req.params.id, 
      error: error.message 
    });
    next(error);
  }
};

/**
 * Update a property listing
 */
export const updateListing = async (req, res, next) => {
  try {
    const listingId = req.params.id;
    
    // Validate listing ID
    if (!ObjectId.isValid(listingId)) {
      return next(errorHandler(400, 'Invalid listing ID format'));
    }
    
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Authorization check
    if (req.userId !== listing.userRef) {
      logger.warn('Unauthorized update attempt', { 
        listingId, 
        requestUserId: req.userId, 
        ownerUserId: listing.userRef 
      });
      return next(errorHandler(403, 'You can only update your own listings'));
    }

    // Prepare update data
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    const updatedListing = await Listing.findByIdAndUpdate(
      listingId,
      updateData,
      { new: true, runValidators: true }
    );
    
    // Invalidate caches
    if (redisClient) {
      try {
        // Update listing detail cache with new data
        await redisClient.set(
          `listing:${listingId}`, 
          JSON.stringify(updatedListing),
          { EX: CACHE_TTL.LISTING_DETAIL }
        );
        
        // Invalidate user listings cache
        await redisClient.del(`user-listings:${req.userId}`);
        
        // Clear search caches
        const searchKeys = await redisClient.keys('listing-search:*');
        if (searchKeys.length > 0) {
          await redisClient.del(searchKeys);
        }
      } catch (cacheError) {
        logger.error('Cache invalidation error after update', { error: cacheError.message });
      }
    }
    
    logger.info('Listing updated', { listingId, userId: req.userId });
    
    res.status(200).json(updatedListing);
  } catch (error) {
    logger.error('Error updating listing', { 
      listingId: req.params.id, 
      error: error.message 
    });
    next(error);
  }
};

/**
 * Get a single listing by ID (with caching)
 */
export const getListing = async (req, res, next) => {
  try {
    const listingId = req.params.id;
    
    // Validate listing ID format
    if (!ObjectId.isValid(listingId)) {
      return next(errorHandler(400, 'Invalid listing ID format'));
    }

    // Try to get from cache
    if (redisClient) {
      try {
        const cachedListing = await redisClient.get(`listing:${listingId}`);
        if (cachedListing) {
          logger.debug('Listing retrieved from cache', { listingId });
          return res.json(JSON.parse(cachedListing));
        }
      } catch (cacheError) {
        logger.warn('Cache retrieval error', { error: cacheError.message });
      }
    }

    // Get from database if not in cache
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Store in cache for future requests
    if (redisClient) {
      try {
        await redisClient.set(
          `listing:${listingId}`, 
          JSON.stringify(listing), 
          { EX: CACHE_TTL.LISTING_DETAIL }
        );
      } catch (cacheError) {
        logger.warn('Cache storage error', { error: cacheError.message });
      }
    }

    // Increment view count in database (but don't wait for it)
    Listing.findByIdAndUpdate(
      listingId, 
      { $inc: { viewCount: 1 } },
      { new: false }
    ).catch(err => {
      logger.error('Error incrementing view count', { listingId, error: err.message });
    });

    res.json(listing);
  } catch (error) {
    logger.error('Error retrieving listing', { 
      listingId: req.params.id, 
      error: error.message 
    });
    next(error);
  }
};

/**
 * Get all listings for a specific user (with caching)
 */
export const getUserListings = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Try to get from cache
    if (redisClient) {
      try {
        const cachedListings = await redisClient.get(`user-listings:${userId}`);
        if (cachedListings) {
          logger.debug('User listings retrieved from cache', { userId });
          return res.status(200).json(JSON.parse(cachedListings));
        }
      } catch (cacheError) {
        logger.warn('Cache retrieval error for user listings', { error: cacheError.message });
      }
    }

    // Get from database if not in cache
    const listings = await Listing.find({ userRef: userId }).sort({ createdAt: -1 });
    
    // Store in cache for future requests
    if (redisClient) {
      try {
        await redisClient.set(
          `user-listings:${userId}`, 
          JSON.stringify(listings), 
          { EX: CACHE_TTL.USER_LISTINGS }
        );
      } catch (cacheError) {
        logger.warn('Cache storage error for user listings', { error: cacheError.message });
      }
    }
    
    res.status(200).json(listings);
  } catch (error) {
    logger.error('Error retrieving user listings', { 
      userId: req.params.id, 
      error: error.message 
    });
    next(error);
  }
};

/**
 * Get listings with filtering, sorting, and pagination (with caching)
 */
export const getListings = async (req, res, next) => {
  try {
    // Parse query parameters with defaults
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = parseInt(req.query.startIndex) || 0;
    
    // Generate a cache key based on the query parameters
    const cacheKey = `listing-search:${JSON.stringify(req.query)}`;
    
    // Try to get from cache
    if (redisClient) {
      try {
        const cachedResults = await redisClient.get(cacheKey);
        if (cachedResults) {
          logger.debug('Search results retrieved from cache', { 
            query: req.query,
            resultCount: JSON.parse(cachedResults).length
          });
          return res.status(200).json(JSON.parse(cachedResults));
        }
      } catch (cacheError) {
        logger.warn('Cache retrieval error for search', { error: cacheError.message });
      }
    }
    
    // Build filter conditions
    const filters = buildSearchFilters(req.query);
    
    // Sort parameters
    const sort = req.query.sort || 'createdAt';
    const order = req.query.order || 'desc';
    
    // Execute the search query
    const listings = await Listing.find(filters)
      .sort({ [sort]: order === 'asc' ? 1 : -1 })
      .limit(limit)
      .skip(startIndex);
    
    // Get total count for pagination (if requested)
    let totalCount = null;
    if (req.query.count === 'true') {
      totalCount = await Listing.countDocuments(filters);
    }
    
    // Response object
    const response = totalCount !== null 
      ? { listings, totalCount, page: Math.floor(startIndex / limit) + 1 }
      : listings;
    
    // Cache the results
    if (redisClient) {
      try {
        await redisClient.set(
          cacheKey, 
          JSON.stringify(response), 
          { EX: CACHE_TTL.LISTING_SEARCH }
        );
      } catch (cacheError) {
        logger.warn('Cache storage error for search results', { error: cacheError.message });
      }
    }
    
    logger.debug('Search executed', { 
      filters, 
      resultCount: listings.length,
      totalCount
    });
    
    return res.status(200).json(response);
  } catch (error) {
    logger.error('Error searching listings', { error: error.message, query: req.query });
    next(error);
  }
};

/**
 * Helper function to build search filters from query parameters
 */
const buildSearchFilters = (query) => {
  // Process offer filter
  let offer = query.offer;
  if (offer === undefined || offer === 'false') {
    offer = { $in: [false, true] };
  } else {
    offer = offer === 'true';
  }

  // Process furnished filter
  let furnished = query.furnished;
  if (furnished === undefined || furnished === 'false') {
    furnished = { $in: [false, true] };
  } else {
    furnished = furnished === 'true';
  }

  // Process parking filter
  let parking = query.parking;
  if (parking === undefined || parking === 'false') {
    parking = { $in: [false, true] };
  } else {
    parking = parking === 'true';
  }

  // Process type filter
  let type = query.type;
  if (type === undefined || type === 'all') {
    type = { $in: ['sale', 'rent'] };
  }

  // Process search term
  const searchTerm = query.searchTerm || '';
  
  // Process price range
  const priceFilters = {};
  if (query.minPrice) {
    priceFilters.regularPrice = { $gte: parseInt(query.minPrice) };
  }
  
  if (query.maxPrice) {
    priceFilters.regularPrice = { 
      ...(priceFilters.regularPrice || {}),
      $lte: parseInt(query.maxPrice)
    };
  }
  
  // Process bedrooms/bathrooms filters
  const roomFilters = {};
  if (query.bedrooms) {
    roomFilters.bedrooms = { $gte: parseInt(query.bedrooms) };
  }
  
  if (query.bathrooms) {
    roomFilters.bathrooms = { $gte: parseInt(query.bathrooms) };
  }
  
  // Process location-based search
  const locationFilters = {};
  if (query.city) {
    locationFilters.city = { $regex: query.city, $options: 'i' };
  }
  
  if (query.state) {
    locationFilters.state = { $regex: query.state, $options: 'i' };
  }
  
  if (query.country) {
    locationFilters.country = { $regex: query.country, $options: 'i' };
  }
  
  // For student-specific listings
  const studentFilters = {};
  if (query.university) {
    studentFilters.university = { $regex: query.university, $options: 'i' };
  }
  
  if (query.studentOnly === 'true') {
    studentFilters.studentOnly = true;
  }
  
  // Combine all filters
  return {
    $and: [
      { name: { $regex: searchTerm, $options: 'i' } },
      { type },
      { offer },
      { furnished },
      { parking },
      { ...priceFilters },
      { ...roomFilters },
      { ...locationFilters },
      { ...studentFilters }
    ]
  };
};

