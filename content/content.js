let isSelecting = false;
let startX, startY;
let selectionBox = null;
let overlay = null;
let capturedFrames = [];
let selectedArea = null;
let countdownInterval = null;
let countdownSeconds = 15;
let isCapturing = false;
let captureInterval = null;
let canvas = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startAreaSelection') {
    startAreaSelection();
  } else if (message.action === 'startFullScreenRecording') {
    showRecordButton({ fullScreen: true });
  }
});

function startAreaSelection() {
  // Create overlay for selection
  overlay = document.createElement('div');
  overlay.id = 'screen-recorder-overlay';
  document.body.appendChild(overlay);

  overlay.addEventListener('mousedown', handleMouseDown);
  overlay.addEventListener('mousemove', handleMouseMove);
  overlay.addEventListener('mouseup', handleMouseUp);
}

function handleMouseDown(e) {
  isSelecting = true;
  startX = e.clientX;
  startY = e.clientY;

  // Create selection box
  selectionBox = document.createElement('div');
  selectionBox.id = 'screen-recorder-selection';
  selectionBox.style.left = startX + 'px';
  selectionBox.style.top = startY + 'px';
  overlay.appendChild(selectionBox);
}

function handleMouseMove(e) {
  if (!isSelecting) return;

  const currentX = e.clientX;
  const currentY = e.clientY;

  const width = Math.abs(currentX - startX);
  const height = Math.abs(currentY - startY);
  const left = Math.min(startX, currentX);
  const top = Math.min(startY, currentY);

  selectionBox.style.left = left + 'px';
  selectionBox.style.top = top + 'px';
  selectionBox.style.width = width + 'px';
  selectionBox.style.height = height + 'px';
}

function handleMouseUp(e) {
  if (!isSelecting) return;
  isSelecting = false;

  const currentX = e.clientX;
  const currentY = e.clientY;

  const width = Math.abs(currentX - startX);
  const height = Math.abs(currentY - startY);
  const left = Math.min(startX, currentX);
  const top = Math.min(startY, currentY);

  selectedArea = { left, top, width, height };

  // Remove selection UI
  if (overlay) {
    overlay.remove();
    overlay = null;
  }

  // Show record button instead of starting immediately
  showRecordButton({ fullScreen: false, area: selectedArea });
}

function showRecordButton(options) {
  // If recording an area, show the area indicator
  if (!options.fullScreen && options.area) {
    showRecordingAreaIndicator(options.area);
  }

  // Create record button UI
  const recordButton = document.createElement('div');
  recordButton.id = 'screen-recorder-start-button';
  recordButton.innerHTML = `
    <button id="screen-recorder-record">
      <div class="record-icon"></div>
      <span>Start Recording</span>
    </button>
    <button id="screen-recorder-cancel-setup">Cancel</button>
  `;
  document.body.appendChild(recordButton);

  // Add event listeners
  document.getElementById('screen-recorder-record').addEventListener('click', () => {
    removeRecordButton();
    startRecording(options);
  });

  document.getElementById('screen-recorder-cancel-setup').addEventListener('click', () => {
    removeRecordButton();
    removeRecordingAreaIndicator();
  });
}

function removeRecordButton() {
  const recordButton = document.getElementById('screen-recorder-start-button');
  if (recordButton) {
    recordButton.remove();
  }
}

async function startRecording(options) {
  try {
    // Remove the area indicator when recording starts
    removeRecordingAreaIndicator();

    capturedFrames = [];

    // Create canvas for capturing frames
    canvas = document.createElement('canvas');

    // Get the viewport dimensions
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Set canvas size based on full screen or area selection
    if (!options.fullScreen && options.area) {
      canvas.width = options.area.width;
      canvas.height = options.area.height;
    } else {
      // For full screen, use viewport dimensions
      canvas.width = viewportWidth;
      canvas.height = viewportHeight;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    console.log('Canvas size:', canvas.width, 'x', canvas.height);

    // Store area for cropping if needed
    const area = (!options.fullScreen && options.area) ? options.area : null;

    // Function to capture a single frame
    const captureFrame = async () => {
      try {
        // Request screenshot from background script
        const response = await chrome.runtime.sendMessage({ action: 'captureVisibleTab' });

        if (response.error) {
          console.error('Error capturing tab:', response.error);
          return;
        }

        // Load the captured image
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = response.dataUrl;
        });

        // Calculate scaling factors
        const scaleX = img.width / viewportWidth;
        const scaleY = img.height / viewportHeight;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (area) {
          // Calculate source coordinates in the screenshot
          const sx = area.left * scaleX;
          const sy = area.top * scaleY;
          const sWidth = area.width * scaleX;
          const sHeight = area.height * scaleY;

          // Draw the cropped area
          ctx.drawImage(
            img,
            sx, sy, sWidth, sHeight,
            0, 0, canvas.width, canvas.height
          );
        } else {
          // Draw full screenshot
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }

        // Convert canvas to data URL and store
        const frameData = canvas.toDataURL('image/jpeg', 0.9);
        capturedFrames.push(frameData);

        console.log(`Captured frame ${capturedFrames.length}`);
      } catch (error) {
        console.error('Error capturing frame:', error);
      }
    };

    // Start capturing frames at 10 fps
    isCapturing = true;
    captureInterval = setInterval(captureFrame, 100); // 100ms = 10 fps

    console.log('Starting frame capture...');
    showControls();

  } catch (error) {
    console.error('Error starting recording:', error);
    alert('Error starting recording: ' + error.message);
  }
}

function showControls() {
  const controls = document.createElement('div');
  controls.id = 'screen-recorder-controls';
  controls.innerHTML = `
    <div id="screen-recorder-status">
      <div>
        <div class="recording-indicator"></div>
        <span>Recording...</span>
      </div>
      <div id="screen-recorder-countdown">${countdownSeconds}s</div>
    </div>
    <button id="screen-recorder-stop">Stop Recording</button>
    <button id="screen-recorder-cancel">Cancel</button>
  `;
  document.body.appendChild(controls);

  document.getElementById('screen-recorder-stop').addEventListener('click', stopRecording);
  document.getElementById('screen-recorder-cancel').addEventListener('click', cancelRecording);

  // Start countdown
  startCountdown();
}

function startCountdown() {
  countdownSeconds = 15;
  const countdownElement = document.getElementById('screen-recorder-countdown');

  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  countdownInterval = setInterval(() => {
    countdownSeconds--;
    if (countdownElement) {
      countdownElement.textContent = `${countdownSeconds}s`;
    }

    if (countdownSeconds <= 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      stopRecording();
    }
  }, 1000);
}

async function stopRecording() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  if (captureInterval) {
    clearInterval(captureInterval);
    captureInterval = null;
  }

  isCapturing = false;

  console.log('Capture stopped. Total frames:', capturedFrames.length);

  if (capturedFrames.length === 0) {
    alert('No frames captured. Please try again.');
    removeControls();
    removeRecordingAreaIndicator();
    return;
  }

  // Save frames to storage
  try {
    // Store canvas dimensions
    const frameData = {
      frames: capturedFrames,
      width: canvas.width,
      height: canvas.height,
      frameCount: capturedFrames.length
    };

    await chrome.storage.local.set({ capturedFrames: frameData });
    console.log('Frames saved to storage');

    // Open edit page
    const editPageUrl = chrome.runtime.getURL('edit/edit.html');
    window.open(editPageUrl, '_blank');

  } catch (error) {
    console.error('Error saving frames:', error);
    alert('Error saving frames: ' + error.message);
  }

  // Clean up
  removeControls();
  removeRecordingAreaIndicator();
}

function cancelRecording() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  if (captureInterval) {
    clearInterval(captureInterval);
    captureInterval = null;
  }

  isCapturing = false;

  capturedFrames = [];
  removeControls();
  removeRecordingAreaIndicator();
}

function removeControls() {
  const controls = document.getElementById('screen-recorder-controls');
  if (controls) {
    controls.remove();
  }
}

function showRecordingAreaIndicator(area) {
  // Create a visual indicator showing which area is being recorded
  const indicator = document.createElement('div');
  indicator.id = 'screen-recorder-area-indicator';
  indicator.style.position = 'fixed';
  indicator.style.left = area.left + 'px';
  indicator.style.top = area.top + 'px';
  indicator.style.width = area.width + 'px';
  indicator.style.height = area.height + 'px';
  indicator.style.border = '3px solid #dc2626';
  indicator.style.boxShadow = '0 0 0 2px rgba(220, 38, 38, 0.3), inset 0 0 0 2px rgba(220, 38, 38, 0.3)';
  indicator.style.zIndex = '999998';
  indicator.style.pointerEvents = 'none'; // Allow clicking through the indicator
  indicator.style.boxSizing = 'border-box';
  indicator.style.animation = 'pulse-border 2s ease-in-out infinite';

  // Add pulse animation
  if (!document.getElementById('recorder-indicator-style')) {
    const style = document.createElement('style');
    style.id = 'recorder-indicator-style';
    style.textContent = `
      @keyframes pulse-border {
        0%, 100% {
          opacity: 1;
        }
        50% {
          opacity: 0.7;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Add a label
  const label = document.createElement('div');
  label.style.position = 'absolute';
  label.style.top = '-36px';
  label.style.left = '0';
  label.style.background = 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)';
  label.style.color = 'white';
  label.style.padding = '6px 14px';
  label.style.borderRadius = '6px';
  label.style.fontSize = '12px';
  label.style.fontWeight = '600';
  label.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif';
  label.style.whiteSpace = 'nowrap';
  label.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
  label.textContent = 'Recording This Area';
  indicator.appendChild(label);

  document.body.appendChild(indicator);

  // Update indicator position on scroll
  const updatePosition = () => {
    const currentIndicator = document.getElementById('screen-recorder-area-indicator');
    if (currentIndicator && selectedArea && selectedArea.area) {
      // Keep the indicator in a fixed position relative to the viewport
      // It won't move with scroll since it uses fixed positioning
    }
  };

  window.addEventListener('scroll', updatePosition);
}

function hideRecordingAreaIndicator() {
  const indicator = document.getElementById('screen-recorder-area-indicator');
  if (indicator) {
    indicator.style.display = 'none';
  }
}

function unhideRecordingAreaIndicator() {
  const indicator = document.getElementById('screen-recorder-area-indicator');
  if (indicator) {
    indicator.style.display = 'block';
  }
}

function removeRecordingAreaIndicator() {
  const indicator = document.getElementById('screen-recorder-area-indicator');
  if (indicator) {
    indicator.remove();
  }
}
