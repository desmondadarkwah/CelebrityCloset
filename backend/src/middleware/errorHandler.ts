import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;

  // Unexpected errors get logged so we can fix them
  if (!isAppError) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    // Never show internal error details to users
    message: isAppError ? err.message : 'Something went wrong',
    // Show the stack trace only on your own machine
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}