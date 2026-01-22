import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates a cryptographically strong unique alphanumeric ID
 * Uses Web Crypto API for secure random generation
 * @param length - Number of bytes to generate (default: 16, ~128 bits entropy similar to UUID v4)
 * @returns Base64url-encoded string (~22 characters)
 */
export function generateUniqueId(length: number = 16): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)

  // Convert to base64url (URL-safe base64 without padding)
  const base64 = btoa(String.fromCharCode(...bytes))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)

  if (diffMinutes < 1) return 'Just now'
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffWeeks === 1) return '1 week ago'
  return `${diffWeeks} weeks ago`
}

/**
 * Text stream parser that reads continuous text from a stream and passes each chunk to a reducer.
 * Unlike directStreamParser, this does not buffer or split by newlines - it passes raw text directly.
 * Suitable for streaming text content like explanations or descriptions.
 *
 * @param reader - The ReadableStreamDefaultReader to read from
 * @param reducer - Callback function that receives each decoded text chunk
 */
export async function textStreamParser(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  reducer: (payload: string) => void
) {
  const decoder = new TextDecoder()

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      const text = decoder.decode(value, { stream: true })
      if (text) {
        reducer(text)
      }
    }

    // Flush any remaining bytes from the decoder
    const remaining = decoder.decode()
    if (remaining) {
      reducer(remaining)
    }
  } catch (err) {
    console.error('Error while parsing text stream:', err)
    throw err
  } finally {
    reader.releaseLock()
  }
}

/**
 * Direct stream parser that reads from a stream and passes each chunk to a reducer.
 * Buffers and splits by newlines, suitable for newline-delimited data (e.g., JSON objects).
 *
 * @param reader - The ReadableStreamDefaultReader to read from
 * @param reducer - Callback function that receives each decoded chunk
 */
export async function directStreamParser(reader: ReadableStreamDefaultReader<Uint8Array>, reducer: (payload: string) => void, finallyCallback?: () => void) {
  const decoder = new TextDecoder()
  const bufferChunks: string[] = []
  let lastProcessed = ''

  const processChunk = (chunk: string): void => {
    if (chunk && chunk !== lastProcessed) {
      lastProcessed = chunk
      reducer(chunk)
    }
  }

  const flushBuffer = (): void => {
    if (bufferChunks.length === 0) return

    const data = bufferChunks.join('')
    bufferChunks.length = 0

    const delimiterIndex = data.lastIndexOf('\n')

    if (delimiterIndex === -1) {
      bufferChunks.push(data)
      return
    }

    const complete = data.slice(0, delimiterIndex)
    const remainder = data.slice(delimiterIndex + 1)

    for (const chunk of complete.split('\n')) {
      processChunk(chunk.trim())
    }

    if (remainder) {
      bufferChunks.push(remainder)
    }
  }

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      bufferChunks.push(decoder.decode(value, { stream: true }))
      flushBuffer()
    }

    const remaining = bufferChunks.join('').trim()
    processChunk(remaining)
  } catch (err) {
    console.error('Error while parsing stream:', err)
    throw err
  } finally {
    reader.releaseLock();
    if (finallyCallback)
      finallyCallback();
  }
}
