
import { DataSource } from 'typeorm';
import { config } from './env';
import { User } from '../entities/User';
import path from 'path';

export const AppDataSource = new DataSource({
    type: 'mysql',
    host: config.db.host,
    port: config.db.port,
    username: config.db.username,
    password: config.db.password,
    database: config.db.database,

    // SSL support for cloud databases
    ssl: config.db.ssl
        ? { rejectUnauthorized: true }
        : undefined,

    // Entities
    entities: [User],

    // Migrations
    // Never use synchronize in production
    synchronize: false,
    migrations: [
        path.join(__dirname, '../migrations/*.{ts,js}')
    ],

    // Logging
    logging: config.isDev
        ? ['error', 'warn', 'info']
        : ['error'],

    logger: 'advanced-console',

    // Connection pool
    extra: {
        connectionLimit: config.isProd ? 20 : 5,
    },
});
