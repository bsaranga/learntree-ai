import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates a cryptographically strong unique alphanumeric ID
 * Uses Web Crypto API for secure random generation
 * @param length - Number of bytes to generate (default: 24, resulting in ~32 character string)
 * @returns Base64url-encoded string
 */
export function generateUniqueId(length: number = 24): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)

  // Convert to base64url (URL-safe base64 without padding)
  const base64 = btoa(String.fromCharCode(...bytes))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}
