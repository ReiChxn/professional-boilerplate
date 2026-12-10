
import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { sendSuccess, sendCreated } from '../utils/response';
import { UnauthorizedError } from '../utils/error';
import { createLogger } from '../utils/logger';

const logger = createLogger('AuthController');

export class AuthController {

        // POST /api/auth/register
    static async register(req: Request, res: Response) {
        const { name, email, password } = req.body;

        const result = await AuthService.register({
            name,
            email,
            password,
        });

        logger.info('Registration successful', {
            userId: result.userId,
        });

        sendCreated(
            res,
            { userId: result.userId },
            result.message
        );
    }

    static async login(req: Request, res: Response) {
        const { email, password } = req.body;

        const authResponse = await AuthService.login({
            email,
            password,
        });

        logger.info('Login successful', {
            userId: authResponse.user.id,
        });

        sendSuccess(res, authResponse, 'Login successful');
    }

    static async getMe(req: Request, res: Response) {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith('Bearer ')) {
            throw new UnauthorizedError('No token provided');
        }

        const token = authorization.split(' ')[1];

        if (!token) {
            throw new UnauthorizedError('No token provided');
        }

        const user = await AuthService.getUserFromToken(token);

        sendSuccess(res, user);
    }
}

