import express from 'express';
import { 
  addToFavorites,
  removeFromFavorites,
  getUserFavorites,
  updateFavorite,
  checkFavoriteStatus,
  getFavoriteStats
} from '../controllers/favorite.controller.js';
import { verifyToken } from '../utilis/verifyUser.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Favorite CRUD operations
router.post('/add', addToFavorites);
router.delete('/remove/:listingId', removeFromFavorites);
router.get('/user', getUserFavorites);
router.put('/update/:listingId', updateFavorite);
router.get('/check/:listingId', checkFavoriteStatus);
router.get('/stats', getFavoriteStats);

export default router;
