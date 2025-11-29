import { verifyToken } from "../utilis/verifyUser.js";
import { authorize } from '../middleware/auth.js';
import express from 'express';
import {
  createListing,
  deleteListing,
  updateListing,
  getListing,
  getUserListings,
  getListings
} from '../controllers/listing.controller.js';

const router = express.Router();

// Only landlords can create listings
router.post('/create', verifyToken, authorize(['landlord']), createListing);

// Only landlords can update their own listings
router.post('/update/:id', verifyToken, authorize(['landlord']), updateListing);

// Only landlords can delete their listings
router.delete('/delete/:id', verifyToken, authorize(['landlord']), deleteListing);

// Anyone can view listings
router.get('/get/:id', getListing);
router.get('/get', getListings);
router.get('/search', getListings);

// Users can view their own listings
router.get('/user/:id', verifyToken, getUserListings);

export default router;