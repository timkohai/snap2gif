// Area selector overlay
let overlay = null;
let selectionBox = null;
let isSelecting = false;
let startX, startY, endX, endY;
let selectedArea = null;
let isRecording = false;
let recordingStartTime = null;
let timerInterval = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'showSelector') {
    showSelector();
    sendResponse({ success: true });
  } else if (message.action === 'hideSelector') {
    hideSelector();
    sendResponse({ success: true });
  } else if (message.action === 'recordingStarted') {
    showRecordingState();
    sendResponse({ success: true });
  } else if (message.action === 'recordingStopped') {
    hideSelector();
    sendResponse({ success: true });
  }
});

function showSelector() {
  if (overlay) {
    overlay.classList.add('active');
    return;
  }

  // Create overlay
  overlay = document.createElement('div');
  overlay.id = 'gifmaker-selector-overlay';
  overlay.classList.add('active');

  // Create controls
  const controls = document.createElement('div');
  controls.className = 'gifmaker-controls';
  controls.innerHTML = `
    <span class="info-text">Drag to select area</span>
    <button class="record-btn" id="gifmaker-record-btn" disabled>Record Selected Area</button>
    <button class="cancel-btn" id="gifmaker-cancel-btn">Cancel</button>
  `;

  overlay.appendChild(controls);
  document.body.appendChild(overlay);

  // Event listeners
  overlay.addEventListener('mousedown', handleMouseDown);
  overlay.addEventListener('mousemove', handleMouseMove);
  overlay.addEventListener('mouseup', handleMouseUp);

  const recordBtn = document.getElementById('gifmaker-record-btn');
  const cancelBtn = document.getElementById('gifmaker-cancel-btn');

  recordBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startRecording();
  });

  cancelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideSelector();
  });
}

function hideSelector() {
  if (overlay) {
    overlay.remove();
    overlay = null;
    selectionBox = null;
    isSelecting = false;
    selectedArea = null;
  }
}

function handleMouseDown(e) {
  if (e.target.classList.contains('gifmaker-controls') ||
      e.target.closest('.gifmaker-controls')) {
    return;
  }

  isSelecting = true;
  startX = e.clientX;
  startY = e.clientY;

  // Create selection box
  if (selectionBox) {
    selectionBox.remove();
  }

  selectionBox = document.createElement('div');
  selectionBox.className = 'gifmaker-selection-box';

  const infoBox = document.createElement('div');
  infoBox.className = 'gifmaker-selection-info';
  selectionBox.appendChild(infoBox);

  overlay.appendChild(selectionBox);
}

function handleMouseMove(e) {
  if (!isSelecting || !selectionBox) return;

  endX = e.clientX;
  endY = e.clientY;

  const x = Math.min(startX, endX);
  const y = Math.min(startY, endY);
  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);

  selectionBox.style.left = x + 'px';
  selectionBox.style.top = y + 'px';
  selectionBox.style.width = width + 'px';
  selectionBox.style.height = height + 'px';

  const infoBox = selectionBox.querySelector('.gifmaker-selection-info');
  infoBox.textContent = `${width} × ${height}`;
}

function handleMouseUp(e) {
  if (!isSelecting) return;

  isSelecting = false;

  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);

  if (width > 50 && height > 50) {
    selectedArea = {
      x: Math.min(startX, endX),
      y: Math.min(startY, endY),
      width: width,
      height: height
    };

    const recordBtn = document.getElementById('gifmaker-record-btn');
    recordBtn.disabled = false;
    recordBtn.textContent = `Record ${width}×${height} Area`;
  } else {
    // Selection too small
    if (selectionBox) {
      selectionBox.remove();
      selectionBox = null;
    }
    selectedArea = null;
  }
}

function startRecording() {
  if (!selectedArea) return;

  isRecording = true;

  // Send selection to background script
  chrome.runtime.sendMessage({
    action: 'startRecording',
    mode: 'area',
    area: selectedArea
  });

  // Don't hide selector - show recording state instead
  // The service worker will send recordingStarted message
}

function showRecordingState() {
  if (!overlay) return;

  isRecording = true;
  recordingStartTime = Date.now();

  // Keep selection box visible and add recording class
  if (selectionBox) {
    selectionBox.classList.add('recording');
  }

  // Update controls to show Stop Recording button with timer
  const controls = overlay.querySelector('.gifmaker-controls');
  if (controls) {
    controls.innerHTML = `
      <span class="recording-indicator">
        <span class="recording-dot"></span>
        <span class="recording-text">Recording</span>
      </span>
      <span class="recording-timer" id="gifmaker-timer">00:00</span>
      <button class="stop-btn" id="gifmaker-stop-btn">Stop Recording</button>
      <button class="cancel-btn" id="gifmaker-cancel-recording-btn">Cancel</button>
    `;

    // Attach new event listeners
    const stopBtn = document.getElementById('gifmaker-stop-btn');
    const cancelBtn = document.getElementById('gifmaker-cancel-recording-btn');

    stopBtn.addEventListener('click', stopRecording);
    cancelBtn.addEventListener('click', cancelRecording);

    // Start timer
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
  }
}

function updateTimer() {
  if (!recordingStartTime) return;

  const elapsed = Math.floor((Date.now() - recordingStartTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  const timerElement = document.getElementById('gifmaker-timer');
  if (timerElement) {
    timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}

function stopRecording() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  chrome.runtime.sendMessage({ action: 'stopRecording' });
}

function cancelRecording() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  chrome.runtime.sendMessage({ action: 'stopRecording' });
  hideSelector();
}
