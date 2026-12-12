'use client';

import { getAuthToken } from './client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

/**
 * Fetches an authorised image with the access token and returns an object URL.
 * Image endpoints require a bearer token, so a plain <img src> cannot load
 * them. The caller revokes the URL when it is no longer needed.
 */
export async function fetchImageObjectUrl(path: string): Promise<string | null> {
  const token = getAuthToken();

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'omit',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) return null;

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export function profileImagePath(userId: string): string {
  return `/users/${userId}/profile-image/content`;
}

export function submissionImagePath(
  workOrderId: string,
  submissionId: string,
  imageId: string,
): string {
  return `/work-orders/${workOrderId}/submissions/${submissionId}/images/${imageId}/content`;
}

/** Client-side limits that mirror the backend upload rules. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES_PER_UPLOAD = 5;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Returns an error message for an invalid file, or null when it is fine. */
export function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `${file.name} is not a JPEG, PNG or WebP image.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `${file.name} is larger than 5 MB.`;
  }
  return null;
}
