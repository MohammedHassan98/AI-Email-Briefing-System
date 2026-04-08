import { HttpError } from '../errors/http-error';

export function getErrorMessage(error: unknown, fallback = 'Unknown error'): string {
  return error instanceof Error ? error.message : fallback;
}

export function throwIfError(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

export function isHttpError(error: unknown): error is HttpError {
  return error instanceof HttpError;
}
