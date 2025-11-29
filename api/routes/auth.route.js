import express from 'express';
import { 
  google, 
  refreshToken, 
  signin, 
  signout, 
  signup, 
  getCsrfToken 
} from '../controllers/auth.controller.js';
import { verifyCsrfToken, verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post("/signup", signup);
router.post("/signin", signin);

// Google OAuth route - should not require CSRF token for initial authentication
// since the token is obtained during the authentication process
router.post("/google", google);

// CSRF token route - used by the frontend to get a CSRF token
router.get("/csrf-token", getCsrfToken);

// Token refresh route - used to get a new access token using refresh token
router.post("/refresh-token", refreshToken);

// Protected routes - require authentication
// Signout should work even with expired tokens and CSRF issues
router.post("/signout", signout);

export default router;