let recordingData = null;
let offscreenDocumentCreated = false;

// IndexedDB setup (inline since service workers can't import modules easily)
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

async function saveRecordingToIndexedDB(videoBlob, metadata = {}) {
  await initDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const recording = {
      id: 'current',
      blob: videoBlob,
      timestamp: Date.now(),
      ...metadata
    };

    const request = store.put(recording);

    request.onsuccess = () => {
      console.log('✅ Recording saved to IndexedDB');
      resolve(recording.id);
    };
    request.onerror = () => {
      console.error('❌ Failed to save to IndexedDB:', request.error);
      reject(request.error);
    };
  });
}

// Handle messages from popup, content scripts, and offscreen document
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Service worker received:', message.action);

  if (message.action === 'startRecording') {
    const config = {
      ...message,
      tabId: message.tabId || sender.tab?.id
    };
    startRecording(config).then(() => {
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
  } else if (message.action === 'captureStarted') {
    handleCaptureStarted().then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (message.action === 'recordingComplete') {
    handleRecordingComplete(message.size, message.mimeType).then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  } else if (message.action === 'captureError') {
    handleCaptureError(message.error).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }

  return false;
});

async function ensureOffscreenDocument() {
  if (offscreenDocumentCreated) {
    return;
  }

  try {
    let exists = false;

    // Some Chrome versions may not support getContexts. Guard access.
    if (chrome.runtime && typeof chrome.runtime.getContexts === 'function') {
      try {
        const existingContexts = await chrome.runtime.getContexts({
          contextTypes: ['OFFSCREEN_DOCUMENT']
        });
        exists = Array.isArray(existingContexts) && existingContexts.length > 0;
      } catch (ctxErr) {
        console.warn('getContexts check failed, proceeding to create offscreen:', ctxErr);
      }
    }

    if (exists) {
      console.log('Offscreen document already exists');
      offscreenDocumentCreated = true;
      return;
    }

    await chrome.offscreen.createDocument({
      url: 'offscreen/offscreen.html',
      reasons: ['USER_MEDIA'],
      justification: 'Recording screen capture for GIF creation'
    });

    console.log('✅ Offscreen document created');
    offscreenDocumentCreated = true;
  } catch (error) {
    // If the offscreen document already exists, treat as success.
    const msg = String(error && error.message ? error.message : error);
    if (msg.includes('Only one offscreen document may exist') || msg.includes('offscreen document already exists')) {
      console.log('Offscreen document reported as existing. Marking as created.');
      offscreenDocumentCreated = true;
      return;
    }
    console.error('Error creating offscreen document:', error);
  }
}

async function startRecording(config) {
  try {
    console.log('=== Starting Recording ===');
    console.log('Config:', config);

    // Ensure offscreen document exists
    await ensureOffscreenDocument();

    // Get media stream ID for tab capture
    const streamId = await chrome.tabCapture.getMediaStreamId({
      targetTabId: config.tabId
    });

    console.log('✅ Got streamId:', streamId);

    // Store recording config
    recordingData = {
      mode: config.mode,
      area: config.area || null,
      startTime: Date.now(),
      tabId: config.tabId
    };

    // Update storage state
    await chrome.storage.local.set({
      recordingState: 'recording',
      recordingData: recordingData
    });

    console.log('Sending startCapture to offscreen document');

    // Start capture in offscreen document with area info
    chrome.runtime.sendMessage({
      action: 'startCapture',
      streamId: streamId,
      area: recordingData.area,
      mode: recordingData.mode
    });

  } catch (error) {
    console.error('❌ Error starting recording:', error);
    await chrome.storage.local.set({ recordingState: 'idle' });
  }
}

async function handleCaptureStarted() {
  console.log('✅ Capture started successfully');

  // Notify popup
  chrome.runtime.sendMessage({ action: 'recordingStarted' }).catch(() => {});

  // Notify content script if recording an area
  if (recordingData && recordingData.mode === 'area' && recordingData.tabId) {
    chrome.tabs.sendMessage(recordingData.tabId, { action: 'recordingStarted' }).catch(() => {});
  }
}

async function stopRecording() {
  try {
    console.log('=== Stopping Recording ===');

    await chrome.storage.local.set({
      recordingState: 'processing'
    });

    chrome.runtime.sendMessage({ action: 'recordingStopped' }).catch(() => {});

    // Notify content script to hide selector
    if (recordingData && recordingData.tabId) {
      chrome.tabs.sendMessage(recordingData.tabId, { action: 'recordingStopped' }).catch(() => {});
    }

    // Send stop message to offscreen document
    console.log('Sending stopCapture to offscreen document');
    chrome.runtime.sendMessage({ action: 'stopCapture' });

  } catch (error) {
    console.error('❌ Error stopping recording:', error);
    await chrome.storage.local.set({ recordingState: 'idle' });
  }
}

async function handleRecordingComplete(size, mimeType) {
  try {
    console.log('=== Recording Complete ===');
    console.log('Video size:', size, 'bytes');
    console.log('MIME type:', mimeType);
    console.log('Video saved to IndexedDB by offscreen document');

    // Update state
    await chrome.storage.local.set({
      recordingState: 'ready',
      recordingReady: true,
      recordingData: {
        ...recordingData,
        duration: Date.now() - recordingData.startTime,
        size: size
      }
    });

    chrome.runtime.sendMessage({ action: 'recordingReady' }).catch(() => {});

    // Open editor in new tab
    console.log('Opening editor');
    const tab = await chrome.tabs.create({ url: chrome.runtime.getURL('editor/editor.html') });
    console.log('✅ Editor opened in tab:', tab.id);

  } catch (error) {
    console.error('❌ Error handling recording complete:', error);
    await chrome.storage.local.set({
      recordingState: 'error',
      recordingError: error.message
    });
  }
}

async function handleCaptureError(error) {
  console.error('❌ Capture error:', error);
  await chrome.storage.local.set({ recordingState: 'idle' });
  chrome.runtime.sendMessage({ action: 'recordingError', error }).catch(() => {});
}

// Clean up on extension reload
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    recordingState: 'idle',
    recordingReady: false
  });
});
