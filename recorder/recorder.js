// Recorder state
let mediaRecorder = null;
let recordedChunks = [];
let stream = null;
let startTime = null;
let timerInterval = null;

// UI Elements
const timerDisplay = document.getElementById('timer');
const statusDisplay = document.getElementById('status');
const stopBtn = document.getElementById('stop-btn');
const errorDisplay = document.getElementById('error');

// IndexedDB setup
const DB_NAME = 'GifMakerDB';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';

// Start recording automatically when page loads
init();

async function init() {
  try {
    console.log('=== Recorder Page Loaded ===');

    // Set up stop button
    stopBtn.addEventListener('click', stopRecording);

    // Start recording
    await startRecording();
  } catch (error) {
    console.error('Initialization error:', error);
    showError('Failed to initialize: ' + error.message);
  }
}

async function startRecording() {
  try {
    console.log('Requesting screen capture...');

    // Request screen capture
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: {
        mediaSource: 'screen',
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 30, max: 60 }
      },
      audio: false
    });

    console.log('✅ Got media stream:', stream);

    // Get supported MIME type
    const mimeType = getSupportedMimeType();
    console.log('Using MIME type:', mimeType);

    // Create MediaRecorder
    mediaRecorder = new MediaRecorder(stream, {
      mimeType: mimeType,
      videoBitsPerSecond: 2500000 // 2.5 Mbps
    });

    recordedChunks = [];

    // Handle data available
    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        console.log('Data chunk received:', event.data.size, 'bytes');
        recordedChunks.push(event.data);
      }
    };

    // Handle recording stop
    mediaRecorder.onstop = async () => {
      console.log('=== Recording Stopped ===');
      await handleRecordingComplete();
    };

    // Handle errors
    mediaRecorder.onerror = (event) => {
      console.error('MediaRecorder error:', event.error);
      showError('Recording error: ' + event.error.message);
    };

    // Handle stream ending (user stopped sharing)
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      console.log('Screen sharing stopped by user');
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        stopRecording();
      }
    });

    // Start recording with timeslice
    mediaRecorder.start(1000); // Collect data every 1000ms
    startTime = Date.now();
    console.log('✅ Recording started');

    // Update timer
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);

    // Notify background that recording started
    chrome.runtime.sendMessage({ action: 'recordingStarted' }).catch(() => {});

  } catch (error) {
    console.error('Error starting recording:', error);
    showError('Failed to start recording: ' + error.message);

    // If user cancelled, close the window
    if (error.name === 'NotAllowedError') {
      setTimeout(() => window.close(), 2000);
    }
  }
}

async function stopRecording() {
  console.log('Stop recording requested');

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    statusDisplay.textContent = 'Stopping recording...';
    stopBtn.disabled = true;

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    mediaRecorder.stop();

    // Stop all tracks
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        console.log('Stopped track:', track.kind);
      });
    }
  }
}

async function handleRecordingComplete() {
  try {
    console.log('Processing recording...');
    statusDisplay.textContent = 'Processing recording...';

    const totalSize = recordedChunks.reduce((sum, chunk) => sum + chunk.size, 0);
    console.log('Total chunks:', recordedChunks.length, 'Total size:', totalSize, 'bytes');

    if (recordedChunks.length === 0 || totalSize === 0) {
      throw new Error('No video data was recorded');
    }

    // Create blob
    const mimeType = mediaRecorder.mimeType || 'video/webm';
    const blob = new Blob(recordedChunks, { type: mimeType });
    console.log('✅ Created blob:', blob.size, 'bytes');

    // Save to IndexedDB
    statusDisplay.textContent = 'Saving recording...';
    await saveToIndexedDB(blob, mimeType);
    console.log('✅ Saved to IndexedDB');

    // Notify background
    chrome.runtime.sendMessage({
      action: 'recordingComplete',
      size: blob.size,
      mimeType: mimeType
    }).catch(() => {});

    // Open editor
    statusDisplay.textContent = 'Opening editor...';
    const editorUrl = chrome.runtime.getURL('editor/editor.html');
    await chrome.tabs.create({ url: editorUrl });

    // Close this window
    setTimeout(() => window.close(), 500);

  } catch (error) {
    console.error('Error handling recording complete:', error);
    showError('Failed to save recording: ' + error.message);
  }
}

function updateTimer() {
  if (!startTime) return;

  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, '0') + ':' +
    String(seconds).padStart(2, '0');
}

function getSupportedMimeType() {
  const types = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4'
  ];

  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }

  return 'video/webm';
}

async function saveToIndexedDB(blob, mimeType) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const recording = {
      id: 'current',
      blob: blob,
      timestamp: Date.now(),
      mimeType: mimeType,
      mode: 'fullscreen',
      size: blob.size
    };

    const request = store.put(recording);

    request.onsuccess = () => {
      console.log('✅ Saved to IndexedDB with id:', recording.id);
      db.close();
      resolve();
    };

    request.onerror = () => {
      console.error('❌ IndexedDB save error:', request.error);
      db.close();
      reject(request.error);
    };
  });
}

async function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('timestamp', 'timestamp', { unique: false });
        console.log('✅ IndexedDB object store created');
      }
    };
  });
}

function showError(message) {
  errorDisplay.textContent = message;
  errorDisplay.style.display = 'block';
  statusDisplay.style.display = 'none';
}
