import { z } from 'zod';

// A valid MongoDB ID is 24 hexadecimal characters
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

// Money in pence: a whole number, never negative
export const pence = z.number().int('Must be a whole number in pence').min(0);