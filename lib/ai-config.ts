import "server-only";

import { getGlobalSettings } from "@/lib/db";
import type { DefenseProviderConfig } from "@/lib/ai-agent";

/**
 * Effective provider configuration. Everything is owned by the admin console
 * and stored in Netlify Database; no environment fallback is used.
 */
export async function getEffectiveProviderConfig(): Promise<DefenseProviderConfig | null> {
  const { ai } = await getGlobalSettings();
  if (!ai.apiKey) return null;

  return {
    apiKey: ai.apiKey,
    baseUrl: ai.baseUrl || "https://api.deepseek.com",
    model: ai.model || "deepseek-flash",
    temperature: ai.temperature,
    maxTokens: ai.maxTokens,
  };
}
