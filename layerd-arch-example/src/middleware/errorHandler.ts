import { Request, Response, NextFunction } from 'express';

// SIGNAL: Centralized error handling middleware
// Converts Service layer errors to appropriate HTTP responses

/**
 * Error response interface
 */
interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}

/**
 * Global error handler middleware
 * SIGNAL: Maps Service errors to HTTP status codes - Keeps Controller clean
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('Error:', err.message);

  // SIGNAL: Map business logic errors to appropriate HTTP status codes

  // 404 Not Found - User/resource doesn't exist
  if (err.message.includes('not found')) {
    res.status(404).json({
      success: false,
      error: 'Not Found',
      message: err.message,
    } as ErrorResponse);
    return;
  }

  // 409 Conflict - Email already exists
  if (err.message.includes('already exists')) {
    res.status(409).json({
      success: false,
      error: 'Conflict',
      message: err.message,
    } as ErrorResponse);
    return;
  }

  // 400 Bad Request - Validation errors (required fields, invalid format, etc.)
  if (
    err.message.includes('required') ||
    err.message.includes('Invalid') ||
    err.message.includes('must be') ||
    err.message.includes('At least one field')
  ) {
    res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: err.message,
    } as ErrorResponse);
    return;
  }

  // SIGNAL: Default to 500 Internal Server Error for unexpected errors
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
  } as ErrorResponse);
}
