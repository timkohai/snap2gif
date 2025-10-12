let recordingStartTime = null;
let timerInterval = null;

// UI Elements
const idleState = document.getElementById('idle-state');
const recordingState = document.getElementById('recording-state');
const processingState = document.getElementById('processing-state');
const selectAreaBtn = document.getElementById('select-area-btn');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const stopBtn = document.getElementById('stop-btn');
const timerDisplay = document.getElementById('timer');

// Initialize popup state
chrome.storage.local.get(['recordingState'], (result) => {
  if (result.recordingState === 'recording') {
    showRecordingState();
  }
});

// Select Area button
selectAreaBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Inject and show selector overlay
  chrome.tabs.sendMessage(tab.id, { action: 'showSelector' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('Error:', chrome.runtime.lastError);
      return;
    }
    window.close();
  });
});

// Full Screen button
fullscreenBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Start full screen recording
    chrome.runtime.sendMessage({
      action: 'startRecording',
      mode: 'fullscreen',
      tabId: tab.id
    });

    showRecordingState();
  } catch (error) {
    console.error('Error starting recording:', error);
  }
});

// Stop button
stopBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'stopRecording' });
  showProcessingState();
});

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'recordingStarted') {
    showRecordingState();
  } else if (message.action === 'recordingStopped') {
    showProcessingState();
  } else if (message.action === 'recordingReady') {
    // Open editor in new tab
    chrome.tabs.create({ url: chrome.runtime.getURL('editor/editor.html') });
    window.close();
  }
});

function showRecordingState() {
  idleState.style.display = 'none';
  recordingState.style.display = 'block';
  processingState.style.display = 'none';

  recordingStartTime = Date.now();
  timerInterval = setInterval(updateTimer, 1000);
  updateTimer();
}

function showProcessingState() {
  idleState.style.display = 'none';
  recordingState.style.display = 'none';
  processingState.style.display = 'block';

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function showIdleState() {
  idleState.style.display = 'block';
  recordingState.style.display = 'none';
  processingState.style.display = 'none';

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimer() {
  if (!recordingStartTime) return;

  const elapsed = Math.floor((Date.now() - recordingStartTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
