import { AppError } from "@/server/errors";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

export function success<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function failure(error: string, code?: string): ActionResult<never> {
  return { success: false, error, code };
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
    console.error(err);
    return failure("An unexpected error occurred.", "INTERNAL_ERROR");
  }
}

export function revalidateContentTags(tags: string[]): void {
  // Called from server actions after mutations
  void tags;
}
