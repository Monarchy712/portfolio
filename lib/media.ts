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
