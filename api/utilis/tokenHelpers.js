import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { createLogger } from './logger.js';

const logger = createLogger('tokenHelpers');

// Token expiration times
const ACCESS_TOKEN_EXPIRY = '15m';  // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d';  // 7 days

/**
 * Helper functions for JWT token handling
 */

// Extract token from cookies
export const getTokenFromCookies = (req) => {
  const accessToken = req.cookies?.accessToken || req.cookies?.access_token || null;
  if (req.url && req.url.includes('/stats/')) {
    logger.debug('Cookie check for stats endpoint', {
      cookies: req.cookies,
      accessTokenFound: !!accessToken,
      url: req.url
    });
  }
  return accessToken;
};

// Extract token from Authorization header
export const getTokenFromHeaders = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7); // Remove 'Bearer ' prefix
  }
  return null;
};

/**
 * Generate a JWT access token
 * @param {Object} user - User object with id and role
 * @returns {string} JWT token
 */
export const generateAccessToken = (user) => {
  try {
    const token = jwt.sign(
      { 
        id: user._id, 
        role: user.role 
      }, 
      process.env.JWT_SECRET || 'fallback_secret_key_for_dev',
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
    return token;
  } catch (error) {
    logger.error('Error generating access token', { error: error.message });
    throw new Error('Failed to generate access token');
  }
};

/**
 * Generate a JWT refresh token
 * @param {Object} user - User object with id
 * @returns {string} JWT token
 */
export const generateRefreshToken = (user) => {
  try {
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'fallback_refresh_secret_for_dev',
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
    return token;
  } catch (error) {
    logger.error('Error generating refresh token', { error: error.message });
    throw new Error('Failed to generate refresh token');
  }
};

/**
 * Verify an access token
 * @param {string} token - JWT access token
 * @returns {Object|null} Decoded token payload or null if invalid
 */
export const verifyAccessToken = (token) => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'fallback_secret_key_for_dev'
    );
    return decoded;
  } catch (error) {
    logger.debug('Access token verification failed', { error: error.message });
    return null;
  }
};

/**
 * Verify a refresh token
 * @param {string} token - JWT refresh token
 * @returns {Object|null} Decoded token payload or null if invalid
 */
export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'fallback_refresh_secret_for_dev'
    );
    return decoded;
  } catch (error) {
    logger.debug('Refresh token verification failed', { error: error.message });
    return null;
  }
};

/**
 * Generate a random token
 * @param {number} bytes - Number of bytes
 * @returns {string} - Random token
 */
export const generateRandomToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

/**
 * Generate a random CSRF token
 * @returns {string} CSRF token
 */
export const generateCSRFToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Generate a password reset token and expiry
 * @returns {Object} - Object containing token and expiry
 */
export const generateResetToken = () => {
  const resetToken = generateRandomToken();
  const resetTokenExpiry = Date.now() + 3600000; // 1 hour
  
  return { resetToken, resetTokenExpiry };
};

/**
 * Generate a verification token
 * @returns {string} - Verification token
 */
export const generateVerificationToken = () => {
  return generateRandomToken();
};

/**
 * Set token cookies in response
 * @param {Object} res - Express response object
 * @param {string} accessToken - JWT access token
 * @param {string} refreshToken - JWT refresh token
 */
export const setTokenCookies = (res, accessToken, refreshToken) => {
  // Set access token cookie (shorter expiry, more secure)
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000 // 15 minutes
  });
  
  // Set refresh token cookie (longer expiry)
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

/**
 * Clear all authentication cookies
 * @param {Object} res - Express response object 
 */
export const clearTokenCookies = (res) => {
  // Clear access token
  res.cookie('accessToken', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    expires: new Date(0)
  });
  
  // Clear refresh token
  res.cookie('refreshToken', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    expires: new Date(0)
  });
  
  // Clear CSRF token
  res.cookie('csrfToken', '', {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    expires: new Date(0)
  });
};