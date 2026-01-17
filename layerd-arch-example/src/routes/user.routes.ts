import { Router } from 'express';
import { UserController } from '../controllers/UserController';

// SIGNAL: Route definitions - Maps HTTP methods and paths to Controller handlers

/**
 * Creates and configures user routes
 * SIGNAL: Routes receive Controller instance via dependency injection
 */
export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  // SIGNAL: RESTful route definitions - Each route delegates to Controller method

  // GET /api/users - Get all users
  router.get('/', userController.getAllUsers);

  // GET /api/users/:id - Get user by ID
  router.get('/:id', userController.getUserById);

  // POST /api/users - Create new user
  router.post('/', userController.createUser);

  // PUT /api/users/:id - Update user
  router.put('/:id', userController.updateUser);

  // DELETE /api/users/:id - Delete user
  router.delete('/:id', userController.deleteUser);

  return router;
}
