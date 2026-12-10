/**
 * Base error class for all application errors
 */
export class AppError extends Error {
    public readonly statusCode: number;
    public readonly errorCode: string;
    public readonly isOperational: boolean;

    constructor(
        message: string,
        statusCode: number,
        errorCode: string,
        isOperational = true
    ) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.isOperational = isOperational;

        // Maintains proper stack trace
        Error.captureStackTrace(this, this.constructor);

        // Set prototype explicitly (TypeScript quirk)
        Object.setPrototypeOf(this, new.target.prototype);
    }
}

/**
 * Resource not found (404)
 */
export class NotFoundError extends AppError {
    constructor(resource: string, id?: string | number) {
        const message = id
            ? `${resource} with ID ${id} not found`
            : `${resource} not found`;
        super(message, 404, 'NOT_FOUND');
    }
}

/**
 * Invalid input data (400)
 */
export class ValidationError extends AppError {
    public readonly details: any;

    constructor(message: string, details?: any) {
        super(message, 400, 'VALIDATION_ERROR');
        this.details = details;
    }
}

/**
 * Authentication required (401)
 */
export class UnauthorizedError extends AppError {
    constructor(message = 'Authentication required') {
        super(message, 401, 'UNAUTHORIZED');
    }
}

/**
 * Authenticated but no permission (403)
 */
export class ForbiddenError extends AppError {
    constructor(message = 'You do not have permission to perform this action') {
        super(message, 403, 'FORBIDDEN');
    }
}

/**
 * Resource conflict (409)
 */
export class ConflictError extends AppError {
    constructor(message: string) {
        super(message, 409, 'CONFLICT');
    }
}

/**
 * Too many requests (429)
 */
export class TooManyRequestsError extends AppError {
    constructor(message = 'Too many requests. Please try again later.') {
        super(message, 429, 'TOO_MANY_REQUESTS');
    }
}

/**
 * Unexpected server error (500)
 */
export class InternalError extends AppError {
    constructor(message = 'An unexpected error occurred') {
        super(message, 500, 'INTERNAL_ERROR', false); // Not operational
    }
}
