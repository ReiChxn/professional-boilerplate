import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { NotFoundError, ConflictError } from '../utils/errors';
import bcrypt from 'bcrypt';
import { createLogger } from '../utils/logger';

const logger = createLogger('UserService');
const userRepository = AppDataSource.getRepository(User);

interface FindAllOptions {
    page: number;
    limit: number;
    sort: string;
    order: 'ASC' | 'DESC';
}

export class UserService {
    /**
     * Find all users with pagination
     */
    static async findAll(options: FindAllOptions): Promise<[User[], number]> {
        const { page, limit, sort, order } = options;
        const skip = (page - 1) * limit;

        return userRepository.findAndCount({
            // @ts-ignore — document uses array syntax; TypeORM types in this version expect object syntax
            select: ['id', 'name', 'email', 'isActive', 'age', 'createdAt', 'updatedAt'],
            order: { [sort]: order },
            skip,
            take: limit,
        });
    }

    /**
     * Find user by ID
     */
    static async findById(id: number): Promise<User> {
        const user = await userRepository.findOne({
            where: { id },
            // @ts-ignore — document uses array syntax; TypeORM types in this version expect object syntax
            select: ['id', 'name', 'email', 'isActive', 'age', 'createdAt', 'updatedAt'],
        });

        if (!user) {
            throw new NotFoundError('User', id);
        }

        return user;
    }

    /**
     * Create new user
     */
    static async create(data: {
        name: string;
        email: string;
        password: string;
        age?: number;
    }): Promise<User> {
        // Check for duplicate email
        const existing = await userRepository.findOne({
            where: { email: data.email },
        });

        if (existing) {
            throw new ConflictError('A user with this email already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(data.password, 10);

        // Create user
        const user = userRepository.create({
            ...data,
            password: hashedPassword,
        });

        const savedUser = await userRepository.save(user);

        // Remove password from response
        delete (savedUser as any).password;

        return savedUser;
    }

    /**
     * Update user
     */
    static async update(id: number, data: Partial<User>): Promise<User> {
        const user = await userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundError('User', id);
        }

        // Check email uniqueness if changing
        if (data.email && data.email !== user.email) {
            const existing = await userRepository.findOne({
                where: { email: data.email },
            });

            if (existing) {
                throw new ConflictError('A user with this email already exists');
            }
        }

        // Update fields
        Object.assign(user, data);

        return userRepository.save(user);
    }

    /**
     * Delete user
     */
    static async delete(id: number): Promise<void> {
        const user = await userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundError('User', id);
        }

        await userRepository.remove(user);
    }
}
