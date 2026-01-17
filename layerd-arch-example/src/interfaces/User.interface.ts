// SIGNAL: Interface definitions - These contracts enforce layer boundaries and enable dependency inversion

/**
 * Core User entity with all fields
 */
export interface User {
  id: string;
  name: string;
  email: string;
  age?: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * DTO for creating a new user
 * SIGNAL: Separates HTTP input from domain entity
 */
export interface CreateUserDTO {
  name: string;
  email: string;
  age?: number;
}

/**
 * DTO for updating an existing user
 * SIGNAL: All fields optional for partial updates
 */
export interface UpdateUserDTO {
  name?: string;
  email?: string;
  age?: number;
}

/**
 * Repository interface - Layer 1: Data Access
 * SIGNAL: Abstract data operations - Service depends on this interface, not concrete implementation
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

/**
 * Service interface - Layer 2: Business Logic
 * SIGNAL: Abstract business operations - Controller depends on this interface, not concrete implementation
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
