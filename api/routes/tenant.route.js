import express from 'express';
import {
  bookViewing,
  getMyBookings,
  searchProperties,
  getPropertyDetails,
  getFavorites
} from '../controllers/tenant.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

// Apply role-based access control
router.use(requireRole(['tenant', 'student']));

// Tenant/Student specific routes
router.post('/book-viewing', bookViewing);
router.get('/my-bookings', getMyBookings);
router.get('/search', searchProperties);
router.get('/property/:listingId', getPropertyDetails);
router.get('/favorites', getFavorites);

export default router;
