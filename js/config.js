/**
 * @fileoverview Configuration module for StadiumSphere AI.
 * Centralizes credentials, fallback defaults, and feature flags.
 */

export const CONFIG = {
  VERSION: '1.4.0',
  DIAGNOSTICS_VERSION: '6.0.0',
  DEFAULT_LANG: 'en',
  STORAGE_PREFIX: 'stadiumsphere_ai_',
  LLM: {
    ENABLED: typeof window !== 'undefined' && Boolean(window.__LLM_KEY__),
    PROVIDER: 'openai',
    MODEL: 'gpt-4o-mini',
    ENDPOINT: 'https://api.openai.com/v1/chat/completions',
    API_KEY: typeof window !== 'undefined' ? (window.__LLM_KEY__ || '') : '',
    TIMEOUT_MS: 8000,
    CACHE_TTL_MS: 60000,
    MIN_INTERVAL_MS: 2000,
    MAX_TOKENS: 512,
    TEMPERATURE: 0.3
  },
  FIREBASE: {
    ENABLED: false,
    API_KEY: "AIzaSyDummyKeyForWorldCup2026StadiumSphere",
    AUTH_DOMAIN: "stadiumsphere-ai.firebaseapp.com",
    PROJECT_ID: "stadiumsphere-ai",
    STORAGE_BUCKET: "stadiumsphere-ai.appspot.com",
    MESSAGING_SENDER_ID: "123456789012",
    APP_ID: "1:123456789012:web:abcdef123456abcdef"
  },
  SYNC_INTERVAL_MS: 30000,
  MAX_FILE_SIZE_MB: 5,
  ALLOWED_IMAGE_TYPES: ['image/png', 'image/jpeg', 'image/svg+xml']
};