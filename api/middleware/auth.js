import { errorHandler } from '../utilis/error.js';
import { verifyAccessToken, verifyRefreshToken, getTokenFromCookies, getTokenFromHeaders } from '../utilis/tokenHelpers.js';
import User from '../models/user.model.js';
import { createLogger } from '../utilis/logger.js';

const logger = createLogger('authMiddleware');

/**
 * Authentication middleware
 * Verifies the user's access token and attaches the user to the request
 */
export const verifyToken = async (req, res, next) => {
  try {
    // Get token from cookies or Authorization header
    const token = getTokenFromCookies(req) || getTokenFromHeaders(req);
    
    // Debug logging
    logger.debug('Auth middleware check', {
      hasCookies: !!req.cookies,
      cookieKeys: req.cookies ? Object.keys(req.cookies) : [],
      hasAuthHeader: !!req.headers.authorization,
      tokenPresent: !!token,
      url: req.url
    });
    
    if (!token) {
      logger.debug('No token provided');
      return next(errorHandler(401, 'You are not authenticated'));
    }

    // Verify token
    const decoded = verifyAccessToken(token);
    
    if (!decoded) {
      logger.debug('Invalid token');
      return next(errorHandler(401, 'Token is invalid or expired'));
    }

    // Get user from database
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      logger.debug('User not found', { userId: decoded.id });
      return next(errorHandler(401, 'User not found'));
    }

    // Check if user is active
    if (!user.active) {
      logger.debug('User account is disabled', { userId: user._id });
      return next(errorHandler(401, 'Account is disabled'));
    }

    // Set user in request object
    req.user = user;
    next();
  } catch (error) {
    logger.error('Error verifying token', { error: error.message });
    next(errorHandler(401, 'You are not authenticated'));
  }
};

/**
 * CSRF Protection middleware
 * Verifies that the CSRF token in the request header matches the one in the session
 */
export const verifyCsrfToken = (req, res, next) => {
  // Skip CSRF check for GET, HEAD, OPTIONS requests (safe methods)
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const csrfToken = req.headers['x-csrf-token'];
  const storedCsrfToken = req.cookies.csrfToken;

  if (!csrfToken || !storedCsrfToken || csrfToken !== storedCsrfToken) {
    logger.warn('CSRF token validation failed', { 
      ip: req.ip,
      path: req.path
    });
    return next(errorHandler(403, 'Invalid CSRF token'));
  }

  next();
};

/**
 * Role-based authorization middleware
 * Verifies the user has the required role(s)
 * @param {String|Array} roles - Required role(s)
 */
export const authorize = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(errorHandler(401, 'You are not authenticated'));
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(req.user.role)) {
      logger.warn('Unauthorized access attempt', { 
        userId: req.user._id,
        userRole: req.user.role,
        requiredRoles: allowedRoles,
        path: req.path
      });
      return next(errorHandler(403, 'You do not have permission to perform this action'));
    }

    next();
  };
};

/**
 * Role-based authorization middleware
 * Checks if the user has one of the required roles
 */
export const requireRole = (requiredRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(errorHandler(401, 'Authentication required'));
    }

    if (!requiredRoles.includes(req.user.role)) {
      logger.debug('Insufficient permissions', {
        userId: req.user._id,
        userRole: req.user.role,
        requiredRoles
      });
      return next(errorHandler(403, 'Insufficient permissions for this action'));
    }

    next();
  };
};

/**
 * Check if user is landlord and owns the resource
 */
export const requireLandlordOwnership = async (req, res, next) => {
  try {
    if (req.user.role !== 'landlord') {
      return next(errorHandler(403, 'Landlord access required'));
    }

    // For listing-related routes, check if user owns the listing
    if (req.params.listingId) {
      const Listing = await import('../models/listing.model.js');
      const listing = await Listing.default.findById(req.params.listingId);
      
      if (!listing) {
        return next(errorHandler(404, 'Listing not found'));
      }
      
      if (listing.userRef !== req.user.id) {
        return next(errorHandler(403, 'You can only manage your own listings'));
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check subscription tier for premium features
 */
export const requireSubscription = (minimumTier) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(errorHandler(401, 'Authentication required'));
    }

    const tierHierarchy = { 'free': 0, 'basic': 1, 'premium': 2 };
    const userTierLevel = tierHierarchy[req.user.subscriptionTier] || 0;
    const requiredLevel = tierHierarchy[minimumTier] || 0;

    if (userTierLevel < requiredLevel) {
      return next(errorHandler(403, `${minimumTier} subscription required for this feature`));
    }

    // Check if subscription is still active (for paid tiers)
    if (req.user.subscriptionTier !== 'free' && req.user.subscriptionExpiry && new Date() > req.user.subscriptionExpiry) {
      return next(errorHandler(403, 'Subscription has expired. Please renew to access this feature'));
    }

    next();
  };
};