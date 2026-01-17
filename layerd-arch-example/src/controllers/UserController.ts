import { Request, Response, NextFunction } from 'express';
import { IUserService } from '../interfaces/User.interface';

// SIGNAL: Layer 3 - Controller (Presentation/HTTP Layer)
// Responsibility: HTTP handling, request/response formatting - NO business logic, NO validation
// SIGNAL: Controller NEVER imports Repository - only depends on Service interface

/**
 * UserController handles HTTP requests and responses
 * SIGNAL: Controller depends on IUserService interface - NOT concrete UserService class
 * SIGNAL: Controller has ZERO knowledge of Repository layer - strict layer separation
 */
export class UserController {
  // SIGNAL: Constructor dependency injection - Depends on IUserService interface only
  constructor(private readonly userService: IUserService) {}

  /**
   * GET /api/users - Get all users
   * SIGNAL: HTTP handler extracts nothing from request, calls Service, formats HTTP response
   */
  getAllUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Controller calls Service (never Repository)
      const users = await this.userService.getAllUsers();

      // SIGNAL: HTTP formatting - 200 OK with JSON body
      res.status(200).json({
        success: true,
        data: users,
        count: users.length,
      });
    } catch (error) {
      // SIGNAL: Pass errors to middleware - Controller doesn't format error responses
      next(error);
    }
  };

  /**
   * GET /api/users/:id - Get user by ID
   * SIGNAL: HTTP handler extracts ID from URL params, delegates to Service
   */
  getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract data from HTTP request (Controller responsibility)
      const { id } = req.params;

      // SIGNAL: Call Service with extracted data - NO validation in Controller
      const user = await this.userService.getUserById(id);

      // SIGNAL: HTTP formatting - 200 OK with user data
      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      // SIGNAL: Error handling delegated to middleware
      next(error);
    }
  };

  /**
   * POST /api/users - Create new user
   * SIGNAL: HTTP handler extracts body, calls Service, returns 201 Created
   */
  createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract data from HTTP request body
      const userData = req.body;

      // SIGNAL: Call Service - Service handles ALL validation
      const newUser = await this.userService.createUser(userData);

      // SIGNAL: HTTP formatting - 201 Created with Location header
      res.status(201).json({
        success: true,
        data: newUser,
        message: 'User created successfully',
      });
    } catch (error) {
      // SIGNAL: Let middleware convert Service errors to HTTP responses
      next(error);
    }
  };

  /**
   * PUT /api/users/:id - Update user
   * SIGNAL: HTTP handler extracts ID and body, delegates to Service
   */
  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract ID from URL params and data from body
      const { id } = req.params;
      const userData = req.body;

      // SIGNAL: Call Service - Service handles validation and business logic
      const updatedUser = await this.userService.updateUser(id, userData);

      // SIGNAL: HTTP formatting - 200 OK with updated user
      res.status(200).json({
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/users/:id - Delete user
   * SIGNAL: HTTP handler extracts ID, calls Service, returns 204 No Content
   */
  deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract ID from URL params
      const { id } = req.params;

      // SIGNAL: Call Service - Service verifies user exists
      await this.userService.deleteUser(id);

      // SIGNAL: HTTP formatting - 204 No Content (successful deletion, no body)
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
