import { entityIdSchema } from "@/server/validation/common";

export function parseEntityId(id: string): string {
  return entityIdSchema.parse({ id }).id;
}
