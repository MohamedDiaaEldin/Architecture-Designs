// Domain Entity - Pure domain model with no external dependencies

/**
 * Core User entity
 * SIGNAL: Pure domain model - no framework dependencies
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
 * SIGNAL: Separates external input from domain entity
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
