chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'captureVisibleTab') {
    // Capture current tab without permission dialog
    chrome.tabs.captureVisibleTab(
      null, // Use current window
      { format: 'png' },
      (dataUrl) => {
        if (chrome.runtime.lastError) {
          sendResponse({ error: chrome.runtime.lastError.message });
          return;
        }
        sendResponse({ dataUrl: dataUrl });
      }
    );
    return true; // Keep message channel open for async response
  }
});
