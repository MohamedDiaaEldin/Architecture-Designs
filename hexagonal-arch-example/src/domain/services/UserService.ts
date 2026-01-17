import { User, CreateUserDTO, UpdateUserDTO } from '../entities/User';
import { IUserRepository } from '../ports/IUserRepository';
import { IUserService } from '../ports/IUserService';
import { validateEmail, validateName, validateAge } from '../utils/validators';

/**
 * UserService - Domain Service
 * SIGNAL: Implements IUserService input port
 * SIGNAL: Contains ALL business logic - validation, business rules
 * SIGNAL: Depends on IUserRepository output port (interface, not implementation)
 * SIGNAL: NO dependencies on Express, HTTP, or infrastructure
 */
export class UserService implements IUserService {
  // SIGNAL: Constructor dependency injection - Depends on output port interface
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Get all users
   */
  async getAllUsers(): Promise<User[]> {
    return await this.userRepository.findAll();
  }

  /**
   * Get user by ID with validation
   * SIGNAL: Service throws errors (not HTTP responses) - Adapters convert to HTTP
   */
  async getUserById(id: string): Promise<User> {
    // SIGNAL: Business logic - Validate ID is provided
    if (!id || id.trim().length === 0) {
      throw new Error('User ID is required');
    }

    // SIGNAL: Call Repository through output port
    const user = await this.userRepository.findById(id);

    // SIGNAL: Business rule - User must exist
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }

    return user;
  }

  /**
   * Create user with full validation
   * SIGNAL: All validation happens in Domain layer
   */
  async createUser(userData: CreateUserDTO): Promise<User> {
    // SIGNAL: Validation - Required field: name
    if (!userData.name || userData.name.trim().length === 0) {
      throw new Error('Name is required');
    }

    // SIGNAL: Validation - Required field: email
    if (!userData.email || userData.email.trim().length === 0) {
      throw new Error('Email is required');
    }

    // SIGNAL: Validation - Business rule: Name length
    if (!validateName(userData.name)) {
      throw new Error('Name must be between 1 and 100 characters');
    }

    // SIGNAL: Validation - Business rule: Email format
    if (!validateEmail(userData.email)) {
      throw new Error('Invalid email format');
    }

    // SIGNAL: Validation - Business rule: Age must be positive if provided
    if (userData.age !== undefined && !validateAge(userData.age)) {
      throw new Error('Age must be a positive number less than 150');
    }

    // SIGNAL: Business rule - Email must be unique
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // SIGNAL: After validation, call Repository through output port
    return await this.userRepository.create(userData);
  }

  /**
   * Update user with validation
   * SIGNAL: Service validates updates before calling Repository
   */
  async updateUser(id: string, userData: UpdateUserDTO): Promise<User> {
    // SIGNAL: Validation - ID must be provided
    if (!id || id.trim().length === 0) {
      throw new Error('User ID is required');
    }

    // SIGNAL: Validation - At least one field must be provided for update
    if (!userData.name && !userData.email && userData.age === undefined) {
      throw new Error('At least one field must be provided for update');
    }

    // SIGNAL: Validation - Name format if provided
    if (userData.name && !validateName(userData.name)) {
      throw new Error('Name must be between 1 and 100 characters');
    }

    // SIGNAL: Validation - Email format if provided
    if (userData.email && !validateEmail(userData.email)) {
      throw new Error('Invalid email format');
    }

    // SIGNAL: Validation - Age must be positive if provided
    if (userData.age !== undefined && !validateAge(userData.age)) {
      throw new Error('Age must be a positive number less than 150');
    }

    // SIGNAL: Business rule - Email must be unique if being changed
    if (userData.email) {
      const existingUser = await this.userRepository.findByEmail(userData.email);
      // Allow update if email belongs to the same user
      if (existingUser && existingUser.id !== id) {
        throw new Error('User with this email already exists');
      }
    }

    // SIGNAL: Call Repository through output port after all validation passes
    const updatedUser = await this.userRepository.update(id, userData);

    // SIGNAL: Business rule - User must exist
    if (!updatedUser) {
      throw new Error(`User with ID ${id} not found`);
    }

    return updatedUser;
  }

  /**
   * Delete user
   * SIGNAL: Service adds business logic on top of Repository operation
   */
  async deleteUser(id: string): Promise<void> {
    // SIGNAL: Validation - ID must be provided
    if (!id || id.trim().length === 0) {
      throw new Error('User ID is required');
    }

    // SIGNAL: Call Repository through output port
    const deleted = await this.userRepository.delete(id);

    // SIGNAL: Business rule - User must exist to be deleted
    if (!deleted) {
      throw new Error(`User with ID ${id} not found`);
    }

    // SIGNAL: void return - Service doesn't return repository's boolean
  }
}
