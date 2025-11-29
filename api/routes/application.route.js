import express from 'express';
import { 
  submitApplication,
  getLandlordApplications,
  getTenantApplications,
  updateApplicationStatus,
  getApplicationDetails,
  withdrawApplication,
  getApplicationStatistics
} from '../controllers/application.controller.js';
import { verifyToken } from '../utilis/verifyUser.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Application operations
router.post('/submit', submitApplication);
router.get('/landlord', getLandlordApplications);
router.get('/tenant', getTenantApplications);
router.put('/status/:applicationId', updateApplicationStatus);
router.get('/details/:applicationId', getApplicationDetails);
router.put('/withdraw/:applicationId', withdrawApplication);
router.get('/statistics', getApplicationStatistics);

export default router;
