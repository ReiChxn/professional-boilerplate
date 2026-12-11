
import nodemailer from 'nodemailer';
import { config } from '../config/env';
import { createLogger } from '../utils/logger';
import { InternalError } from '../utils/error';

const logger = createLogger('EmailService');

// Create reusable email transporter
const transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465,
    requireTLS: config.email.port === 587,
    auth: {
        user: config.email.user,
        pass: config.email.pass,
    },
});

// Verify SMTP connection
transporter.verify()
    .then(() => {
        logger.info('✅ Email service connected');
    })
    .catch((error) => {
        logger.error('❌ Email service connection failed', {
            message: error.message,
        });
    });

export class EmailService {

    // Send verification email
    static async sendVerificationEmail(
        email: string,
        token: string
    ) {
        const verificationLink =
            `${config.frontendUrl}/auth/verify-email?token=${encodeURIComponent(token)}`;

        const html = `
            <div style="font-family: Arial; padding: 20px;">
                <h2>Welcome to Our App!</h2>

                <p>Thank you for registering.
                Please verify your email address.</p>

                <a href="${verificationLink}"
                   style="background-color: #007bff;
                          color: white;
                          padding: 12px 24px;
                          text-decoration: none;
                          border-radius: 5px;">
                    Verify Email Address
                </a>

                <p>Or copy and paste this link:</p>
                <p>${verificationLink}</p>

                <p><strong>
                    This link will expire in 24 hours.
                </strong></p>

                <p>If you did not create an account,
                please ignore this email.</p>
            </div>
        `;

        await this.sendEmail({
            to: email,
            subject: 'Verify Your Email Address',
            html,
        });
    }

    // Send password reset email
    static async sendPasswordResetEmail(
        email: string,
        token: string
    ) {
        const resetLink =
            `${config.frontendUrl}/auth/reset-password?token=${encodeURIComponent(token)}`;

        const html = `
            <div style="font-family: Arial; padding: 20px;">
                <h2>Password Reset Request</h2>

                <p>We received a request to reset
                your password.</p>

                <a href="${resetLink}"
                   style="background-color: #dc3545;
                          color: white;
                          padding: 12px 24px;
                          text-decoration: none;
                          border-radius: 5px;">
                    Reset Password
                </a>

                <p>Or copy and paste this link:</p>
                <p>${resetLink}</p>

                <p><strong>
                    This link will expire in 1 hour.
                </strong></p>

                <p>If you did not request a password reset,
                please ignore this email.</p>
            </div>
        `;

        await this.sendEmail({
            to: email,
            subject: 'Reset Your Password',
            html,
        });
    }

    // Generic email sender
    private static async sendEmail(options: {
        to: string;
        subject: string;
        html: string;
        text?: string;
    }) {
        try {
            const info = await transporter.sendMail({
                from: {
                    name: 'Auth Project',
                    address: config.email.from,
                },
                to: options.to,
                subject: options.subject,
                html: options.html,
                text: options.text,
            });

            logger.info('Email sent successfully', {
                to: options.to,
                subject: options.subject,
                messageId: info.messageId,
            });

            return info;

        } catch (error) {
            logger.error('Failed to send email', {
                message: error instanceof Error
                    ? error.message
                    : 'Unknown error',
            });

            throw new InternalError('Failed to send email');
        }
    }
}
