import { Request, Response, NextFunction } from 'express';
import { IUserService } from '../../../../domain/ports/IUserService';

/**
 * UserController - Primary Adapter (Driving Adapter)
 * SIGNAL: Depends on IUserService input port (interface from domain)
 * SIGNAL: This is a PRIMARY adapter - translates external input (HTTP) to domain calls
 * SIGNAL: Handles HTTP request/response - NO business logic
 * SIGNAL: Converts HTTP to domain calls
 */
export class UserController {
  // SIGNAL: Constructor dependency injection - Depends on input port interface only
  constructor(private readonly userService: IUserService) {}

  /**
   * GET /api/users - Get all users
   * SIGNAL: HTTP handler extracts nothing from request, calls Domain, formats HTTP response
   */
  getAllUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Controller calls Domain through input port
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
   * SIGNAL: HTTP handler extracts ID from URL params, delegates to Domain
   */
  getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract data from HTTP request (Controller responsibility)
      const { id } = req.params;

      // SIGNAL: Call Domain through input port - NO validation in Controller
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
   * SIGNAL: HTTP handler extracts body, calls Domain, returns 201 Created
   */
  createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract data from HTTP request body
      const userData = req.body;

      // SIGNAL: Call Domain through input port - Domain handles ALL validation
      const newUser = await this.userService.createUser(userData);

      // SIGNAL: HTTP formatting - 201 Created with Location header
      res.status(201).json({
        success: true,
        data: newUser,
        message: 'User created successfully',
      });
    } catch (error) {
      // SIGNAL: Let middleware convert Domain errors to HTTP responses
      next(error);
    }
  };

  /**
   * PUT /api/users/:id - Update user
   * SIGNAL: HTTP handler extracts ID and body, delegates to Domain
   */
  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract ID from URL params and data from body
      const { id } = req.params;
      const userData = req.body;

      // SIGNAL: Call Domain through input port - Domain handles validation and business logic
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
   * SIGNAL: HTTP handler extracts ID, calls Domain, returns 204 No Content
   */
  deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // SIGNAL: Extract ID from URL params
      const { id } = req.params;

      // SIGNAL: Call Domain through input port - Domain verifies user exists
      await this.userService.deleteUser(id);

      // SIGNAL: HTTP formatting - 204 No Content (successful deletion, no body)
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
