export type ElementSize = { name: string; width: number; height: number };

export type MeasuredImage = { url: string; bytes: number };
export type UnverifiedImage = { url: string; unverified: string };

// Size of an image from its HEAD response. No silent zero: a failed request or a missing or invalid
// Content-Length gives an "unverified" result for the report, never a size that would pass the limit.
export function imageSizeCheck(url: string, status: number, contentLength: string | undefined): MeasuredImage | UnverifiedImage {
  const bytes = contentLength === undefined || contentLength.trim() === '' ? NaN : Number(contentLength);
  if (status < 200 || status > 299 || !Number.isFinite(bytes)) {
    return { url, unverified: `${url} (HTTP ${status}, Content-Length ${contentLength ?? 'missing'})` };
  }
  return { url, bytes };
}

export const isMeasured = (check: MeasuredImage | UnverifiedImage): check is MeasuredImage => 'bytes' in check;
export const isUnverified = (check: MeasuredImage | UnverifiedImage): check is UnverifiedImage => 'unverified' in check;

// Elements whose smaller side is below the limit.
export function smallerThan(sizes: ElementSize[], minPx: number): ElementSize[] {
  return sizes.filter((size) => Math.min(size.width, size.height) < minPx);
}
