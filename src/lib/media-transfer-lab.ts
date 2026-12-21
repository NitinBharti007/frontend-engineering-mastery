export type UploadState = "idle" | "uploading" | "paused" | "complete" | "cancelled";
export type Upload = { uploaded: number; total: number; state: UploadState };
export function progress(upload: Upload) {
  return upload.total <= 0 ? 0 : Math.min(100, Math.round((upload.uploaded / upload.total) * 100));
}
export function advance(upload: Upload, chunk: number): Upload {
  if (upload.state !== "uploading" || chunk <= 0) return upload;
  const uploaded = Math.min(upload.total, upload.uploaded + chunk);
  return { ...upload, uploaded, state: uploaded === upload.total ? "complete" : "uploading" };
}
export function validateFile(file: { name: string; size: number; type: string }, limit: number) {
  if (file.size <= 0) return "Choose a nonempty file.";
  if (file.size > limit) return "File exceeds the configured size limit.";
  if (!["image/png", "image/jpeg", "video/mp4"].includes(file.type))
    return "Unsupported declared file type.";
  return "Client precheck passed; the server must verify content and authorization.";
}
export function retryChunk(accepted: readonly number[], chunk: number, totalChunks: number) {
  if (!Number.isInteger(chunk) || chunk < 0 || chunk >= totalChunks) return "Invalid chunk index.";
  return accepted.includes(chunk)
    ? "Chunk already accepted; skip duplicate write."
    : "Upload missing chunk with stable session and chunk identity.";
}
export function selectMedia(networkMbps: number, variants: readonly number[]) {
  const budget = Math.max(0, networkMbps) * 0.7;
  return (
    [...variants]
      .sort((a, b) => a - b)
      .filter((v) => v <= budget)
      .at(-1) ?? Math.min(...variants)
  );
}
