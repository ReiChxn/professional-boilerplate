import winston from 'winston';
import path from 'path';
import { config } from '../config/env';

// Custom log format
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.metadata({ fillExcept: ['message', 'level', 'timestamp'] }),
    winston.format.json()
);

// Console format (colorized for development)
const consoleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, metadata }) => {
        const meta = metadata && typeof metadata === 'object' && Object.keys(metadata as object).length
            ? JSON.stringify(metadata)
            : '';
        return `${timestamp} [${level}]: ${message} ${meta}`;
    })
);

// Create logger
export const logger = winston.createLogger({
    level: config.isProd ? 'info' : 'debug',
    format: logFormat,
    defaultMeta: { service: 'api' },
    transports: [
        // All logs
        new winston.transports.File({
            filename: path.join('logs', 'combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
        // Error logs only
        new winston.transports.File({
            filename: path.join('logs', 'error.log'),
            level: 'error',
            maxsize: 5242880,
            maxFiles: 5,
        }),
    ],
    // Don't exit on unhandled exceptions (keep server running)
    exitOnError: false,
});

// Add console transport in development
if (config.isDev) {
    logger.add(new winston.transports.Console({
        format: consoleFormat,
    }));
}

// Create child logger for specific contexts
export const createLogger = (context: string) => {
    return logger.child({ context });
};

// Example usage:
// const userLogger = createLogger('UserService');
// userLogger.info('User created', { userId: 123 });
