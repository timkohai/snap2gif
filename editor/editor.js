// Editor state
let videoBlob = null;
let videoDuration = 0;
let trimStart = 0;
let trimEnd = 0;
let aspectRatio = 16 / 9;

// UI Elements
const videoPreview = document.getElementById('video-preview');
const canvas = document.getElementById('preview-canvas');
const timelineSlider = document.getElementById('timeline-slider');
const durationDisplay = document.getElementById('duration-display');
const widthInput = document.getElementById('width-input');
const heightInput = document.getElementById('height-input');
const aspectRatioLock = document.getElementById('aspect-ratio-lock');
const fpsSlider = document.getElementById('fps-slider');
const fpsValue = document.getElementById('fps-value');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');
const exportBtn = document.getElementById('export-btn');
const cloudBtn = document.getElementById('cloud-btn');
const exportProgress = document.getElementById('export-progress');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const closeBtn = document.getElementById('close-btn');
const setStartBtn = document.getElementById('set-start-btn');
const setEndBtn = document.getElementById('set-end-btn');
const resetTrimBtn = document.getElementById('reset-trim-btn');

// Format radio buttons
const formatRadios = document.querySelectorAll('input[name="format"]');

// Initialize
init();

async function init() {
  // Event listeners - attach BEFORE loading video
  videoPreview.addEventListener('loadedmetadata', onVideoLoaded);
  videoPreview.addEventListener('timeupdate', onTimeUpdate);
  videoPreview.addEventListener('error', (e) => {
    console.error('Video error:', e);
    console.error('Video error details:', videoPreview.error);
  });

  timelineSlider.addEventListener('input', onTimelineChange);
  widthInput.addEventListener('input', onWidthChange);
  heightInput.addEventListener('input', onHeightChange);

  fpsSlider.addEventListener('input', () => {
    fpsValue.textContent = fpsSlider.value;
  });

  qualitySlider.addEventListener('input', () => {
    const qualities = ['Lowest', 'Low', 'Medium', 'High', 'Best'];
    const index = Math.floor((parseInt(qualitySlider.value) - 1) / 4);
    qualityValue.textContent = qualities[Math.min(index, 4)];
  });

  formatRadios.forEach(radio => {
    radio.addEventListener('change', onFormatChange);
  });

  setStartBtn.addEventListener('click', setTrimStart);
  setEndBtn.addEventListener('click', setTrimEnd);
  resetTrimBtn.addEventListener('click', resetTrim);

  exportBtn.addEventListener('click', exportVideo);
  closeBtn.addEventListener('click', () => window.close());

  // Load recording AFTER event listeners are set
  await loadRecording();
}

async function loadRecording() {
  try {
    console.log('=== Loading Recording from IndexedDB ===');

    // Open IndexedDB
    const db = await openDB();
    const recording = await getRecordingFromDB(db, 'current');

    if (recording && recording.blob) {
      console.log('✅ Found recording in IndexedDB');
      console.log('   Size:', recording.blob.size, 'bytes', '(' + (recording.blob.size / 1024).toFixed(2) + ' KB)');
      console.log('   MIME Type:', recording.mimeType || 'N/A');
      console.log('   Mode:', recording.mode || 'N/A');
      console.log('   Timestamp:', new Date(recording.timestamp).toLocaleString());

      // Verify blob is valid
      if (recording.blob.size === 0) {
        console.error('❌ Recording blob is empty (0 bytes)');
        createDemoVideo();
        return;
      }

      videoBlob = recording.blob;
      const blobUrl = URL.createObjectURL(videoBlob);
      console.log('   Blob URL created:', blobUrl);
      videoPreview.src = blobUrl;

      // Wait for video to load metadata
      console.log('   Waiting for video metadata to load...');
      await waitForVideoReady();
      console.log('   ✅ Video ready, duration:', videoPreview.duration, 'seconds');

      // Load metadata if available
      if (recording.area) {
        console.log('   Area:', recording.area.width + 'x' + recording.area.height, 'at (' + recording.area.x + ', ' + recording.area.y + ')');
      }
    } else {
      console.log('⚠️ No recording found in IndexedDB, creating demo video');
      console.log('   To debug, open: debug-recording.html');
      createDemoVideo();
    }
  } catch (error) {
    console.error('❌ Error loading recording:', error);
    console.error('   Stack:', error.stack);
    console.log('   Falling back to demo video');
    createDemoVideo();
  }
}

async function waitForVideoReady() {
  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (videoPreview.readyState >= 1) { // HAVE_METADATA
      console.log('Video metadata already loaded');
      resolve();
      return;
    }

    // Set timeout to prevent infinite waiting
    const timeout = setTimeout(() => {
      console.warn('Video loading timeout');
      reject(new Error('Video loading timeout'));
    }, 10000); // 10 second timeout

    // Wait for loadedmetadata event
    const onLoaded = () => {
      clearTimeout(timeout);
      console.log('Video metadata loaded via event');
      videoPreview.removeEventListener('loadedmetadata', onLoaded);
      videoPreview.removeEventListener('error', onError);
      resolve();
    };

    const onError = (e) => {
      clearTimeout(timeout);
      console.error('Video loading error:', e);
      videoPreview.removeEventListener('loadedmetadata', onLoaded);
      videoPreview.removeEventListener('error', onError);
      reject(e);
    };

    videoPreview.addEventListener('loadedmetadata', onLoaded, { once: true });
    videoPreview.addEventListener('error', onError, { once: true });

    // Trigger load if not already loading
    if (videoPreview.networkState === 0) { // NETWORK_EMPTY
      videoPreview.load();
    }
  });
}

async function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('GifMakerDB', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('recordings')) {
        db.createObjectStore('recordings', { keyPath: 'id' });
      }
    };
  });
}

async function getRecordingFromDB(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['recordings'], 'readonly');
    const store = transaction.objectStore('recordings');
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function createDemoVideo() {
  // Create a simple demo animation
  const demoCanvas = document.createElement('canvas');
  demoCanvas.width = 640;
  demoCanvas.height = 480;
  const ctx = demoCanvas.getContext('2d');

  const stream = demoCanvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  const chunks = [];

  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = () => {
    videoBlob = new Blob(chunks, { type: 'video/webm' });
    videoPreview.src = URL.createObjectURL(videoBlob);
  };

  recorder.start();

  // Animate for 3 seconds
  let frame = 0;
  const animate = () => {
    ctx.fillStyle = `hsl(${frame % 360}, 70%, 50%)`;
    ctx.fillRect(0, 0, demoCanvas.width, demoCanvas.height);

    ctx.fillStyle = 'white';
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Demo Recording', demoCanvas.width / 2, demoCanvas.height / 2);

    frame++;
    if (frame < 90) {
      requestAnimationFrame(animate);
    } else {
      recorder.stop();
    }
  };
  animate();
}

function onVideoLoaded() {
  console.log('Video loaded - duration:', videoPreview.duration);

  // Validate duration
  if (isFinite(videoPreview.duration) && videoPreview.duration > 0) {
    videoDuration = videoPreview.duration;
    trimEnd = videoDuration;
  } else {
    console.warn('Invalid video duration, setting to 0');
    videoDuration = 0;
    trimEnd = 0;
  }

  updateDurationDisplay();

  // Set initial dimensions
  if (videoPreview.videoWidth > 0 && videoPreview.videoHeight > 0) {
    aspectRatio = videoPreview.videoWidth / videoPreview.videoHeight;
    widthInput.value = videoPreview.videoWidth;
    heightInput.value = videoPreview.videoHeight;
  } else {
    console.warn('Invalid video dimensions, using defaults');
    aspectRatio = 16 / 9;
    widthInput.value = 640;
    heightInput.value = 480;
  }
}

function onTimeUpdate() {
  if (!videoDuration) return;
  const progress = (videoPreview.currentTime / videoDuration) * 100;
  timelineSlider.value = progress;
  updateDurationDisplay();
}

function onTimelineChange() {
  if (!videoDuration || !isFinite(videoDuration) || videoDuration <= 0) return;

  const time = (timelineSlider.value / 100) * videoDuration;

  // Only set if the calculated time is valid
  if (isFinite(time) && time >= 0) {
    videoPreview.currentTime = time;
  }
}

function updateDurationDisplay() {
  const current = formatTime(videoPreview.currentTime || 0);
  const total = formatTime(videoDuration || 0);
  durationDisplay.textContent = `${current} / ${total}`;
}

function formatTime(seconds) {
  // Handle invalid input
  if (!isFinite(seconds) || seconds < 0) {
    return '0:00';
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function onWidthChange() {
  if (aspectRatioLock.checked) {
    heightInput.value = Math.round(widthInput.value / aspectRatio);
  }
}

function onHeightChange() {
  if (aspectRatioLock.checked) {
    widthInput.value = Math.round(heightInput.value * aspectRatio);
  }
}

function onFormatChange() {
  const format = document.querySelector('input[name="format"]:checked').value;

  // Show/hide format-specific options
  const framerateGroup = document.getElementById('framerate-group');
  const qualityGroup = document.getElementById('quality-group');

  if (format === 'webm') {
    framerateGroup.style.display = 'none';
    qualityGroup.style.display = 'none';
  } else if (format === 'webp') {
    framerateGroup.style.display = 'block';
    qualityGroup.style.display = 'none';
  } else {
    framerateGroup.style.display = 'block';
    qualityGroup.style.display = 'block';
  }
}

function setTrimStart() {
  trimStart = videoPreview.currentTime;
  console.log('Trim start set to:', formatTime(trimStart));
}

function setTrimEnd() {
  trimEnd = videoPreview.currentTime;
  console.log('Trim end set to:', formatTime(trimEnd));
}

function resetTrim() {
  trimStart = 0;
  trimEnd = videoDuration;
  console.log('Trim reset');
}

async function exportVideo() {
  const format = document.querySelector('input[name="format"]:checked').value;
  const width = parseInt(widthInput.value);
  const height = parseInt(heightInput.value);
  const fps = parseInt(fpsSlider.value);
  const quality = parseInt(qualitySlider.value);

  exportProgress.style.display = 'block';
  exportBtn.disabled = true;

  try {
    let blob;
    const converter = new VideoConverter();

    if (format === 'gif') {
      progressText.textContent = 'Converting to GIF...';
      blob = await converter.toGIF(videoPreview, {
        width,
        height,
        fps,
        quality,
        start: trimStart,
        end: trimEnd,
        onProgress: updateProgress
      });
    } else if (format === 'webp') {
      progressText.textContent = 'Converting to WebP...';
      blob = await converter.toWebP(videoPreview, {
        width,
        height,
        fps,
        start: trimStart,
        end: trimEnd,
        onProgress: updateProgress
      });
    } else {
      progressText.textContent = 'Preparing WebM...';
      blob = await converter.toWebM(videoPreview, {
        width,
        height,
        start: trimStart,
        end: trimEnd,
        onProgress: updateProgress
      });
    }

    // Download file
    const filename = `recording-${Date.now()}.${format}`;
    await downloadFile(blob, filename);

    progressText.textContent = 'Export complete!';
    setTimeout(() => {
      exportProgress.style.display = 'none';
      exportBtn.disabled = false;
    }, 2000);

  } catch (error) {
    console.error('Export error:', error);
    progressText.textContent = 'Export failed';
    exportBtn.disabled = false;
  }
}

function updateProgress(progress) {
  progressFill.style.width = `${progress * 100}%`;
}

async function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
