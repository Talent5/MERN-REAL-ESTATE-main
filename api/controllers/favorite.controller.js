import Favorite from '../models/favorite.model.js';
import Listing from '../models/listing.model.js';
import { errorHandler } from '../utilis/error.js';

// Add to favorites
export const addToFavorites = async (req, res, next) => {
  try {
    const { listingId, notes, tags, priority } = req.body;
    const userId = req.user.id;

    // Check if listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({ user: userId, listing: listingId });
    if (existingFavorite) {
      return next(errorHandler(400, 'Listing already in favorites'));
    }

    const favorite = new Favorite({
      user: userId,
      listing: listingId,
      notes,
      tags,
      priority
    });

    await favorite.save();

    // Update listing favorites count
    await Listing.findByIdAndUpdate(listingId, { $inc: { favorites: 1 } });

    const populatedFavorite = await Favorite.findById(favorite._id)
      .populate('listing', 'name address regularPrice discountPrice offer imageUrls type');

    res.status(201).json({
      success: true,
      message: 'Added to favorites successfully',
      data: populatedFavorite
    });
  } catch (error) {
    next(error);
  }
};

// Remove from favorites
export const removeFromFavorites = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findOneAndDelete({ user: userId, listing: listingId });
    if (!favorite) {
      return next(errorHandler(404, 'Favorite not found'));
    }

    // Update listing favorites count
    await Listing.findByIdAndUpdate(listingId, { $inc: { favorites: -1 } });

    res.status(200).json({
      success: true,
      message: 'Removed from favorites successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get user favorites
export const getUserFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const favorites = await Favorite.find({ user: userId })
      .populate({
        path: 'listing',
        select: 'name description address regularPrice discountPrice offer imageUrls type propertyCategory bedrooms bathrooms location status',
        match: { status: { $ne: 'deleted' } }
      })
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Filter out favorites where listing was deleted
    const validFavorites = favorites.filter(fav => fav.listing);

    const total = await Favorite.countDocuments({ user: userId });

    res.status(200).json({
      success: true,
      data: {
        favorites: validFavorites,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update favorite
export const updateFavorite = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { notes, tags, priority } = req.body;
    const userId = req.user.id;

    const favorite = await Favorite.findOneAndUpdate(
      { user: userId, listing: listingId },
      { notes, tags, priority },
      { new: true, runValidators: true }
    ).populate('listing', 'name address regularPrice discountPrice offer imageUrls type');

    if (!favorite) {
      return next(errorHandler(404, 'Favorite not found'));
    }

    res.status(200).json({
      success: true,
      message: 'Favorite updated successfully',
      data: favorite
    });
  } catch (error) {
    next(error);
  }
};

// Check if listing is favorited
export const checkFavoriteStatus = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findOne({ user: userId, listing: listingId });

    res.status(200).json({
      success: true,
      data: {
        isFavorited: !!favorite,
        favorite: favorite || null
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get favorite statistics
export const getFavoriteStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const stats = await Favorite.aggregate([
      { $match: { user: userId } },
      {
        $lookup: {
          from: 'listings',
          localField: 'listing',
          foreignField: '_id',
          as: 'listingInfo'
        }
      },
      { $unwind: '$listingInfo' },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          byType: {
            $push: '$listingInfo.type'
          },
          byCategory: {
            $push: '$listingInfo.propertyCategory'
          },
          avgPrice: { $avg: '$listingInfo.regularPrice' },
          priceRange: {
            $push: '$listingInfo.regularPrice'
          }
        }
      }
    ]);

    const result = stats[0] || { total: 0, byType: [], byCategory: [], avgPrice: 0, priceRange: [] };

    // Count by type and category
    const typeCount = result.byType.reduce((acc, type) => {
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const categoryCount = result.byCategory.reduce((acc, category) => {
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const priceRange = result.priceRange.sort((a, b) => a - b);
    const minPrice = priceRange[0] || 0;
    const maxPrice = priceRange[priceRange.length - 1] || 0;

    res.status(200).json({
      success: true,
      data: {
        total: result.total,
        typeDistribution: typeCount,
        categoryDistribution: categoryCount,
        priceStats: {
          average: Math.round(result.avgPrice || 0),
          min: minPrice,
          max: maxPrice
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
