/**
 * @fileoverview Configuration module for StadiumSphere AI.
 * Centralizes credentials, fallback defaults, and feature flags.
 */

export const CONFIG = {
  VERSION: '1.2.0',
  DIAGNOSTICS_VERSION: '4.2.0',
  DEFAULT_LANG: 'en',
  STORAGE_PREFIX: 'stadiumsphere_ai_',
  FIREBASE: {
    ENABLED: false, // Set to true if a valid user Firestore config is attached, falls back automatically
    API_KEY: "AIzaSyDummyKeyForWorldCup2026StadiumSphere",
    AUTH_DOMAIN: "stadiumsphere-ai.firebaseapp.com",
    PROJECT_ID: "stadiumsphere-ai",
    STORAGE_BUCKET: "stadiumsphere-ai.appspot.com",
    MESSAGING_SENDER_ID: "123456789012",
    APP_ID: "1:123456789012:web:abcdef123456abcdef"
  },
  SYNC_INTERVAL_MS: 30000, // 30 seconds sync window
  MAX_FILE_SIZE_MB: 5,
  ALLOWED_IMAGE_TYPES: ['image/png', 'image/jpeg', 'image/svg+xml']
};
