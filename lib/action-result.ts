import { AppError } from "@/server/errors";
import { ZodError } from "zod";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

export function success<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function failure(error: string, code?: string): ActionResult<never> {
  return { success: false, error, code };
}

function formatZodError(error: ZodError): string {
  const first = error.issues[0];
  if (!first) return "Validation failed.";
  const path = first.path.length > 0 ? `${first.path.join(".")}: ` : "";
  return `${path}${first.message}`;
}

export async function handleAction<T>(
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const data = await fn();
    return success(data);
  } catch (err) {
    if (err instanceof AppError) {
      return failure(err.message, err.code);
    }
    if (err instanceof ZodError) {
      return failure(formatZodError(err), "VALIDATION_ERROR");
    }
    console.error(err);
    return failure("An unexpected error occurred.", "INTERNAL_ERROR");
  }
}
