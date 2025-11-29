import express from 'express';
import { verifyToken, authorize, verifyCsrfToken } from '../middleware/auth.js';
import {
  getDashboard,
  getBookingCalendar,
  promoteListing,
  updateBookingStatus,
  getPaymentTracking,
  rateTenant,
  sendMessageToTenant,
  getLandlordInquiries,
  getLandlordApplications,
  updateApplicationStatus,
  getLandlordAnalytics
} from '../controllers/landlord.controller.js';

const router = express.Router();

// Apply verifyToken middleware to all routes
router.use(verifyToken);

// Enhanced landlord dashboard
router.get('/dashboard', authorize(['landlord']), getDashboard);
router.get('/calendar', authorize(['landlord']), getBookingCalendar);
router.post('/listings/:listingId/promote', authorize(['landlord']), promoteListing);
router.patch('/bookings/:bookingId/status', authorize(['landlord']), updateBookingStatus);
router.get('/payments', authorize(['landlord']), getPaymentTracking);
router.post('/rate-tenant/:tenantId', authorize(['landlord']), rateTenant);
router.post('/message-tenant', authorize(['landlord']), sendMessageToTenant);

// Existing routes
router.get('/stats/:id?', authorize(['landlord', 'admin']), getDashboard);

// Landlord inquiries
router.get('/inquiries', authorize(['landlord', 'admin']), getLandlordInquiries);

// Landlord applications
router.get('/applications', authorize(['landlord', 'admin']), getLandlordApplications);
router.post('/applications/update-status', authorize(['landlord', 'admin']), verifyCsrfToken, updateApplicationStatus);

// Landlord analytics
router.get('/analytics', authorize(['landlord', 'admin']), getLandlordAnalytics);

export default router;