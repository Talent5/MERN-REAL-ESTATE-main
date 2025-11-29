import express from "express";
import { verifyToken, verifyCsrfToken, authorize } from "../middleware/auth.js";
import {
  test,
  updateUser,
  deleteUser,
  getUserListings,
  getUserStats,
  updateUserPreferences,
  updateUserRole
} from "../controllers/user.controller.js";
import { signout } from "../controllers/auth.controller.js";

const router = express.Router();

// Basic routes
router.get("/test", test);

// Protected routes requiring authentication
router.post('/update/:id', verifyToken, verifyCsrfToken, updateUser);
router.delete('/delete/:id', verifyToken, verifyCsrfToken, deleteUser);

// User preferences route
router.patch('/preferences/:id', verifyToken, verifyCsrfToken, updateUserPreferences);

// Role-specific routes
router.get('/listings/:id', verifyToken, authorize(['landlord']), getUserListings);
router.get('/stats/:id', verifyToken, authorize(['landlord']), getUserStats);

// Fix signout route - this should be a POST request to match the controller implementation
router.post('/signout', verifyToken, verifyCsrfToken, signout);

// Role update route (for testing/admin - should be restricted in production)
router.patch('/role/:id', verifyToken, verifyCsrfToken, updateUserRole);

export default router;