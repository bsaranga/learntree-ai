import { useMutation } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import type { components } from './types.gen'

// Type aliases
type GuardrailRequest = components['schemas']['GuardrailRequest']
type GuardrailResponse = components['schemas']['GuardrailResponse']

/**
 * Validate a prompt for safety violations.
 *
 * Checks for:
 * - Nonsensical text (gibberish, random characters)
 * - Obscene/inappropriate content
 * - Command-like text (system commands, shell commands)
 * - Jailbreaking attempts (prompt injection, role-play exploits)
 *
 * @param prompt - The prompt text to validate
 * @returns Promise<GuardrailResponse> - Validation result with status and message
 * @throws LLMServiceError if the request fails
 */
async function validatePrompt(prompt: string): Promise<GuardrailResponse> {
  const request: GuardrailRequest = { prompt }
  return llmServiceClient.post('/api/llm/guardrail/validate', request)
}

/**
 * React Query hook for validating prompts
 */
export function useValidatePrompt() {
  return useMutation({
    mutationFn: validatePrompt,
  })
}

// Export types
export type { GuardrailRequest, GuardrailResponse }
