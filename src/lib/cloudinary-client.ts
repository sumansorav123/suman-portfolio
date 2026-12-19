"use client";

type CloudinaryAsset = {
  public_id: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  version: number;
  signature: string;
};

export async function uploadMediaFile(file: File, altText = "", caption = "", onProgress?: (percent: number) => void) {
  const allowedTypes = new Set(["image/avif", "image/jpeg", "image/png", "image/webp"]);
  if (!allowedTypes.has(file.type)) throw new Error("Choose a JPG, PNG, WebP, or AVIF image.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Images must be 8 MB or smaller.");

  const signatureResponse = await fetch("/api/admin/media/signature", { cache: "no-store" });
  const signatureData = await signatureResponse.json();
  if (!signatureResponse.ok) throw new Error(signatureData.error ?? "Could not start image upload.");

  const payload = new FormData();
  payload.set("file", file);
  payload.set("api_key", signatureData.apiKey);
  payload.set("timestamp", String(signatureData.timestamp));
  payload.set("signature", signatureData.signature);
  payload.set("folder", signatureData.folder);
  payload.set("allowed_formats", "avif,jpg,jpeg,png,webp");
  payload.set("max_file_size", String(8 * 1024 * 1024));

  const asset = await new Promise<CloudinaryAsset>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `https://api.cloudinary.com/v1_1/${encodeURIComponent(signatureData.cloudName)}/image/upload`);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new Error("Image upload failed. Check your connection and try again."));
    request.onload = () => {
      const result = JSON.parse(request.responseText) as CloudinaryAsset & { error?: { message?: string } };
      if (request.status < 200 || request.status >= 300) reject(new Error(result.error?.message ?? "Cloudinary rejected the upload."));
      else resolve(result);
    };
    request.send(payload);
  });

  const registered = await fetch("/api/admin/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      publicId: asset.public_id,
      secureUrl: asset.secure_url,
      format: asset.format,
      width: asset.width,
      height: asset.height,
      bytes: asset.bytes,
      version: asset.version,
      signature: asset.signature,
      altText,
      caption,
    }),
  });
  const record = await registered.json();
  if (!registered.ok) throw new Error(record.error ?? "Cloudinary upload completed, but the media record could not be saved.");
  return record as { id: string; secureUrl: string; altText: string; caption: string };
}
