
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from '../config/env';

/**
 * HTTP header security
 */
export const helmetMiddleware = helmet({
    contentSecurityPolicy: config.isProd ? undefined : false,
    crossOriginEmbedderPolicy: false,
});

/**
 * CORS configuration for development and production
 */
export const corsMiddleware = cors({
    origin: config.isProd
        ? config.frontendUrl
        : ['http://localhost:4200', 'http://localhost:3000'],

    credentials: true,

    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
    ],

    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
    ],

    exposedHeaders: ['X-Total-Count'],
});

/**
 * General API rate limiting
 */
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later',
        },
    },
});

/**
 * Stricter limiter for authentication endpoints
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,

    message: {
        success: false,
        error: {
            code: 'AUTH_RATE_LIMIT',
            message: 'Too many login attempts, please try again in 15 minutes',
        },
    },
});
