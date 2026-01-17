import { User, CreateUserDTO, UpdateUserDTO } from '../entities/User';

/**
 * IUserService - Input Port (Driving Port)
 * SIGNAL: Domain defines what it offers to external world
 * SIGNAL: This is an INPUT port - external world calls domain through this
 * SIGNAL: Primary adapters (controllers) depend on this interface
 */
export interface IUserService {
  /**
   * Get all users
   * SIGNAL: Service may add additional business logic before returning
   */
  getAllUsers(): Promise<User[]>;

  /**
   * Get a user by ID
   * @throws Error if user not found
   */
  getUserById(id: string): Promise<User>;

  /**
   * Create a new user with validation
   * SIGNAL: Service validates before calling Repository
   * @throws Error if validation fails or email already exists
   */
  createUser(userData: CreateUserDTO): Promise<User>;

  /**
   * Update a user with validation
   * SIGNAL: Service validates updates before calling Repository
   * @throws Error if validation fails or user not found
   */
  updateUser(id: string, userData: UpdateUserDTO): Promise<User>;

  /**
   * Delete a user
   * @throws Error if user not found
   */
  deleteUser(id: string): Promise<void>;
}
