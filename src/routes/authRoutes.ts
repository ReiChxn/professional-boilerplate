import rateLimit from 'express-rate-limit';
import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { VerificationController } from '../controllers/verificationController';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/auth';

import {
    loginSchema,
    registerSchema,
    verifyEmailSchema,
    resendVerificationSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
} from '../dto/auth.dto';

export const authRoutes = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'AUTH_RATE_LIMIT',
            message: 'Too many login attempts. Try again in 15 minutes.',
        },
    },
});

const emailLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.body.email.toLowerCase(),
    message: {
        success: false,
        error: {
            code: 'EMAIL_RATE_LIMIT',
            message: 'Too many email requests. Try again in 1 hour.',
        },
    },
});

// Register user
authRoutes.post(
    '/register',
    validate(registerSchema),
    asyncHandler(AuthController.register)
);

// Login user
authRoutes.post(
    '/login',
    loginLimiter,
    validate(loginSchema),
    asyncHandler(AuthController.login)
);

// Get current user (PROTECTED)
authRoutes.get(
    '/me',
    authMiddleware,
    asyncHandler(AuthController.getMe)
);

// Verify email
authRoutes.get(
    '/verify-email',
    validate(verifyEmailSchema, 'query'),
    asyncHandler(VerificationController.verifyEmail)
);

// Resend verification email
authRoutes.post(
    '/resend-verification',
    validate(resendVerificationSchema),
    emailLimiter,
    asyncHandler(VerificationController.resendVerification)
);


// Forgot password
authRoutes.post(
    '/forgot-password',
    validate(forgotPasswordSchema),
    emailLimiter,
    asyncHandler(VerificationController.forgotPassword)
);

// Reset password
authRoutes.post(
    '/reset-password',
    validate(resetPasswordSchema),
    asyncHandler(VerificationController.resetPassword)
);
