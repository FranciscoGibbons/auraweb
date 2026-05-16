import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2, R2_BUCKET, R2_PUBLIC_BASE_URL } from "./client";

export type R2UploadInput = {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType?: string;
  cacheControl?: string;
  metadata?: Record<string, string>;
};

export async function uploadObject({
  key,
  body,
  contentType,
  cacheControl = "public, max-age=31536000, immutable",
  metadata,
}: R2UploadInput) {
  await r2.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: cacheControl,
      Metadata: metadata,
    }),
  );
  return { key, publicUrl: publicUrlFor(key) };
}

export async function deleteObject(key: string) {
  await r2.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: key }));
}

export async function objectExists(key: string): Promise<boolean> {
  try {
    await r2.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: key }));
    return true;
  } catch {
    return false;
  }
}

export async function getObjectStream(key: string) {
  const res = await r2.send(new GetObjectCommand({ Bucket: R2_BUCKET, Key: key }));
  return {
    body: res.Body,
    contentType: res.ContentType,
    contentLength: res.ContentLength,
    etag: res.ETag,
  };
}

export async function listPrefix(prefix: string) {
  const res = await r2.send(
    new ListObjectsV2Command({ Bucket: R2_BUCKET, Prefix: prefix }),
  );
  return res.Contents ?? [];
}

export async function presignDownload(key: string, expiresInSec = 3600) {
  return getSignedUrl(r2, new GetObjectCommand({ Bucket: R2_BUCKET, Key: key }), {
    expiresIn: expiresInSec,
  });
}

export function publicUrlFor(key: string): string {
  if (!R2_PUBLIC_BASE_URL) return `r2://${R2_BUCKET}/${key}`;
  return `${R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/${key}`;
}
