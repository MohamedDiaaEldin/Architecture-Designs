import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { UserRepository } from './repositories/UserRepository';
import { UserService } from './services/UserService';
import { UserController } from './controllers/UserController';
import { createUserRoutes } from './routes/user.routes';
import { errorHandler } from './middleware/errorHandler';

// Load environment variables
dotenv.config();

// SIGNAL: Manual Dependency Injection - Bottom-to-top construction
// This demonstrates proper dependency flow in Layered Architecture

/**
 * Layer 1: Repository (Data Access) - No dependencies
 * SIGNAL: Instantiate bottom layer first - it has no dependencies
 */
const userRepository = new UserRepository();

/**
 * Layer 2: Service (Business Logic) - Depends on Repository interface
 * SIGNAL: Service receives Repository through constructor - Dependency Injection
 * SIGNAL: Service depends on IUserRepository interface, not concrete class
 */
const userService = new UserService(userRepository);

/**
 * Layer 3: Controller (Presentation) - Depends on Service interface
 * SIGNAL: Controller receives Service through constructor - Dependency Injection
 * SIGNAL: Controller depends on IUserService interface, not concrete class
 * SIGNAL: Controller has ZERO knowledge of Repository layer
 */
const userController = new UserController(userService);

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// SIGNAL: Health check endpoint - Verify server is running
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// SIGNAL: Mount user routes with injected controller
// Routes receive fully-constructed controller with all dependencies
app.use('/api/users', createUserRoutes(userController));

// SIGNAL: Error handling middleware must be last
// Catches all errors from controllers and converts to HTTP responses
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║  🚀 User Management System - Layered Architecture        ║
  ║                                                           ║
  ║  Server running on: http://localhost:${PORT}                ║
  ║  Health check: http://localhost:${PORT}/api/health         ║
  ║                                                           ║
  ║  Architecture Layers:                                     ║
  ║  ├─ Layer 3: Controller (HTTP/Presentation)              ║
  ║  ├─ Layer 2: Service (Business Logic)                    ║
  ║  └─ Layer 1: Repository (Data Access)                    ║
  ║                                                           ║
  ║  Dependencies flow: Controller → Service → Repository    ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
});

export default app;
