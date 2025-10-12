// Offscreen document for handling MediaRecorder (Manifest V3 requirement)
let mediaRecorder = null;
let recordedChunks = [];
let recordingStream = null;
let croppingCanvas = null;
let croppingContext = null;
let croppingVideo = null;
let cropArea = null;
let recordingMode = null;

console.log('Offscreen document loaded');

// IndexedDB helper functions
const DB_NAME = 'GifMakerDB';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';

async function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB open error:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      console.log('✅ IndexedDB opened successfully');
      resolve(request.result);
    };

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

async function saveToIndexedDB(videoBlob, metadata = {}) {
  const db = await openIndexedDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const recording = {
      id: 'current',
      blob: videoBlob,
      timestamp: Date.now(),
      duration: 0, // Will be calculated by editor
      size: videoBlob.size,
      ...metadata
    };

    console.log('Saving recording to IndexedDB:', {
      id: recording.id,
      size: recording.size,
      timestamp: recording.timestamp,
      mode: recording.mode,
      mimeType: recording.mimeType
    });

    const request = store.put(recording);

    request.onsuccess = () => {
      console.log('✅ Recording saved to IndexedDB with id:', recording.id);
      db.close();
      resolve(recording.id);
    };

    request.onerror = () => {
      console.error('❌ Failed to save to IndexedDB:', request.error);
      db.close();
      reject(request.error);
    };
  });
}

// Listen for messages from service worker
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Offscreen received message:', message.action);

  if (message.action === 'startCapture') {
    startCapture(message.streamId, message.area, message.mode).then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      console.error('Error in startCapture:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // Required for async response
  } else if (message.action === 'stopCapture') {
    stopCapture().then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      console.error('Error in stopCapture:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // Required for async response
  }

  return false; // Not handling this message
});

async function startCapture(streamId, area, mode) {
  try {
    console.log('Starting capture with streamId:', streamId);
    console.log('Mode:', mode, 'Area:', area);

    cropArea = area;
    recordingMode = mode;

    // Get media stream using the stream ID from tabCapture
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        mandatory: {
          chromeMediaSource: 'tab',
          chromeMediaSourceId: streamId
        }
      }
    });

    console.log('Got media stream:', stream);
    recordingStream = stream;

    // If area mode, set up cropping
    let streamToRecord = stream;

    if (mode === 'area' && area) {
      console.log('Setting up cropping for area:', area);
      streamToRecord = await setupCropping(stream, area);
    }

    // Set up MediaRecorder
    recordedChunks = [];

    const options = { mimeType: 'video/webm;codecs=vp9' };
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
      console.log('VP9 not supported, using VP8');
      options.mimeType = 'video/webm;codecs=vp8';
    }

    mediaRecorder = new MediaRecorder(streamToRecord, options);
    console.log('MediaRecorder created with options:', options);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        console.log('Data available:', event.data.size, 'bytes');
        recordedChunks.push(event.data);
      } else {
        console.warn('Received empty data chunk');
      }
    };

    mediaRecorder.onstop = async () => {
      console.log('=== MediaRecorder Stopped ===');
      console.log('Chunks collected:', recordedChunks.length);

      const totalSize = recordedChunks.reduce((sum, chunk) => sum + chunk.size, 0);
      console.log('Total chunks size:', totalSize, 'bytes');

      if (recordedChunks.length === 0 || totalSize === 0) {
        console.error('❌ No data recorded!');
        chrome.runtime.sendMessage({
          action: 'captureError',
          error: 'No video data was recorded. Recording may have been too short.'
        });
        return;
      }

      // Create blob from recorded chunks
      console.log('Creating blob from', recordedChunks.length, 'chunks...');
      const mimeType = mediaRecorder.mimeType || 'video/webm';
      const blob = new Blob(recordedChunks, { type: mimeType });
      console.log('✅ Created blob:', blob.size, 'bytes, type:', mimeType);

      // Save directly to IndexedDB from offscreen document
      try {
        console.log('Saving to IndexedDB from offscreen document...');
        await saveToIndexedDB(blob, {
          mode: recordingMode,
          area: cropArea,
          mimeType: mimeType
        });

        console.log('✅ Saved to IndexedDB successfully');

        // Notify service worker that recording is complete
        chrome.runtime.sendMessage({
          action: 'recordingComplete',
          size: blob.size,
          mimeType: mimeType
        });

        console.log('✅ Service worker notified');
      } catch (error) {
        console.error('❌ Error saving to IndexedDB:', error);
        chrome.runtime.sendMessage({
          action: 'captureError',
          error: 'Failed to save video: ' + error.message
        });
      }

      // Stop all tracks
      if (recordingStream) {
        recordingStream.getTracks().forEach(track => {
          track.stop();
          console.log('Stopped track:', track.kind);
        });
      }
    };

    mediaRecorder.onerror = (event) => {
      console.error('MediaRecorder error:', event.error);
      chrome.runtime.sendMessage({
        action: 'captureError',
        error: event.error.message
      });
    };

    // Start recording with timeslice (capture data every 1000ms)
    mediaRecorder.start(1000);
    console.log('MediaRecorder started with timeslice 1000ms');

    // Notify service worker that capture started
    chrome.runtime.sendMessage({ action: 'captureStarted' });

  } catch (error) {
    console.error('Error starting capture:', error);
    chrome.runtime.sendMessage({
      action: 'captureError',
      error: error.message
    });
  }
}

async function stopCapture() {
  console.log('Stop capture requested');

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    console.log('Stopping MediaRecorder, state:', mediaRecorder.state);
    mediaRecorder.stop();
  } else {
    console.log('MediaRecorder not active or not initialized');
  }

  // Clean up cropping resources
  if (croppingVideo) {
    croppingVideo.pause();
    croppingVideo.srcObject = null;
  }
}

async function setupCropping(stream, area) {
  return new Promise((resolve, reject) => {
    try {
      // Create video element to play the stream
      croppingVideo = document.createElement('video');
      croppingVideo.srcObject = stream;
      croppingVideo.autoplay = true;
      croppingVideo.muted = true;

      croppingVideo.onloadedmetadata = () => {
        const videoWidth = croppingVideo.videoWidth;
        const videoHeight = croppingVideo.videoHeight;

        console.log('Original video dimensions:', videoWidth, 'x', videoHeight);
        console.log('Crop area:', area);

        // Create canvas for cropping
        croppingCanvas = document.createElement('canvas');
        croppingCanvas.width = area.width;
        croppingCanvas.height = area.height;
        croppingContext = croppingCanvas.getContext('2d');

        console.log('Canvas dimensions:', croppingCanvas.width, 'x', croppingCanvas.height);

        // Draw frames continuously
        const drawFrame = () => {
          if (!croppingVideo || croppingVideo.paused) return;

          // Draw the cropped portion of the video
          croppingContext.drawImage(
            croppingVideo,
            area.x, area.y, area.width, area.height,  // Source rectangle
            0, 0, area.width, area.height              // Destination rectangle
          );

          requestAnimationFrame(drawFrame);
        };

        // Start drawing frames
        croppingVideo.play().then(() => {
          drawFrame();

          // Capture stream from canvas
          const croppedStream = croppingCanvas.captureStream(30); // 30 FPS
          console.log('Created cropped stream:', croppedStream);

          resolve(croppedStream);
        }).catch(reject);
      };

      croppingVideo.onerror = (error) => {
        console.error('Video error:', error);
        reject(error);
      };

    } catch (error) {
      console.error('Error setting up cropping:', error);
      reject(error);
    }
  });
}
