import express from 'express';
import { verifyToken, authorize, verifyCsrfToken } from '../middleware/auth.js';
import {
  getAdminDashboard,
  flagListing,
  getFlaggedListings,
  getLocationHeatmap,
  updateUserSubscription,
  getUsers,
  toggleUserStatus,
  updateUserRole,
  deleteUser,
  getAnalytics
} from '../controllers/admin.controller.js';

const router = express.Router();

// Apply verifyToken middleware to all routes
router.use(verifyToken);

// Enhanced admin dashboard
router.get('/dashboard', authorize(['admin']), getAdminDashboard);

// Listing management
router.get('/listings/flagged', authorize(['admin']), getFlaggedListings);
router.patch('/listings/:listingId/flag', authorize(['admin']), verifyCsrfToken, flagListing);

// Analytics and insights
router.get('/analytics/location-heatmap', authorize(['admin']), getLocationHeatmap);

// User and subscription management
router.patch('/users/:userId/subscription', authorize(['admin']), verifyCsrfToken, updateUserSubscription);

// Original routes
router.get('/stats', authorize(['admin']), getAdminDashboard);
router.get('/users', authorize(['admin']), getUsers);
router.post('/users/toggle-status', authorize(['admin']), verifyCsrfToken, toggleUserStatus);
router.post('/users/update-role', authorize(['admin']), verifyCsrfToken, updateUserRole);
router.delete('/users/:id', authorize(['admin']), verifyCsrfToken, deleteUser);
router.get('/analytics', authorize(['admin']), getAnalytics);

export default router;