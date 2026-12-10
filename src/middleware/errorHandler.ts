import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { logger } from '../utils/logger';

/**
 * Global error handling middleware
 * MUST be registered AFTER all routes
 */
export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // Default values
    let statusCode = 500;
    let errorCode = 'INTERNAL_ERROR';
    let message = 'An unexpected error occurred';
    let isOperational = false;
    let details: any = undefined;

    // Handle our custom AppError
    if (err instanceof AppError) {
        statusCode = err.statusCode;
        errorCode = err.errorCode;
        message = err.message;
        isOperational = err.isOperational;

        if (err instanceof ValidationError) {
            details = err.details;
        }
    }
    // Handle TypeORM errors
    else if (err.name === 'QueryFailedError') {
        statusCode = 400;
        errorCode = 'DATABASE_ERROR';
        message = 'Database operation failed';
        logger.error('Database error:', err);
    }
    // Handle JSON parsing errors
    else if (err instanceof SyntaxError && 'body' in err) {
        statusCode = 400;
        errorCode = 'INVALID_JSON';
        message = 'Invalid JSON in request body';
    }
    // Handle unknown errors
    else {
        logger.error('Unexpected error:', err);
    }

    // Log appropriately
    if (isOperational) {
        logger.warn(`Operational error: ${message}`, {
            errorCode,
            path: req.path,
            method: req.method,
        });
    } else {
        logger.error('Unexpected error:', {
            error: err,
            path: req.path,
            method: req.method,
        });
    }

    // Send response
    res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message,
            ...(details && { details }),
            // Only show stack trace in development
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        },
    });
};

/**
 * 404 handler for undefined routes
 * MUST be registered AFTER all routes but BEFORE error handler
 */
export const notFoundHandler = (req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'ROUTE_NOT_FOUND',
            message: `Route ${req.method} ${req.originalUrl} not found`,
        },
    });
};
