import { v2 as cloudinary } from "cloudinary";
import { getEnv } from "@/config/env";

export { inferMediaKind } from "@/lib/media";

let configured = false;

export function getCloudinary() {
  if (!configured) {
    const env = getEnv();
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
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
