"use client";

import { useState } from "react";
import type { MediaAsset } from "@prisma/client";
import Image from "next/image";
import { createMediaAction, deleteMediaAction } from "@/features/media/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inferMediaKind } from "@/server/storage/cloudinary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type MediaLibraryProps = {
  initialItems: MediaAsset[];
};

export function MediaLibrary({ initialItems }: MediaLibraryProps) {
  const [items, setItems] = useState(initialItems);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !preset) {
        throw new Error("Cloudinary upload is not configured");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", preset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        { method: "POST", body: formData },
      );

      if (!response.ok) throw new Error("Upload failed");

      const payload = (await response.json()) as {
        public_id: string;
        secure_url: string;
        bytes: number;
        format: string;
        width?: number;
        height?: number;
      };

      const result = await createMediaAction({
        cloudinaryPublicId: payload.public_id,
        secureUrl: payload.secure_url,
        filename: file.name,
        mimeType: file.type,
        sizeBytes: payload.bytes,
        kind: inferMediaKind(file.type),
        altText: file.name,
        width: payload.width,
        height: payload.height,
      });

      if (!result.success) throw new Error(result.error);

      setItems((prev) => [result.data, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Remove this media asset?")) return;
    const result = await deleteMediaAction(id);
    if (result.success) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Media library</h1>
        <p className="text-sm text-muted-foreground">
          Upload once, reuse across projects and content.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="media-upload">File</Label>
            <Input
              id="media-upload"
              type="file"
              accept="image/*,video/*,application/pdf"
              disabled={uploading}
              onChange={onUpload}
            />
          </div>
          {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="space-y-3 p-4">
              {item.kind === "IMAGE" ? (
                <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
                  <Image
                    src={item.secureUrl}
                    alt={item.altText || item.filename}
                    fill
                    className="object-cover"
                    sizes="240px"
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                  {item.kind}
                </div>
              )}
              <div className="truncate text-sm font-medium">{item.filename}</div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(item.id)}
              >
                Remove
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
