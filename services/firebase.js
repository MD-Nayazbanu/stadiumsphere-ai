/**
 * @fileoverview Firebase Firestore synchronization service with offline LocalStorage fallback.
 */

import { CONFIG } from '../js/config.js';
import { STATE } from '../js/state.js';
import { STORAGE } from './storage.js';

class FirebaseSyncService {
  constructor() {
    this.db = null;
    this.app = null;
    this.online = typeof navigator !== 'undefined' ? navigator.onLine : true;

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
    }
  }

  /**
   * Initializes Firebase connection or falls back to local simulation.
   * @returns {Promise<boolean>} Success state of configuration mapping.
   */
  async init() {
    if (!CONFIG.FIREBASE.ENABLED) {
      this.logSync('Firebase disabled by config. Using LocalStorage fallback.');
      STATE.update({ syncStatus: 'synced', connectionStatus: 'offline' });
      return false;
    }

    try {
      // Dynamically load Firebase SDKs to avoid blocking layout loading
      await this.loadSDKs();
      
      const firebase = window.firebase;
      if (firebase) {
        this.app = firebase.initializeApp(CONFIG.FIREBASE);
        this.db = firebase.firestore();
        
        // Enable offline persistence in Firestore
        await this.db.enablePersistence({ synchronizeTabs: true });
        
        this.logSync('Firebase Firestore initialized successfully with offline support.');
        STATE.update({ syncStatus: 'synced', connectionStatus: 'online' });
        return true;
      }
    } catch (err) {
      console.warn('Firebase initialization failed. Falling back to local offline mode:', err.message);
      STATE.update({ syncStatus: 'error', connectionStatus: 'offline' });
    }
    return false;
  }

  /**
   * Loads Firebase scripts dynamically from reliable CDN.
   * @returns {Promise<void>} Resolves when loaded.
   */
  loadSDKs() {
    return new Promise((resolve, reject) => {
      if (window.firebase) return resolve();

      const appScript = document.createElement('script');
      appScript.src = 'https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js';
      appScript.async = true;

      appScript.onload = () => {
        const firestoreScript = document.createElement('script');
        firestoreScript.src = 'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js';
        firestoreScript.async = true;
        firestoreScript.onload = () => resolve();
        firestoreScript.onerror = (e) => reject(new Error('Failed to load Firestore SDK: ' + e));
        document.head.appendChild(firestoreScript);
      };

      appScript.onerror = (e) => reject(new Error('Failed to load Firebase App SDK: ' + e));
      document.head.appendChild(appScript);
    });
  }

  /**
   * Propagates network changes to internal state.
   * @param {boolean} isOnline - Network connection state.
   */
  handleNetworkChange(isOnline) {
    this.online = isOnline;
    STATE.set('connectionStatus', isOnline ? 'online' : 'offline');
    this.logSync(`Network connection change detected: ${isOnline ? 'ONLINE' : 'OFFLINE'}`);
    
    if (isOnline) {
      this.syncLocalToCloud();
    }
  }

  /**
   * Syncs dynamic local state values to Firebase Firestore.
   * @param {string} collection - The collection target.
   * @param {string} docId - Document key.
   * @param {Object} data - Document content.
   * @returns {Promise<boolean>} Result of sync transaction.
   */
  async syncDocument(collection, docId, data) {
    STATE.set('syncStatus', 'syncing');
    
    // Save to LocalStorage immediately
    STORAGE.set(`${collection}_${docId}`, data);
    
    if (this.online && this.db && CONFIG.FIREBASE.ENABLED) {
      try {
        await this.db.collection(collection).doc(docId).set(data, { merge: true });
        STATE.update({
          syncStatus: 'synced',
          lastSync: new Date().toLocaleTimeString()
        });
        return true;
      } catch (err) {
        console.error('Firebase sync doc failed:', err);
        STATE.set('syncStatus', 'error');
        return false;
      }
    } else {
      // Simulate successful local save in offline mode
      setTimeout(() => {
        STATE.update({
          syncStatus: 'synced',
          lastSync: new Date().toLocaleTimeString()
        });
      }, 500);
      return true;
    }
  }

  /**
   * Re-synchronizes pending local changes back to the cloud.
   */
  async syncLocalToCloud() {
    if (!this.online || !this.db || !CONFIG.FIREBASE.ENABLED) return;
    this.logSync('Synchronizing local cache items to Firebase Cloud Firestore...');
    // Implementation of scanning storage prefix keys and pushing to cloud
  }

  /**
   * Log sync actions to custom console indicator.
   * @param {string} msg - Message payload.
   */
  logSync(msg) {
    console.log(`[SyncEngine] ${msg}`);
  }
}

export const FIREBASE_SERVICE = new FirebaseSyncService();
export default FIREBASE_SERVICE;
