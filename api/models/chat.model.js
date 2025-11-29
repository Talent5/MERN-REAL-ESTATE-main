import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['landlord', 'tenant', 'student', 'admin'],
      required: true
    }
  }],
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing'
  },
  messages: [{
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: 1000
    },
    messageType: {
      type: String,
      enum: ['text', 'image', 'document', 'location'],
      default: 'text'
    },
    attachments: [{
      url: String,
      type: String,
      filename: String
    }],
    readBy: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      readAt: {
        type: Date,
        default: Date.now
      }
    }],
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  lastMessage: {
    content: String,
    timestamp: Date,
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  chatType: {
    type: String,
    enum: ['inquiry', 'booking', 'support'],
    default: 'inquiry'
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'closed'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
chatSchema.index({ 'participants.userId': 1 });
chatSchema.index({ listingId: 1 });
chatSchema.index({ 'lastMessage.timestamp': -1 });

const Chat = mongoose.model('Chat', chatSchema);
export default Chat;
