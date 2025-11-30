/**
 * Generates a unique correlation ID for request tracing.
 * Uses crypto.randomUUID() for secure, unique identifiers.
 */
export function generateCorrelationId(): string {
  return crypto.randomUUID()
}

/**
 * Header name used for correlation ID across the application.
 */
export const CORRELATION_ID_HEADER = 'X-Correlation-Id'
