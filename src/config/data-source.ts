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

    // Entities
    entities: [User],

    // Migrations (production-ready!)
    synchronize: false,  // NEVER use in production
    migrations: [path.join(__dirname, '../migrations/*.{ts,js}')],

    // Logging
    logging: config.isDev ? ['error', 'warn'] : ['error'],
    logger: 'advanced-console',

    // Connection pool
    extra: {
        connectionLimit: 10,
    },
});
