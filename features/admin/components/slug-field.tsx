"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toSlug } from "@/utils/string";

type SlugFieldProps = {
  title: string;
  slug: string;
  onSlugChange: (slug: string) => void;
  disabled?: boolean;
};

export function SlugField({
  title,
  slug,
  onSlugChange,
  disabled,
}: SlugFieldProps) {
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (manual || disabled) return;
    if (!title.trim()) return;
    onSlugChange(toSlug(title));
  }, [title, manual, disabled, onSlugChange]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="slug">Slug</Label>
        <button
          type="button"
          className="text-xs text-muted-foreground hover:text-foreground"
          onClick={() => setManual((value) => !value)}
        >
          {manual ? "Auto-generate" : "Edit manually"}
        </button>
      </div>
      <Input
        id="slug"
        value={slug}
        disabled={disabled || !manual}
        onChange={(e) => {
          setManual(true);
          onSlugChange(e.target.value);
        }}
      />
    </div>
  );
}
