import { ZodType, z } from 'zod';
import { AppError } from './AppError';

export function parseOrThrow<T extends ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const message = result.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join(', ');
    throw new AppError(message, 400);
  }
  return result.data;
}