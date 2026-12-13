import type { ZodType } from 'zod';
import { ValidationError } from '../errors.js';

/** Parses `input` against `schema`, throwing a ValidationError listing each bad field. */
export function validate<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const issues = result.error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  const summary = issues.map((i) => (i.field ? `${i.field}: ${i.message}` : i.message)).join('; ');
  throw new ValidationError(summary, issues);
}
