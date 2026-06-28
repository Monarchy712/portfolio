import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "PUBLISHED"
      ? "success"
      : status === "DRAFT"
        ? "warning"
        : "secondary";

  return (
    <Badge variant={variant as "success" | "warning" | "secondary"}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}
