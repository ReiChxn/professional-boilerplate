# Professional Node.js / TypeScript / MySQL Boilerplate

A production-ready backend boilerplate built with **Node.js**,
**TypeScript**, **Express**, **TypeORM**, and **MySQL**. It implements
centralized error handling, request validation with Joi, structured logging
with Winston, security middleware, database migrations and seeders, and a
complete **User CRUD** vertical slice.
## Features
- **TypeScript + Express Architecture:** Clean layered separation across
config, routes, controllers, services, entities, DTOs, middleware, and
utilities.
- **Centralized Error Handling:** Custom `AppError` subclasses
(`NotFoundError`, `ValidationError`, `UnauthorizedError`, `ForbiddenError`,
`ConflictError`, `InternalError`), `asyncHandler` wrapper, and global
`errorHandler` / `notFoundHandler` middleware with consistent JSON error
responses.
- **Request & Environment Validation:** Joi validation schemas for request
bodies, params, and query strings (`validate` middleware), plus startup
environment variable validation.
- **Structured Logging:** Winston logger with daily/size-rotated log files
(`logs/combined.log` and `logs/error.log`), request ID tracking via
`requestLoggingMiddleware`, and colorized console logs in development.
- **Security Middleware:** `helmet` security headers, `cors` configuration,
and `express-rate-limit` on `/api/` routes.
- **Database Layer (TypeORM + MySQL):** `User` entity with password hashing
(`bcrypt`), `synchronize: false`, versioned migrations, and idempotent
seeders.
- **Health Check & Graceful Shutdown:** `/health` endpoint verifying live
MySQL connectivity and graceful handling of `SIGTERM` and `SIGINT`.

## Setup Instructions
1. **Clone or open the project folder:**
 ```bash
 git clone [https://github.com/YOUR_USERNAME/professionalboilerplate.git](https://github.com/YOUR_USERNAME/professionalboilerplate.git)
 cd professional-boilerplate

2. Install dependencies:
npm install

3. Create the MySQL database: In MySQL Workbench or the MySQL CLI, run:
CREATE DATABASE boilerplate_db;

4. Configure environment variables: Copy .env.example to .env and fill in your local
credentials:
cp .env.example .env

5. Run migrations and seed data:
npm run migration:run
npm run seed

6. Start the development server:
npm run dev
Or build and run for production:
npm run build
npm start

Environment Variables
Variable Description Example / Default
NODE_ENV Application environment (development,
production, test)
development
PORT HTTP port the Express server listens on 3000
DB_HOST MySQL host address localhost
DB_PORT MySQL port 3306
DB_USERNAME MySQL database username root
DB_PASSWORD MySQL database password your_mysql_password
Variable Description Example / Default
DB_DATABASE Target MySQL database name boilerplate_db
FRONTEND_URL Allowed origin URL for CORS http://localhost:4200

API Endpoints
Health Check
• GET /health — Returns service uptime, status, timestamp, and MySQL connection
status (200 OK when healthy, 503 Service Unavailable if DB check fails).
Users (/api/users)
• GET /api/users — Retrieves paginated users. Supports query params: page (default 1),
limit (default 10, max 100), sort (createdAt, updatedAt, name, email), and order
(ASC, DESC).
• GET /api/users/:id — Retrieves a single user by numeric ID (200 OK or 404 Not
Found).
• POST /api/users — Creates a new user (name, email, password, optional age).
Returns 201 Created, 400 Bad Request on validation failure, or 409 Conflict if the
email already exists.
• PUT /api/users/:id — Updates an existing user (name, email, age, isActive; at least
one field required). Returns 200 OK, 404 Not Found, or 409 Conflict.
• DELETE /api/users/:id — Deletes a user by ID (204 No Content or 404 Not
Found).

Migrations and Seeders
• Generate a new migration from entity changes:
npm run migration:generate -- -n InitialSchema
• Apply pending migrations:
npm run migration:run
• Revert the last migration:
npm run migration:revert
• Run database seeders:
npm run seed
(Seeds admin@example.com and test@example.com if they do not already exist.)

REFLECTION QUESTIONS

1. What was the most challenging part of building this boilerplate? How did you overcome it?
^ The most challenging part was configuring the database, migrations, and fixing errors in the code. I overcame these challenges by following the instructions, testing each part, and fixing errors one at a time until the project worked properly.

2. How does this boilerplate differ from your Midterm project? What specific improvements did you make?
^ This boilerplate is more organized and structured compared to my Midterm project. I improved the code by adding validation, centralized error handling, database migrations, and reusable components, making it easier to maintain and expand.

3. Why is centralized error handling better than try-catch in every controller?
^ Centralized error handling makes the code cleaner and avoids repeating the same error-handling code in every controller. It also ensures that errors are handled consistently and return proper responses to the client.

4. How does request validation with Joi improve security and code quality?
^ Joi checks if the data sent by the client is valid before processing it. It helps prevent invalid or unexpected data from entering the application, improves security, and reduces errors.

5. What's the difference between synchronize: true and migrations? Why are migrations essential for production?
^ Synchronize automatically changes the database structure based on the entities, while migrations allow developers to make controlled changes to the database. Migrations are essential in production because they help prevent unexpected changes or data loss and keep database updates organized.

6. How does structured logging (Winston) help in production debugging compared to console.log?
^ Winston provides organized logs with timestamps, severity levels, and useful information about errors. Unlike console.log, it makes it easier to track problems, identify their causes, and monitor the application in production.

7. If you had to add a new feature (e.g., Product CRUD), how would you use this boilerplate? What would you need to add?
^ I would follow the existing User CRUD structure to create the Product feature. I would add a Product entity, migration, service, controller, routes, and validation schemas. This would allow me to reuse the existing error handling, database configuration, and other features.

8. What additional features would you add to make this boilerplate even more production-ready?
^ I would add authentication and authorization, automated testing, rate limiting, API documentation, and improved security features. These would make the application more secure, reliable, and easier to maintain.