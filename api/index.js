import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import listingRouter from './routes/listing.route.js';
import favoriteRouter from './routes/favorite.route.js';
import applicationRouter from './routes/application.route.js';
import inquiryRouter from './routes/inquiry.route.js';
import adminRouter from './routes/admin.route.js';
import landlordRouter from './routes/landlord.route.js';
import tenantRouter from './routes/tenant.route.js';
import referenceCheckRouter from './routes/referenceCheck.route.js';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import morgan from 'morgan';
import { createClient } from 'redis';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables with better fallbacks
dotenv.config({ path: join(__dirname, '.env') });

// Initialize Redis client for caching (if REDIS_URL is provided)
let redisClient;
if (process.env.REDIS_URL) {
  redisClient = createClient({ url: process.env.REDIS_URL });
  redisClient.on('error', (err) => console.log('Redis Client Error', err));
  await redisClient.connect().catch(err => {
    console.warn('Redis connection failed, continuing without caching:', err.message);
  });
}

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Security Middleware
app.use(helmet()); // Helps secure Express apps with various HTTP headers

// Rate limiting to prevent brute-force and DOS attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

// Apply rate limiting to all routes
app.use(limiter);

// CORS configuration with environment-aware settings
app.use(cors({
  origin: NODE_ENV === 'production'
    ? [FRONTEND_URL, /\.yourdomainname\.com$/]
    : FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token']
}));

// Request parsing middleware
app.use(express.json({ limit: '1mb' })); // Limit JSON body size
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Compression middleware for response size reduction
app.use(compression());

// Logging middleware
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date(),
    environment: NODE_ENV
  });
});

// MongoDB Connection with improved error handling and connection options
const connectDB = async () => {
  try {
    if (!process.env.MONGO) {
      throw new Error('MONGO environment variable is not defined!');
    }

    await mongoose.connect(process.env.MONGO, {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    });

    console.log('Connected to MongoDB!');
    return true;
  } catch (err) {
    console.error('MongoDB connection error:', err);
    return false;
  }
};

// Routes
app.use('/api/user', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/listing', listingRouter);
app.use('/api/favorites', favoriteRouter);
app.use('/api/applications', applicationRouter);
app.use('/api/inquiries', inquiryRouter);
app.use('/api/admin', adminRouter);
app.use('/api/landlord', landlordRouter);
app.use('/api/tenant', tenantRouter);
app.use('/api/reference-checks', referenceCheckRouter);

// 404 Middleware
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `Cannot ${req.method} ${req.url}`
  });
});

// Error-handling Middleware
app.use((err, req, res, next) => {
  console.error(err);

  // Structure the error response
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errorCode = err.code || null;
  const stack = NODE_ENV === 'development' ? err.stack : undefined;

  // Handle specific error types
  if (errorCode === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      statusCode: 409,
      message: `The ${field} '${err.keyValue[field]}' is already in use.`
    });
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errorCode,
    stack
  });
});

// Start the server only if DB connection is successful
const startServer = async () => {
  const isConnected = await connectDB();

  if (isConnected) {
    app.listen(PORT, () => {
      console.log(`Server is running in ${NODE_ENV} mode on port ${PORT}`);
    });
  } else {
    console.error('Failed to connect to MongoDB. Server not started.');
    process.exit(1);
  }
};

startServer();

// Handle process termination
process.on('SIGINT', async () => {
  console.log('Gracefully shutting down...');
  if (redisClient) await redisClient.quit();
  await mongoose.connection.close();
  process.exit(0);
});
