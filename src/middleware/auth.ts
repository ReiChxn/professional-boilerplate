
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';
import { UnauthorizedError } from '../utils/error';
import { createLogger } from '../utils/logger';

const logger = createLogger('AuthMiddleware');

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: number;
                email: string;
                role?: string;
            };
        }
    }
}

// Authentication middleware
export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // Extract authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            throw new UnauthorizedError('No token provided');
        }

        // Check Bearer token format
        if (!authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedError('Invalid token format');
        }

        // Extract token
        const token = authHeader.split(' ')[1];

        if (!token) {
            throw new UnauthorizedError('No token provided');
        }

        // Verify token
        const decoded = await AuthService.verifyToken(token);

        // Attach user information to request
        req.user = decoded;

        logger.debug('Token validated', {
            userId: decoded.userId,
        });

        next();

    } catch (error) {
        if (error instanceof UnauthorizedError) {
            logger.warn('Authentication failed', {
                path: req.path,
                error: error.message,
            });

            next(error);
        } else {
            logger.error('Auth middleware error', { error });

            next(
                new UnauthorizedError('Authentication failed')
            );
        }
    }
};

// Optional authentication middleware
export const optionalAuthMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];

            if (token) {
                const decoded = await AuthService.verifyToken(token);
                req.user = decoded;
            }
        }

        next();

    } catch (error) {
        next();
    }
};
