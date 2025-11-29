import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import { errorHandler } from "../utilis/error.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateCSRFToken,
  setTokenCookies,
  clearTokenCookies,
  verifyRefreshToken
} from '../utilis/tokenHelpers.js';
import { createLogger } from '../utilis/logger.js';

const logger = createLogger('auth.controller');

/**
 * User signup with enhanced validation and security
 */
export const signup = async (req, res, next) => {
  try {
    // Validate request body
    const { username, email, password, role, university, businessName, businessLicense } = req.body;

    if (!username || !email || !password) {
      return next(errorHandler(400, 'Username, email and password are required'));
    }

    // Password strength validation
    if (password.length < 8) {
      return next(errorHandler(400, 'Password must be at least 8 characters long'));
    }

    // Validate role
    const validRoles = ['landlord', 'tenant', 'student'];
    if (!validRoles.includes(role)) {
      return next(errorHandler(400, 'Invalid role specified'));
    }

    // If role is student, ensure university is provided
    if (role === 'student' && !university) {
      return next(errorHandler(400, 'University is required for student accounts'));
    }

    // If role is landlord, ensure business details are provided
    if (role === 'landlord') {
      if (!businessName || !businessLicense) {
        return next(errorHandler(400, 'Business name and license are required for landlord accounts'));
      }
    }

    // Check if username or email already exists using error handling
    try {
      const existingUser = await User.findOne({
        $or: [{ username }, { email }]
      });

      if (existingUser) {
        const field = existingUser.username === username ? 'username' : 'email';
        return next(errorHandler(409, `This ${field} is already registered`));
      }
    } catch (dbError) {
      logger.error('Database error during user lookup', { error: dbError.message });
      return next(errorHandler(500, 'Error checking user existence'));
    }

    // Hash the password with higher work factor for 2025 standards
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create a new user with the hashed password
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role,
      university: role === 'student' ? university : undefined,
      businessName: role === 'landlord' ? businessName : undefined,
      businessLicense: role === 'landlord' ? businessLicense : undefined,
      preferences: {
        theme: 'system',
        language: 'en',
        notifications: {
          email: true,
          push: true
        }
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Save the user to the database
    const savedUser = await newUser.save();

    // Generate tokens
    const accessToken = generateAccessToken(savedUser);
    const refreshToken = generateRefreshToken(savedUser);
    const csrfToken = generateCSRFToken();

    // Set secure cookies
    setTokenCookies(res, accessToken, refreshToken);

    // Set CSRF token cookie (not HttpOnly so JS can access it)
    res.cookie('csrfToken', csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    // Return user data without sensitive information
    const { password: _, ...userWithoutPassword } = savedUser._doc;

    // Log successful registration
    logger.info('User registered successfully', { userId: savedUser._id, role });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: userWithoutPassword,
      csrfToken // Send CSRF token in response body for frontend storage
    });
  } catch (error) {
    logger.error('Registration error', { error: error.message });
    next(error);
  }
};

/**
 * User signin with enhanced security
 */
export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      return next(errorHandler(400, 'Email and password are required'));
    }

    // Find user by email with select to include only needed fields
    const user = await User.findOne({ email })
      .select('+password +role +active');

    // Check if user exists
    if (!user) {
      // Use same message for both cases to prevent user enumeration
      logger.warn('Sign-in attempt with non-existent email', { email });
      return next(errorHandler(401, 'Invalid credentials'));
    }

    // Check if user account is active
    if (user.active === false) {
      logger.warn('Sign-in attempt on deactivated account', { userId: user._id });
      return next(errorHandler(403, 'Account is deactivated. Please contact support.'));
    }

    // Compare passwords
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      // Use same message for security
      logger.warn('Sign-in attempt with incorrect password', { userId: user._id });
      return next(errorHandler(401, 'Invalid credentials'));
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const csrfToken = generateCSRFToken();

    // Set secure cookies for tokens
    setTokenCookies(res, accessToken, refreshToken);

    // Set CSRF token cookie (not HttpOnly so JS can access it)
    res.cookie('csrfToken', csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Return user data without password
    const { password: pass, ...userWithoutPassword } = user._doc;

    // Log successful login
    logger.info('User signed in successfully', { userId: user._id });

    res.status(200).json({
      success: true,
      user: userWithoutPassword,
      csrfToken // Send CSRF token in response
    });
  } catch (error) {
    logger.error('Login error', { error: error.message });
    next(error);
  }
};

/**
 * OAuth authentication (Google, etc.)
 */
export const google = async (req, res, next) => {
  try {
    const { email, name, photo, role, university } = req.body;

    // Log the request data for debugging
    logger.debug('Google auth request received', {
      email, name, hasPhoto: !!photo, role, hasUniversity: !!university
    });

    // Validate required fields
    if (!email || !name) {
      logger.warn('Google auth missing required fields', { hasEmail: !!email, hasName: !!name });
      return next(errorHandler(400, 'Email and name are required'));
    }

    // Validate role
    const validRoles = ['landlord', 'tenant', 'student'];
    if (!validRoles.includes(role)) {
      logger.warn('Google auth invalid role', { role });
      return next(errorHandler(400, 'Invalid role specified'));
    }

    // If role is student, ensure university is provided
    if (role === 'student' && !university) {
      logger.warn('Google auth missing university for student role');
      return next(errorHandler(400, 'University is required for student accounts'));
    }

    // Check if user exists
    let user = await User.findOne({ email });

    // If user exists, sign them in
    if (user) {
      logger.info('Existing user signing in via Google', { userId: user._id });

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);
      const csrfToken = generateCSRFToken();

      // Update last login
      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });

      // Set secure cookies
      setTokenCookies(res, accessToken, refreshToken);

      // Set CSRF token cookie
      res.cookie('csrfToken', csrfToken, {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      const { password, ...rest } = user._doc;

      logger.info('User signed in via Google successfully', { userId: user._id });

      return res.status(200).json({
        success: true,
        user: rest,
        csrfToken
      });
    }

    // Create new user if not exists
    logger.info('Creating new user via Google auth', { email });

    const generatedPassword = Math.random().toString(36).slice(-10) +
      Math.random().toString(36).slice(-10);
    const hashedPassword = await bcrypt.hash(generatedPassword, 12);

    // Create username from name with random suffix
    const baseUsername = name.split(' ').join('').toLowerCase();
    const username = baseUsername + Math.random().toString(36).substring(2, 6);

    // Create the new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      avatar: photo || undefined,
      role,
      university: role === 'student' ? university : undefined,
      authProvider: 'google',
      verified: true, // Auto-verify Google users since email is verified by Google
      active: true,
      preferences: {
        theme: 'system',
        language: 'en',
        notifications: {
          email: true,
          push: true
        }
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await newUser.save();

    // Generate tokens
    const accessToken = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);
    const csrfToken = generateCSRFToken();

    // Set cookies
    setTokenCookies(res, accessToken, refreshToken);

    // Set CSRF token cookie
    res.cookie('csrfToken', csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    // Return user data
    const { password, ...userData } = newUser._doc;

    // Log successful registration via OAuth
    logger.info('User registered via Google successfully', { userId: newUser._id });

    res.status(201).json({
      success: true,
      message: 'User created via Google authentication',
      user: userData,
      csrfToken
    });
  } catch (error) {
    logger.error('Google auth error', {
      error: error.message,
      stack: error.stack
    });
    next(error);
  }
};

/**
 * Issue CSRF token
 */
export const getCsrfToken = (req, res, next) => {
  try {
    const csrfToken = generateCSRFToken();

    res.cookie('csrfToken', csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.status(200).json({
      success: true,
      csrfToken
    });
  } catch (error) {
    logger.error('CSRF token generation error', { error: error.message });
    next(error);
  }
};

/**
 * Token refresh endpoint
 */
export const refreshToken = async (req, res, next) => {
  try {
    // Get refresh token from cookies
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      logger.debug('Refresh token not found in cookies');
      return next(errorHandler(401, 'Refresh token not found'));
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    if (!decoded) {
      logger.debug('Invalid refresh token');
      return next(errorHandler(401, 'Invalid refresh token'));
    }

    // Find user with the ID from token
    const user = await User.findById(decoded.id)
      .select('-password');

    if (!user) {
      logger.debug('User not found for refresh token');
      return next(errorHandler(404, 'User not found'));
    }

    // Check if user is active
    if (!user.active) {
      logger.debug('Attempting to refresh token for inactive account', { userId: user._id });
      return next(errorHandler(403, 'Account is deactivated'));
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    const csrfToken = generateCSRFToken();

    // Set new cookies
    setTokenCookies(res, newAccessToken, newRefreshToken);

    // Set CSRF token cookie
    res.cookie('csrfToken', csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    logger.info('Token refreshed successfully', { userId: user._id });

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      csrfToken
    });
  } catch (error) {
    logger.error('Token refresh error', { error: error.message });
    return next(errorHandler(401, 'Failed to refresh token'));
  }
};

/**
 * User signout with improved security
 */
export const signout = (req, res, next) => {
  try {
    // Clear all auth cookies
    clearTokenCookies(res);

    // Log the signout
    logger.info('User signed out successfully');

    // Send success response
    res.status(200).json({
      success: true,
      message: 'User signed out successfully'
    });
  } catch (error) {
    logger.error('Signout error', { error: error.message });
    next(error);
  }
};
