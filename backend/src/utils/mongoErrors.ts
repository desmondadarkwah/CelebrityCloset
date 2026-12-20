export function isDuplicateKeyError(err: unknown): boolean {
  return err instanceof Error && 'code' in err && err.code === 11000;
}