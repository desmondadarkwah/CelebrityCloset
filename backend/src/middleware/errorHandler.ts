import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

type HttpError = Error & { type?: string };

export function errorHandler(err: HttpError, _req: Request, res: Response, _next: NextFunction) {
  // Broken or oversized request bodies (from express.json): the client's fault, not a server crash
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ success: false, message: 'Invalid request' });
    return;
  }
  if (err.type === 'entity.too.large') {
    res.status(413).json({ success: false, message: 'Request is too large' });
    return;
  }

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
    // Show the stack trace only on your own machine (hidden automatically in production)
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}