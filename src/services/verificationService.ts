
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { MoreThan } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { ValidationError } from '../utils/error';
import { createLogger } from '../utils/logger';
import { EmailService } from './emailService';

const logger = createLogger('VerificationService');
const userRepository = AppDataSource.getRepository(User);

export class VerificationService {

    // 1. Verify email address
    static async verifyEmail(token: string) {
        const result = await userRepository.update(
            {
                verificationToken: token,
                verificationTokenExpiry: MoreThan(new Date()),
                isVerified: false,
            },
            {
                isVerified: true,
                verificationToken: null,
                verificationTokenExpiry: null,
            }
        );

        if (result.affected !== 1) {
            throw new ValidationError(
                'Invalid or expired verification token'
            );
        }

        logger.info('Email verified successfully');
    }

    // 2. Resend verification email
    static async resendVerification(email: string) {
        const user = await userRepository.findOne({
            where: { email },
        });

        if (!user || user.isVerified || !user.isActive) {
            return;
        }

        const token = crypto.randomBytes(32).toString('hex');

        user.verificationToken = token;

        user.verificationTokenExpiry = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        await userRepository.save(user);

        try {
            await EmailService.sendVerificationEmail(email, token);

            logger.info('Verification email resent', {
                userId: user.id,
            });
        } catch {
            logger.error('Failed to resend verification email');
        }
    }

    // 3. Forgot password
    static async forgotPassword(email: string) {
        const user = await userRepository.findOne({
            where: { email },
        });

        if (user && user.isActive) {
            const token = crypto.randomBytes(32).toString('hex');

            user.resetPasswordToken = token;

            user.resetPasswordExpiry = new Date(
                Date.now() + 60 * 60 * 1000
            );

            await userRepository.save(user);

            try {
                await EmailService.sendPasswordResetEmail(
                    email,
                    token
                );

                logger.info('Password reset email sent', {
                    userId: user.id,
                });
            } catch {
                logger.error('Failed to send password reset email');
            }
        }

        return {
            message: 'If an account with that email exists, a reset link has been sent.',
        };
    }

    // 4. Reset password
    static async resetPassword(
        token: string,
        newPassword: string
    ) {
        // Find user with a valid reset token
        const user = await userRepository.findOne({
            where: {
                resetPasswordToken: token,
                resetPasswordExpiry: MoreThan(new Date()),
                isActive: true,
            },
            select: {
                id: true,
                password: true,
            },
        });

        if (!user) {
            throw new ValidationError(
                'Invalid or expired password reset token'
            );
        }

        // Prevent reuse of the current password
        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (isSamePassword) {
            throw new ValidationError(
                'New password must be different from your current password.'
            );
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );

        // Update password and invalidate reset token
        const result = await userRepository.update(
            {
                id: user.id,
                password: user.password,
                resetPasswordToken: token,
                resetPasswordExpiry: MoreThan(new Date()),
                isActive: true,
            },
            {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordExpiry: null,
            }
        );

        if (result.affected !== 1) {
            throw new ValidationError(
                'Invalid or expired password reset token'
            );
        }

        logger.info('Password reset successfully', {
            userId: user.id,
        });
    }
}
