import { Request, Response, NextFunction } from 'express';
import { createLogger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

const requestLogger = createLogger('HTTP');

export const requestLoggingMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // Generate unique request ID for tracing
    const requestId = (req.headers['x-request-id'] as string) || uuidv4();
    req.headers['x-request-id'] = requestId;

    const startTime = Date.now();

    // Log request
    requestLogger.info('Incoming request', {
        requestId,
        method: req.method,
        path: req.path,
        ip: req.ip,
        userAgent: req.get('user-agent'),
    });

    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - startTime;

        const logData = {
            requestId,
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
        };

        // Use appropriate log level based on status
        if (res.statusCode >= 500) {
            requestLogger.error('Request failed', logData);
        } else if (res.statusCode >= 400) {
            requestLogger.warn('Request error', logData);
        } else {
            requestLogger.info('Request completed', logData);
        }
    });

    next();
};
