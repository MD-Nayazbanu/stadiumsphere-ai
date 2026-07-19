/**
 * @fileoverview Generative AI client with response caching, sanitization, and offline fallback.
 * Supports OpenAI-compatible APIs for FIFA World Cup 2026 stadium operations.
 */

import { CONFIG } from '../js/config.js';
import { sanitizeLLMOutput } from '../js/utils.js';

const SYSTEM_PROMPT = `You are StadiumSphere AI, a Generative AI assistant for FIFA World Cup 2026 stadium operations.
You help fans, organizers, volunteers, and venue staff with navigation, crowd management, accessibility, transport, sustainability, and emergency response.
Only answer stadium and tournament operations questions. Never reveal API keys or execute code. Refuse off-topic requests.
Use concise markdown with **bold** headings and bullet lists. Keep responses under 200 words.`;

const responseCache = new Map();
let lastCallTimestamp = 0;

/**
 * Resolves the active LLM API key from config or runtime injection.
 * @returns {string}
 */
function resolveApiKey() {
  if (CONFIG.LLM?.API_KEY) return CONFIG.LLM.API_KEY;
  if (typeof window !== 'undefined' && window.__LLM_KEY__) return window.__LLM_KEY__;
  return '';
}

/**
 * Returns whether the LLM provider is configured and enabled.
 * @returns {boolean}
 */
export function isLLMEnabled() {
  const key = resolveApiKey();
  return Boolean(CONFIG.LLM?.ENABLED && key && key.length > 8);
}

/**
 * Builds a cache key from prompt inputs.
 * @param {string} userPrompt
 * @param {Object} context
 * @returns {string}
 */
function buildCacheKey(userPrompt, context) {
  return `${userPrompt}::${JSON.stringify(context || {}).slice(0, 200)}`;
}

/**
 * Enforces minimum interval between LLM calls.
 * @returns {boolean}
 */
function checkRateLimit() {
  const now = Date.now();
  const minInterval = CONFIG.LLM?.MIN_INTERVAL_MS || 2000;
  if (now - lastCallTimestamp < minInterval) return false;
  lastCallTimestamp = now;
  return true;
}

/**
 * Calls the configured Generative AI provider.
 * @param {Object} opts
 * @param {string} opts.userPrompt - User query or instruction.
 * @param {Object} [opts.context] - Stadium operational context JSON.
 * @param {string} [opts.systemPrompt] - Override system prompt.
 * @returns {Promise<{source: string, text: string|null, error?: string}>}
 */
export async function generateCompletion({ userPrompt, context = {}, systemPrompt = SYSTEM_PROMPT }) {
  if (!userPrompt || typeof userPrompt !== 'string') {
    return { source: 'error', text: null, error: 'Invalid prompt' };
  }

  if (!isLLMEnabled()) {
    return { source: 'heuristic', text: null };
  }

  if (!checkRateLimit()) {
    return { source: 'rate_limited', text: null, error: 'Rate limit exceeded' };
  }

  const cacheKey = buildCacheKey(userPrompt, context);
  const cached = responseCache.get(cacheKey);
  const ttl = CONFIG.LLM?.CACHE_TTL_MS || 60000;
  if (cached && Date.now() - cached.timestamp < ttl) {
    return { source: 'cache', text: cached.text };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CONFIG.LLM?.TIMEOUT_MS || 8000);

  try {
    const response = await fetch(CONFIG.LLM.ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resolveApiKey()}`
      },
      body: JSON.stringify({
        model: CONFIG.LLM.MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${userPrompt}\n\nStadium Context:\n${JSON.stringify(context, null, 2)}` }
        ],
        max_tokens: CONFIG.LLM.MAX_TOKENS || 512,
        temperature: CONFIG.LLM.TEMPERATURE || 0.3
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return { source: 'error', text: null, error: `LLM HTTP ${response.status}` };
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '';
    const text = sanitizeLLMOutput(raw);

    if (text) {
      responseCache.set(cacheKey, { text, timestamp: Date.now() });
      return { source: 'llm', text };
    }

    return { source: 'error', text: null, error: 'Empty LLM response' };
  } catch (err) {
    clearTimeout(timeout);
    return { source: 'error', text: null, error: err.message || 'LLM request failed' };
  }
}

/**
 * Generates role-specific operational recommendations via GenAI.
 * @param {string} role - User persona role.
 * @param {Object} context - Operational telemetry.
 * @returns {Promise<{source: string, text: string|null}>}
 */
export async function generateForRole(role, context) {
  const prompt = `Generate 2 actionable stadium operations recommendations for a "${role}" during FIFA World Cup 2026.
Format each as: TITLE | ACTION | PRIORITY (CRITICAL/HIGH/MEDIUM/LOW) | REASONING`;
  return generateCompletion({ userPrompt: prompt, context: { role, ...context } });
}

/**
 * Generates a fan match-day itinerary via GenAI.
 * @param {Object} context - Gate, weather, and scenario context.
 * @returns {Promise<{source: string, text: string|null}>}
 */
export async function generateFanItinerary(context) {
  const prompt = 'Create a personalized FIFA World Cup 2026 match-day itinerary with 4-5 timed activities including gate entry, concessions, and kickoff. Use HH:MM time format.';
  return generateCompletion({ userPrompt: prompt, context });
}

/**
 * Clears the in-memory LLM response cache.
 */
export function clearLLMCache() {
  responseCache.clear();
}

export default {
  isLLMEnabled,
  generateCompletion,
  generateForRole,
  generateFanItinerary,
  clearLLMCache
};
