import express from 'express';
import { createReferenceCheck, getReferenceChecks, submitReferenceResponse } from '../controllers/referenceCheck.controller.js';
import { verifyToken } from '../utilis/verifyUser.js';

const router = express.Router();

// Protected routes (require login)
router.post('/create', verifyToken, createReferenceCheck);
router.get('/:applicationId', verifyToken, getReferenceChecks);

// Public route (for the reference to submit, accessed via email link)
router.post('/submit', submitReferenceResponse);

export default router;
