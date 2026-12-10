
import { Request, Response } from 'express';
import { VerificationService } from '../services/verificationService';
import { ValidationError } from '../utils/error';
import { sendSuccess } from '../utils/response';

export class VerificationController {

    // GET /api/auth/verify-email
    static async verifyEmail(req: Request, res: Response) {
        const { token } = req.query;

        if (!token || typeof token !== 'string') {
            throw new ValidationError('Invalid verification token');
        }

        await VerificationService.verifyEmail(token);

        sendSuccess(
            res,
            null,
            'Email verified successfully. You can now log in.'
        );
    }

    // POST /api/auth/resend-verification
    static async resendVerification(req: Request, res: Response) {
        const { email } = req.body;

        await VerificationService.resendVerification(email);

        sendSuccess(
            res,
            null,
            'If an unverified account exists, a verification email has been sent.'
        );
    }

    // POST /api/auth/forgot-password
    static async forgotPassword(req: Request, res: Response) {
        const { email } = req.body;

        await VerificationService.forgotPassword(email);

        sendSuccess(
            res,
            null,
            'If an account with that email exists, a reset link has been sent.'
        );
    }

    // POST /api/auth/reset-password
    static async resetPassword(req: Request, res: Response) {
        const { token, newPassword } = req.body;

        await VerificationService.resetPassword(
            token,
            newPassword
        );

        sendSuccess(
            res,
            null,
            'Password reset successfully. You can now log in with your new password.'
        );
    }
}
