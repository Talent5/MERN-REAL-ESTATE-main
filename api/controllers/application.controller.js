import Application from '../models/application.model.js';
import Listing from '../models/listing.model.js';
import User from '../models/user.model.js';
import { errorHandler } from '../utilis/error.js';

// Submit application
export const submitApplication = async (req, res, next) => {
  try {
    const { listingId, applicationData } = req.body;
    const applicantId = req.user.id;

    // Check if listing exists and is available
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    if (listing.status !== 'active') {
      return next(errorHandler(400, 'Listing is not available for applications'));
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({ 
      listing: listingId, 
      applicant: applicantId 
    });
    
    if (existingApplication) {
      return next(errorHandler(400, 'You have already applied for this listing'));
    }

    // Validate required fields
    if (!applicationData.moveInDate) {
      return next(errorHandler(400, 'Move-in date is required'));
    }

    const application = new Application({
      listing: listingId,
      applicant: applicantId,
      applicationData
    });

    await application.save();

    // Update listing applications count
    await Listing.findByIdAndUpdate(listingId, { $inc: { applications: 1 } });

    const populatedApplication = await Application.findById(application._id)
      .populate('listing', 'name address regularPrice discountPrice offer imageUrls type')
      .populate('applicant', 'username email avatar')
      .populate('landlord', 'username email avatar');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: populatedApplication
    });
  } catch (error) {
    next(error);
  }
};

// Get applications for landlord
export const getLandlordApplications = async (req, res, next) => {
  try {
    const landlordId = req.user.id;
    const { 
      page = 1, 
      limit = 10, 
      status, 
      listingId, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Build query
    const query = { landlord: landlordId };
    if (status) query.status = status;
    if (listingId) query.listing = listingId;

    const applications = await Application.find(query)
      .populate({
        path: 'listing',
        select: 'name address regularPrice discountPrice offer imageUrls type propertyCategory'
      })
      .populate({
        path: 'applicant',
        select: 'username email avatar phoneNumber'
      })
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(query);

    // Get application statistics
    const stats = await Application.aggregate([
      { $match: { landlord: landlordId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusStats = stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        },
        statistics: statusStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get applications for tenant
export const getTenantApplications = async (req, res, next) => {
  try {
    const tenantId = req.user.id;
    const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const query = { applicant: tenantId };
    if (status) query.status = status;

    const applications = await Application.find(query)
      .populate({
        path: 'listing',
        select: 'name address regularPrice discountPrice offer imageUrls type propertyCategory status'
      })
      .populate({
        path: 'landlord',
        select: 'username email avatar phoneNumber'
      })
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update application status (landlord only)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const { status, landlordNotes } = req.body;
    const landlordId = req.user.id;

    if (!['approved', 'rejected'].includes(status)) {
      return next(errorHandler(400, 'Invalid status. Must be approved or rejected'));
    }

    const application = await Application.findOne({ 
      _id: applicationId, 
      landlord: landlordId 
    });

    if (!application) {
      return next(errorHandler(404, 'Application not found or not authorized'));
    }

    if (application.status !== 'pending') {
      return next(errorHandler(400, 'Application has already been processed'));
    }

    application.status = status;
    if (landlordNotes) application.landlordNotes = landlordNotes;
    
    await application.save();

    const updatedApplication = await Application.findById(applicationId)
      .populate('listing', 'name address regularPrice discountPrice offer imageUrls type')
      .populate('applicant', 'username email avatar')
      .populate('landlord', 'username email avatar');

    res.status(200).json({
      success: true,
      message: `Application ${status} successfully`,
      data: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};

// Get single application details
export const getApplicationDetails = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const userId = req.user.id;

    const application = await Application.findById(applicationId)
      .populate({
        path: 'listing',
        select: 'name description address regularPrice discountPrice offer imageUrls type propertyCategory bedrooms bathrooms amenities'
      })
      .populate({
        path: 'applicant',
        select: 'username email avatar phoneNumber bio'
      })
      .populate({
        path: 'landlord',
        select: 'username email avatar phoneNumber'
      });

    if (!application) {
      return next(errorHandler(404, 'Application not found'));
    }

    // Check authorization
    if (application.applicant._id.toString() !== userId && 
        application.landlord._id.toString() !== userId) {
      return next(errorHandler(403, 'Not authorized to view this application'));
    }

    // Increment view count if landlord is viewing
    if (application.landlord._id.toString() === userId) {
      application.viewCount += 1;
      await application.save();
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// Withdraw application (tenant only)
export const withdrawApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const tenantId = req.user.id;

    const application = await Application.findOne({ 
      _id: applicationId, 
      applicant: tenantId 
    });

    if (!application) {
      return next(errorHandler(404, 'Application not found'));
    }

    if (application.status !== 'pending') {
      return next(errorHandler(400, 'Can only withdraw pending applications'));
    }

    application.status = 'withdrawn';
    await application.save();

    // Update listing applications count
    await Listing.findByIdAndUpdate(application.listing, { $inc: { applications: -1 } });

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get application statistics for landlord
export const getApplicationStatistics = async (req, res, next) => {
  try {
    const landlordId = req.user.id;

    const stats = await Application.aggregate([
      { $match: { landlord: landlordId } },
      {
        $group: {
          _id: null,
          totalApplications: { $sum: 1 },
          pendingApplications: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          approvedApplications: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
          },
          rejectedApplications: {
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
          },
          totalViews: { $sum: '$viewCount' }
        }
      }
    ]);

    const result = stats[0] || {
      totalApplications: 0,
      pendingApplications: 0,
      approvedApplications: 0,
      rejectedApplications: 0,
      totalViews: 0
    };

    // Get recent applications
    const recentApplications = await Application.find({ landlord: landlordId })
      .populate('listing', 'name address')
      .populate('applicant', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        statistics: result,
        recentApplications
      }
    });
  } catch (error) {
    next(error);
  }
};
