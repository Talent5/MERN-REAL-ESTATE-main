import ReferenceCheck from '../models/referenceCheck.model.js';
import Application from '../models/application.model.js';
import { errorHandler } from '../utilis/error.js';
import crypto from 'crypto';

export const createReferenceCheck = async (req, res, next) => {
    try {
        const { applicationId, referenceName, referenceEmail, referencePhone, relationship } = req.body;

        // Verify application exists
        const application = await Application.findById(applicationId);
        if (!application) {
            return next(errorHandler(404, 'Application not found'));
        }

        // Generate a secure token for the reference to access the form
        const token = crypto.randomBytes(32).toString('hex');

        const referenceCheck = await ReferenceCheck.create({
            application: applicationId,
            referenceName,
            referenceEmail,
            referencePhone,
            relationship,
            token,
            status: 'pending' // Initial status
        });

        // TODO: Send email to reference with the link containing the token
        // const link = `${process.env.CLIENT_URL}/reference-check/${token}`;
        // await sendEmail(referenceEmail, 'Reference Check Request', link);

        // For now, we'll just return the reference check object
        // In a real app, we wouldn't return the token in the response unless it's for testing
        res.status(201).json(referenceCheck);
    } catch (error) {
        next(error);
    }
};

export const getReferenceChecks = async (req, res, next) => {
    try {
        const { applicationId } = req.params;

        // Verify user has access (landlord of the listing or the applicant)
        // This logic depends on how you want to restrict access. 
        // For now, assuming the caller is authorized if they have the applicationId.
        // In a real app, you'd check req.user.id against application.applicant or application.landlord

        const checks = await ReferenceCheck.find({ application: applicationId });
        res.status(200).json(checks);
    } catch (error) {
        next(error);
    }
};

export const submitReferenceResponse = async (req, res, next) => {
    try {
        const { token, rating, comments, wouldRentAgain } = req.body;

        // Find the reference check by token (we need to query for the token which is selected: false by default)
        // actually, we can't query by a field that is select: false easily with findOne without explicitly selecting it?
        // Wait, findOne queries the DB, select: false just means it's not returned by default.
        // But to query BY it, it just works. To RETURN it, we need .select('+token').

        const referenceCheck = await ReferenceCheck.findOne({ token });

        if (!referenceCheck) {
            return next(errorHandler(404, 'Invalid or expired reference token'));
        }

        if (referenceCheck.status === 'responded' || referenceCheck.status === 'verified') {
            return next(errorHandler(400, 'Reference check already completed'));
        }

        referenceCheck.response = {
            rating,
            comments,
            wouldRentAgain,
            submittedAt: new Date()
        };
        referenceCheck.status = 'responded';

        // Clear the token so it can't be used again? Or keep it for record?
        // Let's keep it but the status check prevents reuse.

        await referenceCheck.save();

        res.status(200).json({ message: 'Reference submitted successfully' });
    } catch (error) {
        next(error);
    }
};
