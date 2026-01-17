import { v4 as uuidv4 } from 'uuid';
import { User, CreateUserDTO, UpdateUserDTO } from '../../../../domain/entities/User';
import { IUserRepository } from '../../../../domain/ports/IUserRepository';

/**
 * UserRepository - Secondary Adapter (Driven Adapter)
 * SIGNAL: Implements IUserRepository output port from domain
 * SIGNAL: This is a SECONDARY adapter - implements what domain needs
 * SIGNAL: NO business logic, only data operations
 * SIGNAL: Can be swapped for database implementation without changing domain
 */
export class UserRepository implements IUserRepository {
  // SIGNAL: In-memory storage - Replace with database in production
  private users: User[] = [];

  /**
   * Get all users from storage
   * SIGNAL: Pure data retrieval - No filtering or business logic
   */
  async findAll(): Promise<User[]> {
    return [...this.users]; // Return copy to prevent external mutations
  }

  /**
   * Find user by ID
   * SIGNAL: Returns null if not found - Domain layer decides how to handle
   */
  async findById(id: string): Promise<User | null> {
    const user = this.users.find(u => u.id === id);
    return user || null;
  }

  /**
   * Find user by email
   * SIGNAL: Data lookup only - NO validation of email format (that's domain layer)
   */
  async findByEmail(email: string): Promise<User | null> {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  /**
   * Create new user
   * SIGNAL: Repository generates ID and timestamps - This IS data layer responsibility
   * SIGNAL: NO validation here - assumes Domain layer already validated
   */
  async create(userData: CreateUserDTO): Promise<User> {
    const now = new Date();
    const newUser: User = {
      id: uuidv4(), // SIGNAL: Repository generates unique ID
      name: userData.name,
      email: userData.email,
      age: userData.age,
      createdAt: now, // SIGNAL: Repository manages timestamps
      updatedAt: now,
    };

    this.users.push(newUser);
    return newUser;
  }

  /**
   * Update existing user
   * SIGNAL: Returns null if not found - Domain layer handles error response
   * SIGNAL: NO validation of update data - Domain layer responsibility
   */
  async update(id: string, userData: UpdateUserDTO): Promise<User | null> {
    const userIndex = this.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return null; // SIGNAL: Return null, don't throw - let Domain decide
    }

    // SIGNAL: Update only provided fields (partial update)
    const updatedUser: User = {
      ...this.users[userIndex],
      ...userData,
      updatedAt: new Date(), // SIGNAL: Repository updates timestamp
    };

    this.users[userIndex] = updatedUser;
    return updatedUser;
  }

  /**
   * Delete user by ID
   * SIGNAL: Returns boolean - true if deleted, false if not found
   * SIGNAL: NO authorization check - that would be Domain layer
   */
  async delete(id: string): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter(u => u.id !== id);

    // SIGNAL: Return whether deletion occurred (length changed)
    return this.users.length < initialLength;
  }
}
