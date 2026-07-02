"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/status-badge";
import type { ContentStatus } from "@prisma/client";

type EntityToolbarProps = {
  status: ContentStatus;
  isDeleted?: boolean;
  onPublish?: () => Promise<void>;
  onArchive?: () => Promise<void>;
  onDelete?: () => Promise<void>;
  onRestore?: () => Promise<void>;
  previewHref?: string;
  saving?: boolean;
  isDirty?: boolean;
};

export function EntityToolbar({
  status,
  isDeleted,
  onPublish,
  onArchive,
  onDelete,
  onRestore,
  previewHref,
  saving,
  isDirty,
}: EntityToolbarProps) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <StatusBadge status={isDeleted ? "ARCHIVED" : status} />
        {isDirty ? (
          <span className="text-xs text-muted-foreground">Unsaved changes</span>
        ) : null}
        {saving ? (
          <span className="text-xs text-muted-foreground">Saving…</span>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {previewHref && status === "PUBLISHED" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.open(previewHref, "_blank")}
          >
            Preview
          </Button>
        ) : null}
        {isDeleted && onRestore ? (
          <Button type="button" size="sm" onClick={() => onRestore().then(() => router.refresh())}>
            Restore
          </Button>
        ) : null}
        {!isDeleted && status === "DRAFT" && onPublish ? (
          <Button type="button" size="sm" onClick={() => onPublish().then(() => router.refresh())}>
            Publish
          </Button>
        ) : null}
        {!isDeleted && status === "PUBLISHED" && onArchive ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onArchive().then(() => router.refresh())}
          >
            Archive
          </Button>
        ) : null}
        {!isDeleted && onDelete ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => onDelete()}
          >
            Delete
          </Button>
        ) : null}
      </div>
    </div>
  );
}
