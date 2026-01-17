import { User, CreateUserDTO, UpdateUserDTO } from '../entities/User';

/**
 * IUserRepository - Output Port (Driven Port)
 * SIGNAL: Domain defines what it needs from persistence layer
 * SIGNAL: This is an OUTPUT port - domain needs data from outside
 * SIGNAL: Adapters (secondary) will implement this interface
 */
export interface IUserRepository {
  /**
   * Retrieve all users from storage
   */
  findAll(): Promise<User[]>;

  /**
   * Find a user by their unique ID
   * @returns User or null if not found
   */
  findById(id: string): Promise<User | null>;

  /**
   * Find a user by their email address
   * @returns User or null if not found
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Create a new user in storage
   * SIGNAL: Repository generates ID and timestamps
   */
  create(userData: CreateUserDTO): Promise<User>;

  /**
   * Update an existing user
   * @returns Updated user or null if not found
   */
  update(id: string, userData: UpdateUserDTO): Promise<User | null>;

  /**
   * Delete a user from storage
   * @returns true if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;
}
