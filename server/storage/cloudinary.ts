import { v2 as cloudinary } from "cloudinary";

let configured = false;

export function getCloudinary() {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export function inferMediaKind(
  mimeType: string,
): "IMAGE" | "VIDEO" | "PDF" | "DOCUMENT" | "DIAGRAM" | "OTHER" {
  if (mimeType.startsWith("image/svg")) return "DIAGRAM";
  if (mimeType.startsWith("image/")) return "IMAGE";
  if (mimeType.startsWith("video/")) return "VIDEO";
  if (mimeType === "application/pdf") return "PDF";
  if (
    mimeType.startsWith("text/") ||
    mimeType.includes("document") ||
    mimeType.includes("drawio")
  ) {
    return mimeType.includes("drawio") ? "DIAGRAM" : "DOCUMENT";
  }
  return "OTHER";
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  const cloudinary = getCloudinary();
  await cloudinary.uploader.destroy(publicId, { invalidate: true });
}

export function buildOptimizedUrl(
  publicId: string,
  options?: { width?: number; height?: number; quality?: string },
): string {
  const cloudinary = getCloudinary();
  return cloudinary.url(publicId, {
    secure: true,
    fetch_format: "auto",
    quality: options?.quality ?? "auto",
    width: options?.width,
    height: options?.height,
    crop: options?.width || options?.height ? "limit" : undefined,
  });
}
