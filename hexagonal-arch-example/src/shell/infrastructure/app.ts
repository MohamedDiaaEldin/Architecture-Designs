import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { UserRepository } from '../adapters/secondary/persistence/UserRepository';
import { UserService } from '../../domain/services/UserService';
import { UserController } from '../adapters/primary/http/UserController';
import { createUserRoutes } from '../adapters/primary/http/user.routes';
import { errorHandler } from '../adapters/primary/middleware/errorHandler';

// Load environment variables
dotenv.config();

// SIGNAL: Dependency Injection - Wires domain services with adapters
// SIGNAL: Creates: Secondary Adapter → Domain Service → Primary Adapter

/**
 * Secondary Adapter (Driven) - Implements output port
 * SIGNAL: Instantiate secondary adapter first - it has no dependencies
 */
const userRepository = new UserRepository();

/**
 * Domain Service - Depends on output port interface
 * SIGNAL: Service receives Repository through constructor - Dependency Injection
 * SIGNAL: Service depends on IUserRepository port, not concrete class
 */
const userService = new UserService(userRepository);

/**
 * Primary Adapter (Driving) - Depends on input port interface
 * SIGNAL: Controller receives Service through constructor - Dependency Injection
 * SIGNAL: Controller depends on IUserService port, not concrete class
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
  ║  🚀 User Management System - Hexagonal Architecture       ║
  ║                                                           ║
  ║  Server running on: http://localhost:${PORT}              ║
  ║  Health check: http://localhost:${PORT}/api/health        ║
  ║                                                           ║
  ║  Architecture Layers:                                     ║
  ║  ├─ Domain (Hexagon Core)                                 ║
  ║  │  ├─ Entities (User)                                    ║
  ║  │  ├─ Ports (IUserService, IUserRepository)              ║
  ║  │  ├─ Services (UserService)                             ║
  ║  │  └─ Utils (validators)                                 ║
  ║  │                                                        ║
  ║  └─ Shell (Adapters)                                      ║
  ║     ├─ Primary Adapters (HTTP)                            ║
  ║     │  ├─ UserController                                  ║
  ║     │  ├─ Routes                                          ║
  ║     │  └─ ErrorHandler                                    ║
  ║     │                                                     ║
  ║     ├─ Secondary Adapters (Persistence)                   ║
  ║     │  └─ UserRepository                                  ║
  ║     │                                                     ║
  ║     └─ Infrastructure (DI & App Setup)                    ║
  ║                                                           ║
  ║  Dependency Flow:                                         ║
  ║  HTTP → Primary Adapter → Domain → Secondary Adapter      ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
});

export default app;
