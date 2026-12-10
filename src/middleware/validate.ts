import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/error';

type ValidationSource = 'body' | 'params' | 'query';

/**
 * Creates validation middleware for a specific part of the request
 */
export const validate = (
    schema: Joi.ObjectSchema,
    source: ValidationSource = 'body'
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,      // Collect all errors
            stripUnknown: true,     // Remove unknown fields
            convert: true,          // Type coercion (string "123" → number 123)
        });

        if (error) {
            // Format detailed error messages
            const details = error.details.map((detail) => ({
                field: detail.path.join('.'),
                message: detail.message,
                type: detail.type,
            }));

            const message = details.map(d => d.message).join(', ');

            throw new ValidationError(message, details);
        }

        // Replace request data with validated/sanitized version
        if (source === 'query') {
             Object.defineProperty(req, 'query', {
            value: value,
            writable: true,
            configurable: true,
        });
    } else {
        req[source] = value;
}

next();
    };
};
