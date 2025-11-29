import Inquiry from '../models/inquiry.model.js';
import Listing from '../models/listing.model.js';
import { errorHandler } from '../utilis/error.js';

// Send inquiry
export const sendInquiry = async (req, res, next) => {
  try {
    const { listingId, subject, message, inquirerContact } = req.body;
    const inquirerId = req.user.id;

    // Check if listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Validate required fields
    if (!subject || !message) {
      return next(errorHandler(400, 'Subject and message are required'));
    }

    const inquiry = new Inquiry({
      listing: listingId,
      inquirer: inquirerId,
      subject,
      message,
      inquirerContact,
      metadata: {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip,
        source: 'web'
      }
    });

    await inquiry.save();

    // Update listing inquiries count
    await Listing.findByIdAndUpdate(listingId, { $inc: { inquiries: 1 } });

    const populatedInquiry = await Inquiry.findById(inquiry._id)
      .populate('listing', 'name address regularPrice discountPrice offer imageUrls type')
      .populate('inquirer', 'username email avatar')
      .populate('landlord', 'username email avatar');

    res.status(201).json({
      success: true,
      message: 'Inquiry sent successfully',
      data: populatedInquiry
    });
  } catch (error) {
    next(error);
  }
};

// Get inquiries for landlord
export const getLandlordInquiries = async (req, res, next) => {
  try {
    const landlordId = req.user.id;
    const { 
      page = 1, 
      limit = 10, 
      status, 
      priority,
      listingId, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Build query
    const query = { landlord: landlordId };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (listingId) query.listing = listingId;

    const inquiries = await Inquiry.find(query)
      .populate({
        path: 'listing',
        select: 'name address regularPrice discountPrice offer imageUrls type propertyCategory'
      })
      .populate({
        path: 'inquirer',
        select: 'username email avatar phoneNumber'
      })
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Inquiry.countDocuments(query);

    // Get inquiry statistics
    const stats = await Inquiry.aggregate([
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

    // Count unread inquiries
    const unreadCount = await Inquiry.countDocuments({ 
      landlord: landlordId, 
      status: 'new' 
    });

    res.status(200).json({
      success: true,
      data: {
        inquiries,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        },
        statistics: statusStats,
        unreadCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get inquiries for tenant
export const getTenantInquiries = async (req, res, next) => {
  try {
    const tenantId = req.user.id;
    const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const query = { inquirer: tenantId };
    if (status) query.status = status;

    const inquiries = await Inquiry.find(query)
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

    const total = await Inquiry.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        inquiries,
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

// Get single inquiry details
export const getInquiryDetails = async (req, res, next) => {
  try {
    const { inquiryId } = req.params;
    const userId = req.user.id;

    const inquiry = await Inquiry.findById(inquiryId)
      .populate({
        path: 'listing',
        select: 'name description address regularPrice discountPrice offer imageUrls type propertyCategory bedrooms bathrooms amenities'
      })
      .populate({
        path: 'inquirer',
        select: 'username email avatar phoneNumber bio'
      })
      .populate({
        path: 'landlord',
        select: 'username email avatar phoneNumber'
      })
      .populate({
        path: 'replies.sender',
        select: 'username avatar'
      });

    if (!inquiry) {
      return next(errorHandler(404, 'Inquiry not found'));
    }

    // Check authorization
    if (inquiry.inquirer._id.toString() !== userId && 
        inquiry.landlord._id.toString() !== userId) {
      return next(errorHandler(403, 'Not authorized to view this inquiry'));
    }

    // Mark as read if landlord is viewing and status is new
    if (inquiry.landlord._id.toString() === userId && inquiry.status === 'new') {
      inquiry.status = 'read';
      await inquiry.save();
    }

    res.status(200).json({
      success: true,
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
};

// Reply to inquiry
export const replyToInquiry = async (req, res, next) => {
  try {
    const { inquiryId } = req.params;
    const { message } = req.body;
    const userId = req.user.id;

    if (!message || message.trim().length === 0) {
      return next(errorHandler(400, 'Reply message is required'));
    }

    const inquiry = await Inquiry.findById(inquiryId);
    if (!inquiry) {
      return next(errorHandler(404, 'Inquiry not found'));
    }

    // Check authorization - only participants can reply
    if (inquiry.inquirer.toString() !== userId && 
        inquiry.landlord.toString() !== userId) {
      return next(errorHandler(403, 'Not authorized to reply to this inquiry'));
    }

    if (inquiry.status === 'closed') {
      return next(errorHandler(400, 'Cannot reply to a closed inquiry'));
    }

    // Add reply
    inquiry.replies.push({
      sender: userId,
      message: message.trim()
    });

    // Update status
    inquiry.status = 'replied';

    await inquiry.save();

    const updatedInquiry = await Inquiry.findById(inquiryId)
      .populate({
        path: 'listing',
        select: 'name address regularPrice discountPrice offer imageUrls type'
      })
      .populate({
        path: 'inquirer',
        select: 'username email avatar'
      })
      .populate({
        path: 'landlord',
        select: 'username email avatar'
      })
      .populate({
        path: 'replies.sender',
        select: 'username avatar'
      });

    res.status(200).json({
      success: true,
      message: 'Reply sent successfully',
      data: updatedInquiry
    });
  } catch (error) {
    next(error);
  }
};

// Update inquiry status
export const updateInquiryStatus = async (req, res, next) => {
  try {
    const { inquiryId } = req.params;
    const { status, priority } = req.body;
    const userId = req.user.id;

    const validStatuses = ['new', 'read', 'replied', 'closed'];
    const validPriorities = ['low', 'medium', 'high', 'urgent'];

    if (status && !validStatuses.includes(status)) {
      return next(errorHandler(400, 'Invalid status'));
    }

    if (priority && !validPriorities.includes(priority)) {
      return next(errorHandler(400, 'Invalid priority'));
    }

    const inquiry = await Inquiry.findById(inquiryId);
    if (!inquiry) {
      return next(errorHandler(404, 'Inquiry not found'));
    }

    // Only landlord can update status and priority
    if (inquiry.landlord.toString() !== userId) {
      return next(errorHandler(403, 'Only landlord can update inquiry status'));
    }

    if (status) inquiry.status = status;
    if (priority) inquiry.priority = priority;

    await inquiry.save();

    res.status(200).json({
      success: true,
      message: 'Inquiry updated successfully',
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
};

// Get inquiry statistics for landlord
export const getInquiryStatistics = async (req, res, next) => {
  try {
    const landlordId = req.user.id;

    const stats = await Inquiry.aggregate([
      { $match: { landlord: landlordId } },
      {
        $group: {
          _id: null,
          totalInquiries: { $sum: 1 },
          newInquiries: {
            $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] }
          },
          readInquiries: {
            $sum: { $cond: [{ $eq: ['$status', 'read'] }, 1, 0] }
          },
          repliedInquiries: {
            $sum: { $cond: [{ $eq: ['$status', 'replied'] }, 1, 0] }
          },
          closedInquiries: {
            $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
          },
          highPriorityInquiries: {
            $sum: { $cond: [{ $in: ['$priority', ['high', 'urgent']] }, 1, 0] }
          }
        }
      }
    ]);

    const result = stats[0] || {
      totalInquiries: 0,
      newInquiries: 0,
      readInquiries: 0,
      repliedInquiries: 0,
      closedInquiries: 0,
      highPriorityInquiries: 0
    };

    // Get recent inquiries
    const recentInquiries = await Inquiry.find({ landlord: landlordId })
      .populate('listing', 'name address')
      .populate('inquirer', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        statistics: result,
        recentInquiries
      }
    });
  } catch (error) {
    next(error);
  }
};
