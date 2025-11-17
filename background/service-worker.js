let recordingData = null;
let recordingTabId = null;

// IndexedDB setup
const DB_NAME = 'GifMakerDB';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';

let db = null;

async function initDB() {
  if (db) return db;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      console.log('✅ IndexedDB initialized');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('timestamp', 'timestamp', { unique: false });
        console.log('✅ IndexedDB object store created');
      }
    };
  });
}

// Handle messages from popup and recorder
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Service worker received:', message.action);

  if (message.action === 'startRecording') {
    startRecording(message).then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  } else if (message.action === 'stopRecording') {
    stopRecording().then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  } else if (message.action === 'recordingStarted') {
    handleRecordingStarted().then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (message.action === 'recordingComplete') {
    handleRecordingComplete(message.size, message.mimeType).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }

  return false;
});

async function startRecording(config) {
  try {
    console.log('=== Starting Recording ===');
    console.log('Mode:', config.mode);

    // Store recording config
    recordingData = {
      mode: config.mode,
      area: config.area || null,
      startTime: Date.now()
    };

    // Update storage state
    await chrome.storage.local.set({
      recordingState: 'recording',
      recordingData: recordingData
    });

    // Open recorder page in a new tab
    const recorderUrl = chrome.runtime.getURL('recorder/recorder.html');
    const tab = await chrome.tabs.create({
      url: recorderUrl,
      active: true
    });

    recordingTabId = tab.id;
    console.log('✅ Recorder page opened in tab:', tab.id);

  } catch (error) {
    console.error('❌ Error starting recording:', error);
    await chrome.storage.local.set({ recordingState: 'idle' });
    throw error;
  }
}

async function stopRecording() {
  try {
    console.log('=== Stopping Recording ===');

    await chrome.storage.local.set({
      recordingState: 'processing'
    });

    // The recorder page will handle stopping via its own UI
    // We just update the state here
    chrome.runtime.sendMessage({ action: 'recordingStopped' }).catch(() => {});

  } catch (error) {
    console.error('❌ Error stopping recording:', error);
    await chrome.storage.local.set({ recordingState: 'idle' });
  }
}

async function handleRecordingStarted() {
  console.log('✅ Recording started');

  // Notify popup
  chrome.runtime.sendMessage({ action: 'recordingStarted' }).catch(() => {});
}

async function handleRecordingComplete(size, mimeType) {
  try {
    console.log('=== Recording Complete ===');
    console.log('Video size:', size, 'bytes');
    console.log('MIME type:', mimeType);

    // Update state
    await chrome.storage.local.set({
      recordingState: 'ready',
      recordingReady: true,
      recordingData: {
        ...recordingData,
        duration: Date.now() - recordingData.startTime,
        size: size,
        mimeType: mimeType
      }
    });

    // Notify popup
    chrome.runtime.sendMessage({ action: 'recordingReady' }).catch(() => {});

    console.log('✅ Recording complete');

  } catch (error) {
    console.error('❌ Error handling recording complete:', error);
    await chrome.storage.local.set({
      recordingState: 'error',
      recordingError: error.message
    });
  }
}

// Clean up on extension reload
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    recordingState: 'idle',
    recordingReady: false
  });
});
