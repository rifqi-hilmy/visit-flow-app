import type { ZodError } from 'zod';

export function formatZodError(error: ZodError) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'general';
    fieldErrors[key] = fieldErrors[key] ?? [];
    fieldErrors[key].push(issue.message);
  }

  return {
    error: {
      code: 'VALIDATION_ERROR',
      message: error.issues[0]?.message ?? 'Input tidak valid',
      details: fieldErrors,
    },
  };
}
