import { ADMIN_PREFIX } from "@/config/constants";

export function safeAdminRedirect(path: string | null | undefined): string {
  if (!path || !path.startsWith(ADMIN_PREFIX)) {
    return ADMIN_PREFIX;
  }
  if (path.startsWith(`${ADMIN_PREFIX}/login`)) {
    return ADMIN_PREFIX;
  }
  if (path.includes("://") || path.startsWith("//")) {
    return ADMIN_PREFIX;
  }
  return path;
}
