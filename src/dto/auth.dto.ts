
import Joi from 'joi';

// Login validation
export const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

// Registration validation
export const registerSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().max(100).required(),
    password: Joi.string().min(8).max(72).required(),
});

// Email verification validation
export const verifyEmailSchema = Joi.object({
    token: Joi.string().hex().length(64).required(),
});

// Resend verification validation
export const resendVerificationSchema = Joi.object({
    email: Joi.string().email().required(),
});

// Forgot password validation
export const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().required(),
});

// Reset password validation
export const resetPasswordSchema = Joi.object({
    token: Joi.string().hex().length(64).required(),
    newPassword: Joi.string().min(8).max(72).required(),
});
