import bcryptjs from 'bcryptjs';
import { errorHandler } from "../utilis/error.js";
import User from "../models/user.model.js";
import Listing from "../models/listing.model.js";
import { createLogger } from '../utilis/logger.js';

const logger = createLogger('userController');

export const test = (req, res) => {
  res.json({
    message: 'API user route is working!',
  });
};

export const updateUser = async (req, res, next) => {
  // Verify user is updating their own profile
  if (req.user.id !== req.params.id) {
    logger.warn('Unauthorized update attempt', {
      requestedId: req.params.id,
      userId: req.user.id
    });
    return next(errorHandler(401, 'You can only update your own account!'));
  }

  try {
    // If password is being updated, hash it
    if (req.body.password) {
      req.body.password = bcryptjs.hashSync(req.body.password, 10);
    }

    // Update user with filtered inputs
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          username: req.body.username,
          email: req.body.email,
          password: req.body.password,
          avatar: req.body.avatar,
        },
      },
      { new: true }
    );

    // Remove password from response
    const { password, ...rest } = updatedUser._doc;

    logger.info('User updated successfully', { userId: req.params.id });
    res.status(200).json(rest);
  } catch (error) {
    logger.error('Error updating user', {
      userId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  // Verify user is deleting their own account
  if (req.user.id !== req.params.id) {
    logger.warn('Unauthorized delete attempt', {
      requestedId: req.params.id,
      userId: req.user.id
    });
    return next(errorHandler(401, 'You can only delete your own account!'));
  }

  try {
    await User.findByIdAndDelete(req.params.id);
    logger.info('User deleted successfully', { userId: req.params.id });

    // Clear cookies in response
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.clearCookie('csrfToken');

    res.status(200).json('User has been deleted!');
  } catch (error) {
    logger.error('Error deleting user', {
      userId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

export const getUserListings = async (req, res, next) => {
  // Verify user is accessing their own listings
  if (req.user.id !== req.params.id) {
    logger.warn('Unauthorized listings access attempt', {
      requestedId: req.params.id,
      userId: req.user.id
    });
    return next(errorHandler(401, 'You can only view your own listings!'));
  }

  try {
    const listings = await Listing.find({ userRef: req.params.id });
    logger.info('User listings fetched', {
      userId: req.params.id,
      count: listings.length
    });
    res.status(200).json(listings);
  } catch (error) {
    logger.error('Error fetching user listings', {
      userId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

export const getUserStats = async (req, res, next) => {
  // Verify user is accessing their own stats
  if (req.user.id !== req.params.id) {
    logger.warn('Unauthorized stats access attempt', {
      requestedId: req.params.id,
      userId: req.user.id
    });
    return next(errorHandler(401, 'You can only view your own stats!'));
  }

  try {
    // Get user listings count
    const listingsCount = await Listing.countDocuments({ userRef: req.params.id });

    // You can add more statistics here like views, inquiries, etc.

    logger.info('User stats fetched', { userId: req.params.id });
    res.status(200).json({
      listingsCount,
      // More stats...
    });
  } catch (error) {
    logger.error('Error fetching user stats', {
      userId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

/**
 * Update user preferences including theme, language, and notification settings
 */
export const updateUserPreferences = async (req, res, next) => {
  // Verify user is updating their own preferences
  if (req.user.id !== req.params.id) {
    logger.warn('Unauthorized preferences update attempt', {
      requestedId: req.params.id,
      userId: req.user.id
    });
    return next(errorHandler(401, 'You can only update your own preferences!'));
  }

  try {
    // Find current user
    const user = await User.findById(req.params.id);

    if (!user) {
      logger.warn('User not found for preferences update', { userId: req.params.id });
      return next(errorHandler(404, 'User not found'));
    }

    // Get current preferences or initialize empty object
    const currentPreferences = user.preferences || {};

    // Update preferences with new values, keeping existing ones if not provided
    const updatedPreferences = {
      ...currentPreferences,
      ...(req.body.theme && { theme: req.body.theme }),
      ...(req.body.language && { language: req.body.language }),
      ...(req.body.notifications && {
        notifications: {
          ...currentPreferences.notifications,
          ...req.body.notifications
        }
      })
    };

    // Update user with new preferences
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { preferences: updatedPreferences } },
      { new: true }
    );

    logger.info('User preferences updated', {
      userId: req.params.id,
      theme: updatedPreferences.theme
    });

    // Return updated preferences
    res.status(200).json({
      message: 'Preferences updated successfully',
      preferences: updatedUser.preferences
    });
  } catch (error) {
    logger.error('Error updating user preferences', {
      userId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

/**
 * Update user role (for admin/testing purposes)
 * IMPORTANT: In production, this should have admin authentication
 */
export const updateUserRole = async (req, res, next) => {
  try {
    const { role, businessName, businessLicense } = req.body;

    // Validate role
    const validRoles = ['landlord', 'tenant', 'student', 'admin'];
    if (!validRoles.includes(role)) {
      return next(errorHandler(400, 'Invalid role specified'));
    }

    // Prepare update data
    const updateData = { role };

    // If changing to landlord, require business details
    if (role === 'landlord') {
      if (!businessName || !businessLicense) {
        return next(errorHandler(400, 'Business name and license required for landlord role'));
      }
      updateData.businessName = businessName;
      updateData.businessLicense = businessLicense;
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return next(errorHandler(404, 'User not found'));
    }

    // Remove sensitive data
    const { password, ...userWithoutPassword } = updatedUser._doc;

    logger.info('User role updated', {
      userId: req.params.id,
      newRole: role
    });

    res.status(200).json({
      message: 'Role updated successfully',
      user: userWithoutPassword
    });
  } catch (error) {
    logger.error('Error updating user role', {
      userId: req.params.id,
      error: error.message
    });
    next(error);
  }
};