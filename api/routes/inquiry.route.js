import express from 'express';
import { 
  sendInquiry,
  getLandlordInquiries,
  getTenantInquiries,
  getInquiryDetails,
  replyToInquiry,
  updateInquiryStatus,
  getInquiryStatistics
} from '../controllers/inquiry.controller.js';
import { verifyToken } from '../utilis/verifyUser.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Inquiry operations
router.post('/send', sendInquiry);
router.get('/landlord', getLandlordInquiries);
router.get('/tenant', getTenantInquiries);
router.get('/details/:inquiryId', getInquiryDetails);
router.post('/reply/:inquiryId', replyToInquiry);
router.put('/status/:inquiryId', updateInquiryStatus);
router.get('/statistics', getInquiryStatistics);

export default router;
