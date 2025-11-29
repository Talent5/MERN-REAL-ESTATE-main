import mongoose from "mongoose";

const referenceCheckSchema = new mongoose.Schema({
    application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },
    referenceName: {
        type: String,
        required: true,
        trim: true
    },
    referenceEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    referencePhone: {
        type: String,
        required: true
    },
    relationship: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'sent', 'responded', 'verified', 'failed'],
        default: 'pending'
    },
    response: {
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        comments: {
            type: String,
            maxlength: 1000
        },
        wouldRentAgain: {
            type: Boolean
        },
        submittedAt: Date
    },
    token: {
        type: String, // Unique token for the reference to access the form
        select: false
    }
}, {
    timestamps: true
});

// Index for efficient lookups
referenceCheckSchema.index({ application: 1 });
referenceCheckSchema.index({ status: 1 });

const ReferenceCheck = mongoose.model('ReferenceCheck', referenceCheckSchema);

export default ReferenceCheck;
