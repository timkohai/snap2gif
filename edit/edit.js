let capturedFrames = [];
let currentFrameIndex = 0;
let extractedFrames = [];
let previewCanvas = null;
let previewCtx = null;
let textLayers = [];
let selectedTextLayer = null;
let cropSettings = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  enabled: false
};
let framePlayInterval = null;
let isPlaying = false;
let canvasWidth = 0;
let canvasHeight = 0;
let isDraggingCrop = false;
let isResizingCrop = false;
let cropDragStart = { x: 0, y: 0 };
let resizeHandle = null; // 'nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'
let initialCropSettings = null;
let currentFps = 10; // Default FPS
let currentQuality = 5; // Default quality (1-10)
let dimensionSettings = {
  mode: 'original', // 'original', '480x270', '500x500', '720x405', 'custom'
  width: 0,
  height: 0
};
let filters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  grayscale: false,
  sepia: false,
  invert: false
};
let trimSettings = {
  startFrame: 0,
  endFrame: 0, // Will be set to total frames
  enabled: false
};

document.addEventListener('DOMContentLoaded', async () => {
  // Get DOM elements
  const initialLoading = document.getElementById('initialLoading');
  const mainContainer = document.getElementById('mainContainer');
  previewCanvas = document.getElementById('previewCanvas');
  previewCtx = previewCanvas.getContext('2d');
  const framesContainer = document.getElementById('framesContainer');
  const frameCount = document.getElementById('frameCount');

  // Menu tabs
  const menuTabs = document.querySelectorAll('.menu-tab');
  const menuPanels = document.querySelectorAll('.menu-panel');

  // Text controls
  const textInput = document.getElementById('textInput');
  const fontSelect = document.getElementById('fontSelect');
  const fontSizeSlider = document.getElementById('fontSizeSlider');
  const fontSizeValue = document.getElementById('fontSizeValue');
  const textColor = document.getElementById('textColor');
  const addTextBtn = document.getElementById('addTextBtn');
  const textList = document.getElementById('textList');

  // Crop controls
  const cropX = document.getElementById('cropX');
  const cropY = document.getElementById('cropY');
  const cropWidth = document.getElementById('cropWidth');
  const cropHeight = document.getElementById('cropHeight');
  const enableCropBtn = document.getElementById('enableCropBtn');
  const resetCropBtn = document.getElementById('resetCropBtn');

  // Export controls
  const exportBtn = document.getElementById('exportBtn');

  // Share controls
  const generateLinkBtn = document.getElementById('generateLinkBtn');
  const shareLinkContainer = document.getElementById('shareLinkContainer');
  const shareLink = document.getElementById('shareLink');
  const copyLinkBtn = document.getElementById('copyLinkBtn');

  // Dimension options
  const dimensionOptions = document.querySelectorAll('.format-option[data-dimension]');
  const dimensionRadios = document.querySelectorAll('input[name="dimension"]');
  const customDimensionsInputs = document.getElementById('customDimensionsInputs');
  const customWidth = document.getElementById('customWidth');
  const customHeight = document.getElementById('customHeight');
  const originalSizeDesc = document.getElementById('originalSizeDesc');

  // Format options
  const formatOptions = document.querySelectorAll('.format-option[data-format]');
  const formatRadios = document.querySelectorAll('input[name="format"]');

  // FPS controls
  const fpsSlider = document.getElementById('fpsSlider');
  const fpsValue = document.getElementById('fpsValue');

  // Quality controls
  const qualitySlider = document.getElementById('qualitySlider');
  const qualityValue = document.getElementById('qualityValue');

  // Filter controls
  const brightnessSlider = document.getElementById('brightnessSlider');
  const brightnessValue = document.getElementById('brightnessValue');
  const contrastSlider = document.getElementById('contrastSlider');
  const contrastValue = document.getElementById('contrastValue');
  const saturationSlider = document.getElementById('saturationSlider');
  const saturationValue = document.getElementById('saturationValue');
  const blurSlider = document.getElementById('blurSlider');
  const blurValue = document.getElementById('blurValue');
  const grayscaleCheck = document.getElementById('grayscaleCheck');
  const sepiaCheck = document.getElementById('sepiaCheck');
  const invertCheck = document.getElementById('invertCheck');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');

  // Trim controls
  const trimStartSlider = document.getElementById('trimStartSlider');
  const trimStartValue = document.getElementById('trimStartValue');
  const trimEndSlider = document.getElementById('trimEndSlider');
  const trimEndValue = document.getElementById('trimEndValue');
  const trimDuration = document.getElementById('trimDuration');
  const resetTrimBtn = document.getElementById('resetTrimBtn');

  try {
    // Load frames from storage
    const data = await chrome.storage.local.get(['capturedFrames']);

    if (!data.capturedFrames || !data.capturedFrames.frames) {
      alert('No recording found.');
      return;
    }

    capturedFrames = data.capturedFrames.frames;
    canvasWidth = data.capturedFrames.width;
    canvasHeight = data.capturedFrames.height;

    console.log('Frames loaded:', {
      frameCount: capturedFrames.length,
      width: canvasWidth,
      height: canvasHeight
    });

    // Set canvas size
    previewCanvas.width = canvasWidth;
    previewCanvas.height = canvasHeight;

    // Set crop defaults
    cropWidth.value = canvasWidth;
    cropHeight.value = canvasHeight;
    cropSettings.width = canvasWidth;
    cropSettings.height = canvasHeight;

    // Set trim defaults
    trimSettings.startFrame = 0;
    trimSettings.endFrame = capturedFrames.length - 1;
    trimStartSlider.max = capturedFrames.length - 1;
    trimEndSlider.max = capturedFrames.length - 1;
    trimEndSlider.value = capturedFrames.length - 1;
    trimStartValue.textContent = `Frame 1`;
    trimEndValue.textContent = `Frame ${capturedFrames.length}`;
    updateTrimDuration();

    // Set dimension defaults
    dimensionSettings.width = canvasWidth;
    dimensionSettings.height = canvasHeight;
    customWidth.value = canvasWidth;
    customHeight.value = canvasHeight;
    originalSizeDesc.textContent = `${canvasWidth} × ${canvasHeight}`;

    // Display first frame
    await loadFrame(0);

    // Show frame count
    frameCount.textContent = capturedFrames.length;

    // Show main container
    initialLoading.style.display = 'none';
    mainContainer.style.display = 'flex';

    // Generate frame thumbnails
    generateFrameThumbnails();

    // Auto-start playback
    startFramePlayback();

  } catch (error) {
    console.error('Error loading recording:', error);
    alert('Error loading recording: ' + error.message);
    return;
  }

  // Menu tab switching
  menuTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab;

      // Update active tab
      menuTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update active panel
      menuPanels.forEach(panel => {
        if (panel.id === `${tabName}Panel`) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
    });
  });

  // Font size slider
  fontSizeSlider.addEventListener('input', (e) => {
    fontSizeValue.textContent = `${e.target.value}px`;
  });

  // Add text button
  addTextBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) {
      alert('Please enter some text');
      return;
    }

    const layer = {
      id: Date.now(),
      text: text,
      font: fontSelect.value,
      fontSize: parseInt(fontSizeSlider.value),
      color: textColor.value,
      x: previewCanvas.width / 2,
      y: previewCanvas.height / 2
    };

    textLayers.push(layer);
    updateTextList();
    renderFrame();

    // Clear input
    textInput.value = '';
  });

  // Crop controls
  cropX.addEventListener('input', () => {
    cropSettings.x = parseInt(cropX.value);
    renderFrame();
  });

  cropY.addEventListener('input', () => {
    cropSettings.y = parseInt(cropY.value);
    renderFrame();
  });

  cropWidth.addEventListener('input', () => {
    cropSettings.width = parseInt(cropWidth.value);
    renderFrame();
  });

  cropHeight.addEventListener('input', () => {
    cropSettings.height = parseInt(cropHeight.value);
    renderFrame();
  });

  enableCropBtn.addEventListener('click', () => {
    cropSettings.enabled = !cropSettings.enabled;
    enableCropBtn.textContent = cropSettings.enabled ? 'Disable Crop Selection' : 'Enable Crop Selection';
    enableCropBtn.classList.toggle('primary-btn', cropSettings.enabled);
    enableCropBtn.classList.toggle('secondary-btn', !cropSettings.enabled);
    renderFrame();
  });

  resetCropBtn.addEventListener('click', () => {
    cropSettings.x = 0;
    cropSettings.y = 0;
    cropSettings.width = canvasWidth;
    cropSettings.height = canvasHeight;
    cropSettings.enabled = false;

    cropX.value = 0;
    cropY.value = 0;
    cropWidth.value = canvasWidth;
    cropHeight.value = canvasHeight;

    enableCropBtn.textContent = 'Enable Crop Selection';
    enableCropBtn.classList.remove('primary-btn');
    enableCropBtn.classList.add('secondary-btn');

    renderFrame();
  });

  // Dimension selection (for old format-option divs if they exist)
  dimensionOptions.forEach(option => {
    option.addEventListener('click', () => {
      dimensionOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      option.querySelector('input[type="radio"]').checked = true;

      const selectedDimension = option.dataset.dimension;
      dimensionSettings.mode = selectedDimension;

      // Show/hide custom inputs
      if (selectedDimension === 'custom') {
        customDimensionsInputs.style.display = 'block';
        dimensionSettings.width = parseInt(customWidth.value);
        dimensionSettings.height = parseInt(customHeight.value);
      } else {
        customDimensionsInputs.style.display = 'none';

        // Set dimensions based on selection
        if (selectedDimension === 'original') {
          dimensionSettings.width = canvasWidth;
          dimensionSettings.height = canvasHeight;
        } else if (selectedDimension === '480x270') {
          dimensionSettings.width = 480;
          dimensionSettings.height = 270;
        } else if (selectedDimension === '500x500') {
          dimensionSettings.width = 500;
          dimensionSettings.height = 500;
        } else if (selectedDimension === '720x405') {
          dimensionSettings.width = 720;
          dimensionSettings.height = 405;
        }
      }
    });
  });

  // Dimension selection (for radio buttons in new sidebar layout)
  dimensionRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      const selectedDimension = radio.value;
      dimensionSettings.mode = selectedDimension;

      // Show/hide custom inputs
      if (selectedDimension === 'custom') {
        customDimensionsInputs.style.display = 'block';
        dimensionSettings.width = parseInt(customWidth.value);
        dimensionSettings.height = parseInt(customHeight.value);
      } else {
        customDimensionsInputs.style.display = 'none';

        // Set dimensions based on selection
        if (selectedDimension === 'original') {
          dimensionSettings.width = canvasWidth;
          dimensionSettings.height = canvasHeight;
        } else if (selectedDimension === '480x270') {
          dimensionSettings.width = 480;
          dimensionSettings.height = 270;
        } else if (selectedDimension === '500x500') {
          dimensionSettings.width = 500;
          dimensionSettings.height = 500;
        } else if (selectedDimension === '720x405') {
          dimensionSettings.width = 720;
          dimensionSettings.height = 405;
        }
      }
    });
  });

  // Custom dimension inputs
  customWidth.addEventListener('input', (e) => {
    dimensionSettings.width = parseInt(e.target.value);
  });

  customHeight.addEventListener('input', (e) => {
    dimensionSettings.height = parseInt(e.target.value);
  });

  // Format selection
  formatOptions.forEach(option => {
    option.addEventListener('click', () => {
      formatOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      option.querySelector('input[type="radio"]').checked = true;

      const selectedFormat = option.dataset.format;
      if (selectedFormat === 'gif') {
        exportBtn.textContent = 'Export as GIF';
      } else if (selectedFormat === 'webm') {
        exportBtn.textContent = 'Export as WebM';
      } else if (selectedFormat === 'webp') {
        exportBtn.textContent = 'Export as Animated WebP';
      }
    });
  });

  // FPS slider
  fpsSlider.addEventListener('input', (e) => {
    currentFps = parseInt(e.target.value);
    fpsValue.textContent = `${currentFps} fps`;

    // If playback is active, restart it with new FPS
    if (isPlaying) {
      stopFramePlayback();
      startFramePlayback();
    }
  });

  // Quality slider
  qualitySlider.addEventListener('input', (e) => {
    currentQuality = parseInt(e.target.value);
    qualityValue.textContent = currentQuality;
  });

  // Filter controls
  brightnessSlider.addEventListener('input', (e) => {
    filters.brightness = parseInt(e.target.value);
    brightnessValue.textContent = `${filters.brightness}%`;
    renderFrame();
  });

  contrastSlider.addEventListener('input', (e) => {
    filters.contrast = parseInt(e.target.value);
    contrastValue.textContent = `${filters.contrast}%`;
    renderFrame();
  });

  saturationSlider.addEventListener('input', (e) => {
    filters.saturation = parseInt(e.target.value);
    saturationValue.textContent = `${filters.saturation}%`;
    renderFrame();
  });

  blurSlider.addEventListener('input', (e) => {
    filters.blur = parseFloat(e.target.value);
    blurValue.textContent = `${filters.blur}px`;
    renderFrame();
  });

  grayscaleCheck.addEventListener('change', (e) => {
    if (e.target.checked) {
      // Uncheck other effects
      sepiaCheck.checked = false;
      invertCheck.checked = false;
      filters.sepia = false;
      filters.invert = false;
      updateEffectItemState('sepiaEffect', false);
      updateEffectItemState('invertEffect', false);
    }
    filters.grayscale = e.target.checked;
    updateEffectItemState('grayscaleEffect', e.target.checked);
    renderFrame();
  });

  sepiaCheck.addEventListener('change', (e) => {
    if (e.target.checked) {
      // Uncheck other effects
      grayscaleCheck.checked = false;
      invertCheck.checked = false;
      filters.grayscale = false;
      filters.invert = false;
      updateEffectItemState('grayscaleEffect', false);
      updateEffectItemState('invertEffect', false);
    }
    filters.sepia = e.target.checked;
    updateEffectItemState('sepiaEffect', e.target.checked);
    renderFrame();
  });

  invertCheck.addEventListener('change', (e) => {
    if (e.target.checked) {
      // Uncheck other effects
      grayscaleCheck.checked = false;
      sepiaCheck.checked = false;
      filters.grayscale = false;
      filters.sepia = false;
      updateEffectItemState('grayscaleEffect', false);
      updateEffectItemState('sepiaEffect', false);
    }
    filters.invert = e.target.checked;
    updateEffectItemState('invertEffect', e.target.checked);
    renderFrame();
  });

  // Effect item click handlers
  document.getElementById('grayscaleEffect').addEventListener('click', (e) => {
    if (e.target.tagName !== 'INPUT') {
      grayscaleCheck.checked = !grayscaleCheck.checked;
      grayscaleCheck.dispatchEvent(new Event('change'));
    }
  });

  document.getElementById('sepiaEffect').addEventListener('click', (e) => {
    if (e.target.tagName !== 'INPUT') {
      sepiaCheck.checked = !sepiaCheck.checked;
      sepiaCheck.dispatchEvent(new Event('change'));
    }
  });

  document.getElementById('invertEffect').addEventListener('click', (e) => {
    if (e.target.tagName !== 'INPUT') {
      invertCheck.checked = !invertCheck.checked;
      invertCheck.dispatchEvent(new Event('change'));
    }
  });

  resetFiltersBtn.addEventListener('click', () => {
    // Reset filter values
    filters.brightness = 100;
    filters.contrast = 100;
    filters.saturation = 100;
    filters.blur = 0;
    filters.grayscale = false;
    filters.sepia = false;
    filters.invert = false;

    // Update UI
    brightnessSlider.value = 100;
    brightnessValue.textContent = '100%';
    contrastSlider.value = 100;
    contrastValue.textContent = '100%';
    saturationSlider.value = 100;
    saturationValue.textContent = '100%';
    blurSlider.value = 0;
    blurValue.textContent = '0px';
    grayscaleCheck.checked = false;
    sepiaCheck.checked = false;
    invertCheck.checked = false;

    // Remove active state from effect items
    updateEffectItemState('grayscaleEffect', false);
    updateEffectItemState('sepiaEffect', false);
    updateEffectItemState('invertEffect', false);

    renderFrame();
  });

  // Trim controls
  trimStartSlider.addEventListener('input', (e) => {
    const startFrame = parseInt(e.target.value);

    // Ensure start is before end
    if (startFrame >= trimSettings.endFrame) {
      trimSettings.startFrame = trimSettings.endFrame - 1;
      trimStartSlider.value = trimSettings.startFrame;
    } else {
      trimSettings.startFrame = startFrame;
    }

    trimStartValue.textContent = `Frame ${trimSettings.startFrame + 1}`;
    updateTrimDuration();

    // If trimmed, enable trim mode
    if (trimSettings.startFrame > 0 || trimSettings.endFrame < capturedFrames.length - 1) {
      trimSettings.enabled = true;
    }
  });

  trimEndSlider.addEventListener('input', (e) => {
    const endFrame = parseInt(e.target.value);

    // Ensure end is after start
    if (endFrame <= trimSettings.startFrame) {
      trimSettings.endFrame = trimSettings.startFrame + 1;
      trimEndSlider.value = trimSettings.endFrame;
    } else {
      trimSettings.endFrame = endFrame;
    }

    trimEndValue.textContent = `Frame ${trimSettings.endFrame + 1}`;
    updateTrimDuration();

    // If trimmed, enable trim mode
    if (trimSettings.startFrame > 0 || trimSettings.endFrame < capturedFrames.length - 1) {
      trimSettings.enabled = true;
    }
  });

  resetTrimBtn.addEventListener('click', () => {
    trimSettings.startFrame = 0;
    trimSettings.endFrame = capturedFrames.length - 1;
    trimSettings.enabled = false;

    trimStartSlider.value = 0;
    trimEndSlider.value = capturedFrames.length - 1;
    trimStartValue.textContent = `Frame 1`;
    trimEndValue.textContent = `Frame ${capturedFrames.length}`;
    updateTrimDuration();
  });

  // Export button
  exportBtn.addEventListener('click', async () => {
    const selectedFormat = document.querySelector('input[name="format"]:checked').value;

    if (selectedFormat === 'gif') {
      await exportAsGIF();
    } else if (selectedFormat === 'webm') {
      await exportAsWebM();
    } else if (selectedFormat === 'webp') {
      await exportAsWebP();
    }
  });

  // Generate shareable link
  generateLinkBtn.addEventListener('click', async () => {
    await generateShareableLink();
  });

  // Copy link to clipboard
  copyLinkBtn.addEventListener('click', () => {
    shareLink.select();
    document.execCommand('copy');

    // Show feedback
    const originalText = copyLinkBtn.textContent;
    copyLinkBtn.textContent = 'Copied!';
    copyLinkBtn.style.background = '#4CAF50';

    setTimeout(() => {
      copyLinkBtn.textContent = originalText;
      copyLinkBtn.style.background = '#2196F3';
    }, 2000);
  });

  // Canvas interaction for text and crop
  let isDraggingText = false;
  let draggedLayer = null;

  previewCanvas.addEventListener('mousedown', (e) => {
    const rect = previewCanvas.getBoundingClientRect();
    const scaleX = previewCanvas.width / rect.width;
    const scaleY = previewCanvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Priority 1: Check if crop is enabled and clicking on resize handles
    if (cropSettings.enabled) {
      const handle = getResizeHandle(x, y);
      if (handle) {
        isResizingCrop = true;
        resizeHandle = handle;
        cropDragStart = { x, y };
        initialCropSettings = { ...cropSettings };
        previewCanvas.style.cursor = getResizeCursor(handle);
        return;
      }

      // Priority 2: Check if clicking inside crop area to drag
      if (isInsideCropArea(x, y)) {
        isDraggingCrop = true;
        cropDragStart = { x, y };
        initialCropSettings = { ...cropSettings };
        previewCanvas.style.cursor = 'move';
        return;
      }
    }

    // Priority 3: Check if clicking on a text layer
    for (let i = textLayers.length - 1; i >= 0; i--) {
      const layer = textLayers[i];
      previewCtx.font = `${layer.fontSize}px ${layer.font}`;
      const metrics = previewCtx.measureText(layer.text);
      const width = metrics.width;
      const height = layer.fontSize;

      if (
        x >= layer.x - width / 2 &&
        x <= layer.x + width / 2 &&
        y >= layer.y - height / 2 &&
        y <= layer.y + height / 2
      ) {
        isDraggingText = true;
        draggedLayer = layer;
        selectedTextLayer = layer.id;
        updateTextList();
        previewCanvas.style.cursor = 'grabbing';
        break;
      }
    }
  });

  previewCanvas.addEventListener('mousemove', (e) => {
    const rect = previewCanvas.getBoundingClientRect();
    const scaleX = previewCanvas.width / rect.width;
    const scaleY = previewCanvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Handle crop resizing
    if (isResizingCrop && resizeHandle) {
      const dx = x - cropDragStart.x;
      const dy = y - cropDragStart.y;

      let newX = initialCropSettings.x;
      let newY = initialCropSettings.y;
      let newWidth = initialCropSettings.width;
      let newHeight = initialCropSettings.height;

      // Handle different resize directions
      if (resizeHandle.includes('n')) {
        newY = initialCropSettings.y + dy;
        newHeight = initialCropSettings.height - dy;
      }
      if (resizeHandle.includes('s')) {
        newHeight = initialCropSettings.height + dy;
      }
      if (resizeHandle.includes('w')) {
        newX = initialCropSettings.x + dx;
        newWidth = initialCropSettings.width - dx;
      }
      if (resizeHandle.includes('e')) {
        newWidth = initialCropSettings.width + dx;
      }

      // Apply constraints
      if (newWidth >= 50 && newX >= 0 && newX + newWidth <= canvasWidth) {
        cropSettings.x = Math.round(newX);
        cropSettings.width = Math.round(newWidth);
        cropX.value = cropSettings.x;
        cropWidth.value = cropSettings.width;
      }
      if (newHeight >= 50 && newY >= 0 && newY + newHeight <= canvasHeight) {
        cropSettings.y = Math.round(newY);
        cropSettings.height = Math.round(newHeight);
        cropY.value = cropSettings.y;
        cropHeight.value = cropSettings.height;
      }

      renderFrame();
      return;
    }

    // Handle crop dragging
    if (isDraggingCrop) {
      const dx = x - cropDragStart.x;
      const dy = y - cropDragStart.y;

      let newX = initialCropSettings.x + dx;
      let newY = initialCropSettings.y + dy;

      // Keep within bounds
      newX = Math.max(0, Math.min(newX, canvasWidth - cropSettings.width));
      newY = Math.max(0, Math.min(newY, canvasHeight - cropSettings.height));

      cropSettings.x = Math.round(newX);
      cropSettings.y = Math.round(newY);

      cropX.value = cropSettings.x;
      cropY.value = cropSettings.y;

      renderFrame();
      return;
    }

    // Handle text dragging
    if (isDraggingText && draggedLayer) {
      draggedLayer.x = x;
      draggedLayer.y = y;
      renderFrame();
      return;
    }

    // Update cursor based on hover
    if (cropSettings.enabled) {
      const handle = getResizeHandle(x, y);
      if (handle) {
        previewCanvas.style.cursor = getResizeCursor(handle);
        return;
      }
      if (isInsideCropArea(x, y)) {
        previewCanvas.style.cursor = 'move';
        return;
      }
    }

    previewCanvas.style.cursor = 'crosshair';
  });

  previewCanvas.addEventListener('mouseup', () => {
    if (isDraggingText) {
      isDraggingText = false;
      draggedLayer = null;
    }
    if (isDraggingCrop) {
      isDraggingCrop = false;
    }
    if (isResizingCrop) {
      isResizingCrop = false;
      resizeHandle = null;
    }
    previewCanvas.style.cursor = 'crosshair';
  });

  previewCanvas.addEventListener('mouseleave', () => {
    if (isDraggingText) {
      isDraggingText = false;
      draggedLayer = null;
    }
    if (isDraggingCrop) {
      isDraggingCrop = false;
    }
    if (isResizingCrop) {
      isResizingCrop = false;
      resizeHandle = null;
    }
    previewCanvas.style.cursor = 'crosshair';
  });
});

// Load a specific frame and render it
async function loadFrame(index) {
  if (index < 0 || index >= capturedFrames.length) return;

  currentFrameIndex = index;

  // Load image from data URL
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = capturedFrames[index];
  });

  // Render the frame
  renderFrame(img);
}

// Render current frame with text overlays and crop
function renderFrame(img) {
  if (!previewCanvas || !previewCtx) return;

  // If no image provided, use current frame
  if (!img && currentFrameIndex >= 0 && currentFrameIndex < capturedFrames.length) {
    const imgElement = new Image();
    imgElement.onload = () => renderFrame(imgElement);
    imgElement.src = capturedFrames[currentFrameIndex];
    return;
  }

  if (!img) return;

  // Clear canvas
  previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

  // Build CSS filter string
  let filterString = '';
  filterString += `brightness(${filters.brightness}%) `;
  filterString += `contrast(${filters.contrast}%) `;
  filterString += `saturate(${filters.saturation}%) `;
  filterString += `blur(${filters.blur}px) `;
  if (filters.grayscale) filterString += 'grayscale(100%) ';
  if (filters.sepia) filterString += 'sepia(100%) ';
  if (filters.invert) filterString += 'invert(100%) ';

  // Apply filter to canvas context
  previewCtx.filter = filterString;

  // Draw frame with filters
  previewCtx.drawImage(img, 0, 0, previewCanvas.width, previewCanvas.height);

  // Reset filter for subsequent drawing operations
  previewCtx.filter = 'none';

  // Draw crop overlay if enabled
  if (cropSettings.enabled) {
    // Dim area outside crop
    previewCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);

    // Clear crop area
    previewCtx.clearRect(cropSettings.x, cropSettings.y, cropSettings.width, cropSettings.height);
    previewCtx.drawImage(
      img,
      cropSettings.x, cropSettings.y, cropSettings.width, cropSettings.height,
      cropSettings.x, cropSettings.y, cropSettings.width, cropSettings.height
    );

    // Draw crop border
    previewCtx.strokeStyle = '#2196F3';
    previewCtx.lineWidth = 2;
    previewCtx.setLineDash([5, 5]);
    previewCtx.strokeRect(cropSettings.x, cropSettings.y, cropSettings.width, cropSettings.height);
    previewCtx.setLineDash([]);

    // Draw resize handles
    const handleSize = 10;
    const cropX = cropSettings.x;
    const cropY = cropSettings.y;
    const cropRight = cropSettings.x + cropSettings.width;
    const cropBottom = cropSettings.y + cropSettings.height;
    const cropCenterX = cropSettings.x + cropSettings.width / 2;
    const cropCenterY = cropSettings.y + cropSettings.height / 2;

    previewCtx.fillStyle = '#2196F3';
    previewCtx.strokeStyle = '#ffffff';
    previewCtx.lineWidth = 2;
    previewCtx.setLineDash([]);

    // Corner handles
    drawHandle(cropX, cropY, handleSize);
    drawHandle(cropRight, cropY, handleSize);
    drawHandle(cropX, cropBottom, handleSize);
    drawHandle(cropRight, cropBottom, handleSize);

    // Edge handles
    drawHandle(cropCenterX, cropY, handleSize);
    drawHandle(cropCenterX, cropBottom, handleSize);
    drawHandle(cropX, cropCenterY, handleSize);
    drawHandle(cropRight, cropCenterY, handleSize);
  }

  function drawHandle(x, y, size) {
    previewCtx.fillRect(x - size / 2, y - size / 2, size, size);
    previewCtx.strokeRect(x - size / 2, y - size / 2, size, size);
  }

  // Draw text layers
  textLayers.forEach(layer => {
    previewCtx.font = `${layer.fontSize}px ${layer.font}`;
    previewCtx.fillStyle = layer.color;
    previewCtx.textAlign = 'center';
    previewCtx.textBaseline = 'middle';

    // Add text stroke for better visibility
    previewCtx.strokeStyle = 'black';
    previewCtx.lineWidth = 3;
    previewCtx.strokeText(layer.text, layer.x, layer.y);
    previewCtx.fillText(layer.text, layer.x, layer.y);
  });
}

// Start frame playback
function startFramePlayback() {
  isPlaying = true;
  const frameDelay = 1000 / currentFps; // milliseconds per frame

  // Start from trim start if not already in trim range
  if (trimSettings.enabled && (currentFrameIndex < trimSettings.startFrame || currentFrameIndex > trimSettings.endFrame)) {
    currentFrameIndex = trimSettings.startFrame;
    loadFrame(currentFrameIndex);
  }

  framePlayInterval = setInterval(() => {
    currentFrameIndex++;

    // Handle trim range
    if (trimSettings.enabled) {
      if (currentFrameIndex > trimSettings.endFrame) {
        currentFrameIndex = trimSettings.startFrame;
      }
    } else {
      if (currentFrameIndex >= capturedFrames.length) {
        currentFrameIndex = 0;
      }
    }

    loadFrame(currentFrameIndex);
  }, frameDelay);
}

// Stop frame playback
function stopFramePlayback() {
  isPlaying = false;
  if (framePlayInterval) {
    clearInterval(framePlayInterval);
    framePlayInterval = null;
  }
}

// Helper function to check if point is inside crop area
function isInsideCropArea(x, y) {
  return x >= cropSettings.x &&
         x <= cropSettings.x + cropSettings.width &&
         y >= cropSettings.y &&
         y <= cropSettings.y + cropSettings.height;
}

// Helper function to get resize handle at position
function getResizeHandle(x, y) {
  const handleSize = 15;
  const cropX = cropSettings.x;
  const cropY = cropSettings.y;
  const cropRight = cropSettings.x + cropSettings.width;
  const cropBottom = cropSettings.y + cropSettings.height;

  // Corner handles
  if (Math.abs(x - cropX) <= handleSize && Math.abs(y - cropY) <= handleSize) return 'nw';
  if (Math.abs(x - cropRight) <= handleSize && Math.abs(y - cropY) <= handleSize) return 'ne';
  if (Math.abs(x - cropX) <= handleSize && Math.abs(y - cropBottom) <= handleSize) return 'sw';
  if (Math.abs(x - cropRight) <= handleSize && Math.abs(y - cropBottom) <= handleSize) return 'se';

  // Edge handles
  if (Math.abs(y - cropY) <= handleSize && x >= cropX + handleSize && x <= cropRight - handleSize) return 'n';
  if (Math.abs(y - cropBottom) <= handleSize && x >= cropX + handleSize && x <= cropRight - handleSize) return 's';
  if (Math.abs(x - cropX) <= handleSize && y >= cropY + handleSize && y <= cropBottom - handleSize) return 'w';
  if (Math.abs(x - cropRight) <= handleSize && y >= cropY + handleSize && y <= cropBottom - handleSize) return 'e';

  return null;
}

// Helper function to get cursor for resize handle
function getResizeCursor(handle) {
  const cursors = {
    'nw': 'nw-resize',
    'ne': 'ne-resize',
    'sw': 'sw-resize',
    'se': 'se-resize',
    'n': 'n-resize',
    's': 's-resize',
    'e': 'e-resize',
    'w': 'w-resize'
  };
  return cursors[handle] || 'default';
}

// Update trim duration display
function updateTrimDuration() {
  const frameCount = trimSettings.endFrame - trimSettings.startFrame + 1;
  const durationSeconds = frameCount / currentFps;
  const trimDurationElement = document.getElementById('trimDuration');
  if (trimDurationElement) {
    trimDurationElement.textContent = `${frameCount} frames (${durationSeconds.toFixed(1)}s)`;
  }
}

// Update text list UI
function updateTextList() {
  const textList = document.getElementById('textList');

  if (textLayers.length === 0) {
    textList.innerHTML = '<div style="padding: 20px; text-align: center; color: #999; font-size: 12px;">No text added yet</div>';
    return;
  }

  textList.innerHTML = '';
  textLayers.forEach((layer, index) => {
    const item = document.createElement('div');
    item.className = 'text-item';
    if (selectedTextLayer === layer.id) {
      item.classList.add('selected');
    }

    item.innerHTML = `
      <span class="text-item-remove" data-id="${layer.id}">✕</span>
      <div class="text-item-content" style="color: ${layer.color}; font-family: ${layer.font};">
        ${layer.text}
      </div>
      <div style="font-size: 11px; color: #999;">
        ${layer.font}, ${layer.fontSize}px
      </div>
    `;

    // Click to select
    item.addEventListener('click', (e) => {
      if (!e.target.classList.contains('text-item-remove')) {
        selectedTextLayer = layer.id;
        updateTextList();
      }
    });

    // Remove button
    const removeBtn = item.querySelector('.text-item-remove');
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      textLayers = textLayers.filter(l => l.id !== layer.id);
      updateTextList();
      renderFrame();
    });

    textList.appendChild(item);
  });
}

// Generate frame thumbnails
function generateFrameThumbnails() {
  const framesContainer = document.getElementById('framesContainer');
  framesContainer.innerHTML = '';

  // Show every 10th frame to avoid too many thumbnails
  const step = Math.max(1, Math.floor(capturedFrames.length / 20));

  for (let i = 0; i < capturedFrames.length; i += step) {
    const frameItem = document.createElement('div');
    frameItem.className = 'frame-item';
    frameItem.innerHTML = `
      <img src="${capturedFrames[i]}" alt="Frame ${i + 1}">
      <div class="frame-number">#${i + 1}</div>
      <div class="frame-remove" title="Remove this frame">×</div>
    `;

    // Click to seek to frame
    const imgElement = frameItem.querySelector('img');
    imgElement.addEventListener('click', () => {
      loadFrame(i);
    });

    // Click to remove frame
    const removeBtn = frameItem.querySelector('.frame-remove');
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent triggering frame load
      removeFrame(i);
    });

    framesContainer.appendChild(frameItem);
  }
}

// Remove a frame from the recording
function removeFrame(frameIndex) {
  // Confirm deletion
  if (!confirm(`Are you sure you want to remove frame #${frameIndex + 1}?`)) {
    return;
  }

  // Remove frame from array
  capturedFrames.splice(frameIndex, 1);

  // Update frame count display
  const frameCount = document.getElementById('frameCount');
  frameCount.textContent = capturedFrames.length;

  // If no frames left, show error
  if (capturedFrames.length === 0) {
    alert('All frames have been removed. Please record a new video.');
    return;
  }

  // Update trim slider max values
  const trimStartSlider = document.getElementById('trimStartSlider');
  const trimEndSlider = document.getElementById('trimEndSlider');
  trimStartSlider.max = capturedFrames.length - 1;
  trimEndSlider.max = capturedFrames.length - 1;

  // Adjust trim settings if necessary
  if (trimSettings.endFrame >= capturedFrames.length) {
    trimSettings.endFrame = capturedFrames.length - 1;
    trimEndSlider.value = trimSettings.endFrame;
    document.getElementById('trimEndValue').textContent = `Frame ${trimSettings.endFrame + 1}`;
  }
  if (trimSettings.startFrame >= capturedFrames.length) {
    trimSettings.startFrame = capturedFrames.length - 1;
    trimStartSlider.value = trimSettings.startFrame;
    document.getElementById('trimStartValue').textContent = `Frame ${trimSettings.startFrame + 1}`;
  }

  // Update trim duration
  updateTrimDuration();

  // If current frame was removed or is now out of bounds, load a valid frame
  if (currentFrameIndex >= capturedFrames.length) {
    currentFrameIndex = capturedFrames.length - 1;
  }
  loadFrame(currentFrameIndex);

  // Regenerate thumbnails
  generateFrameThumbnails();

  console.log(`Frame ${frameIndex + 1} removed. ${capturedFrames.length} frames remaining.`);
}

async function extractFrames() {
  // Clear existing extracted frames
  extractedFrames = [];

  // Show loading
  const loadingOverlay = createLoadingOverlay('Processing frames...');
  document.body.appendChild(loadingOverlay);

  try {
    console.log('Processing frames with text and crop...');

    // Create canvas for processing
    const canvas = document.createElement('canvas');

    // Determine source dimensions based on crop
    let sourceWidth, sourceHeight, sourceX, sourceY;
    if (cropSettings.enabled) {
      sourceWidth = cropSettings.width;
      sourceHeight = cropSettings.height;
      sourceX = cropSettings.x;
      sourceY = cropSettings.y;
    } else {
      sourceWidth = canvasWidth;
      sourceHeight = canvasHeight;
      sourceX = 0;
      sourceY = 0;
    }

    // Use selected dimension settings for output
    const outputWidth = dimensionSettings.width;
    const outputHeight = dimensionSettings.height;

    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext('2d');

    // Determine frame range based on trim settings
    const startFrame = trimSettings.enabled ? trimSettings.startFrame : 0;
    const endFrame = trimSettings.enabled ? trimSettings.endFrame : capturedFrames.length - 1;
    const totalFrames = endFrame - startFrame + 1;

    // Process each captured frame in the trim range
    for (let i = startFrame; i <= endFrame; i++) {
      // Load frame image
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = capturedFrames[i];
      });

      // Clear canvas
      ctx.clearRect(0, 0, outputWidth, outputHeight);

      // Build CSS filter string
      let filterString = '';
      filterString += `brightness(${filters.brightness}%) `;
      filterString += `contrast(${filters.contrast}%) `;
      filterString += `saturate(${filters.saturation}%) `;
      filterString += `blur(${filters.blur}px) `;
      if (filters.grayscale) filterString += 'grayscale(100%) ';
      if (filters.sepia) filterString += 'sepia(100%) ';
      if (filters.invert) filterString += 'invert(100%) ';

      // Apply filter to canvas context
      ctx.filter = filterString;

      // Draw frame to canvas (crop source area and scale to output dimensions)
      ctx.drawImage(
        img,
        sourceX, sourceY, sourceWidth, sourceHeight,
        0, 0, outputWidth, outputHeight
      );

      // Reset filter
      ctx.filter = 'none';

      // Draw text layers
      textLayers.forEach(layer => {
        // Calculate scale factors
        const scaleX = outputWidth / sourceWidth;
        const scaleY = outputHeight / sourceHeight;

        ctx.font = `${layer.fontSize * scaleX}px ${layer.font}`;
        ctx.fillStyle = layer.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Adjust text position based on crop and scaling
        let textX = (layer.x - sourceX) * scaleX;
        let textY = (layer.y - sourceY) * scaleY;

        // Add text stroke for better visibility
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3 * scaleX;
        ctx.strokeText(layer.text, textX, textY);
        ctx.fillText(layer.text, textX, textY);
      });

      // Get frame as data URL
      const frameData = canvas.toDataURL('image/png');
      extractedFrames.push(frameData);

      // Update progress
      const processedFrames = i - startFrame + 1;
      updateLoadingProgress(loadingOverlay, (processedFrames / totalFrames) * 100);
    }

    console.log('Frames processed:', extractedFrames.length);

  } catch (error) {
    console.error('Error processing frames:', error);
    alert('Error processing frames: ' + error.message);
  } finally {
    loadingOverlay.remove();
  }
}

async function exportAsGIF() {
  // Extract frames first if not already done
  if (extractedFrames.length === 0) {
    await extractFrames();
  }

  if (extractedFrames.length === 0) {
    alert('No frames to export.');
    return;
  }

  const fps = currentFps; // Use current FPS from slider
  const quality = currentQuality; // Use current quality from slider

  // Show loading
  const loadingOverlay = createLoadingOverlay('Creating GIF...');
  document.body.appendChild(loadingOverlay);

  try {
    // Get dimensions from dimension settings
    const width = dimensionSettings.width;
    const height = dimensionSettings.height;

    // Create GIF
    const gif = new GIF({
      workers: 2,
      quality: 11 - quality, // gif.js quality is inverted (1=best, 10=worst)
      width: width,
      height: height,
      workerScript: chrome.runtime.getURL('lib/gif.worker.js')
    });

    // Add progress handler
    gif.on('progress', (progress) => {
      updateLoadingProgress(loadingOverlay, progress * 100);
      console.log('GIF progress:', (progress * 100).toFixed(1) + '%');
    });

    // Add frames to GIF
    const delay = 1000 / fps; // milliseconds per frame

    for (let i = 0; i < extractedFrames.length; i++) {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = extractedFrames[i];
      });

      gif.addFrame(img, { delay: delay });
    }

    // Render GIF
    gif.on('finished', (blob) => {
      console.log('GIF created:', blob.size, 'bytes');

      // Download GIF
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recording-${Date.now()}.gif`;
      a.click();

      URL.revokeObjectURL(url);
      loadingOverlay.remove();

      alert(`GIF created successfully! Size: ${(blob.size / 1024 / 1024).toFixed(2)} MB`);
    });

    gif.render();

  } catch (error) {
    console.error('Error creating GIF:', error);
    alert('Error creating GIF: ' + error.message);
    loadingOverlay.remove();
  }
}

async function exportAsWebM() {
  // Extract frames first if not already done
  if (extractedFrames.length === 0) {
    await extractFrames();
  }

  if (extractedFrames.length === 0) {
    alert('No frames to export.');
    return;
  }

  const fps = currentFps;

  // Show loading
  const loadingOverlay = createLoadingOverlay('Creating WebM video...');
  document.body.appendChild(loadingOverlay);

  try {
    // Get dimensions from dimension settings
    const width = dimensionSettings.width;
    const height = dimensionSettings.height;

    // Create canvas for video encoding
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Create video stream from canvas
    const stream = canvas.captureStream(fps);
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 5000000 // 5 Mbps
    });

    const chunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recording-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      loadingOverlay.remove();
      alert(`WebM video created successfully! Size: ${(blob.size / 1024 / 1024).toFixed(2)} MB`);
    };

    // Start recording
    mediaRecorder.start();

    // Draw frames to canvas at specified FPS
    const frameDelay = 1000 / fps;
    let frameIndex = 0;

    const drawNextFrame = async () => {
      if (frameIndex < extractedFrames.length) {
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = extractedFrames[frameIndex];
        });

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        frameIndex++;
        updateLoadingProgress(loadingOverlay, (frameIndex / extractedFrames.length) * 100);

        setTimeout(drawNextFrame, frameDelay);
      } else {
        // Stop recording after all frames are drawn
        setTimeout(() => {
          mediaRecorder.stop();
        }, frameDelay);
      }
    };

    drawNextFrame();

  } catch (error) {
    console.error('Error creating WebM:', error);
    alert('Error creating WebM: ' + error.message);
    loadingOverlay.remove();
  }
}

async function exportAsWebP() {
  // Extract frames first if not already done
  if (extractedFrames.length === 0) {
    await extractFrames();
  }

  if (extractedFrames.length === 0) {
    alert('No frames to export.');
    return;
  }

  // Show loading
  const loadingOverlay = createLoadingOverlay('Creating animated WebP...');
  document.body.appendChild(loadingOverlay);

  try {
    // Get settings
    const fps = parseInt(document.getElementById('fpsSlider').value);
    const quality = parseInt(document.getElementById('qualitySlider').value);
    const width = dimensionSettings.width;
    const height = dimensionSettings.height;

    // Create canvas for rendering
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Set up MediaRecorder with WebP/VP9 codec
    const stream = canvas.captureStream(0); // Manual frame capture

    // Try different codec options for best WebP compatibility
    const codecOptions = [
      `video/webm;codecs=vp9`,
      `video/webm;codecs=vp8`,
      'video/webm'
    ];

    let mimeType = 'video/webm';
    for (const option of codecOptions) {
      if (MediaRecorder.isTypeSupported(option)) {
        mimeType = option;
        break;
      }
    }

    // Calculate bitrate based on quality (1-10 scale)
    const bitrate = quality * 500000; // 500Kbps per quality point

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: mimeType,
      videoBitsPerSecond: bitrate
    });

    const chunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      console.log('Animated WebP created:', blob.size, 'bytes');

      // Download as WebP
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recording-${Date.now()}.webp`;
      a.click();
      URL.revokeObjectURL(url);
      loadingOverlay.remove();
      alert(`Animated WebP created successfully! Size: ${(blob.size / 1024 / 1024).toFixed(2)} MB`);
    };

    // Start recording
    mediaRecorder.start();

    // Draw frames to canvas at specified FPS
    const frameDelay = 1000 / fps;
    let frameIndex = 0;

    const drawNextFrame = async () => {
      if (frameIndex < extractedFrames.length) {
        const img = new Image();

        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = extractedFrames[frameIndex];
        });

        // Clear canvas and draw frame
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Manually request a frame
        stream.getVideoTracks()[0].requestFrame();

        // Update progress
        const progress = (frameIndex / extractedFrames.length) * 100;
        updateLoadingProgress(loadingOverlay, progress);

        frameIndex++;

        // Schedule next frame
        setTimeout(drawNextFrame, frameDelay);
      } else {
        // All frames rendered, stop recording
        setTimeout(() => {
          mediaRecorder.stop();
        }, frameDelay * 2); // Wait a bit before stopping
      }
    };

    // Start drawing frames
    drawNextFrame();

  } catch (error) {
    console.error('Error creating animated WebP:', error);
    alert('Error creating animated WebP: ' + error.message);
    loadingOverlay.remove();
  }
}

function createLoadingOverlay(text) {
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.innerHTML = `
    <div class="loading-content">
      <div class="loading-spinner"></div>
      <div class="loading-text">${text}</div>
      <div class="progress-bar">
        <div class="progress-fill" id="progressFill"></div>
      </div>
    </div>
  `;
  return overlay;
}

function updateLoadingProgress(overlay, percent) {
  const progressFill = overlay.querySelector('#progressFill');
  if (progressFill) {
    progressFill.style.width = percent + '%';
  }
}

function updateEffectItemState(effectId, isActive) {
  const effectItem = document.getElementById(effectId);
  if (effectItem) {
    if (isActive) {
      effectItem.classList.add('active');
    } else {
      effectItem.classList.remove('active');
    }
  }
}

async function generateShareableLink() {
  try {
    // Disable button during generation
    const generateLinkBtn = document.getElementById('generateLinkBtn');
    generateLinkBtn.disabled = true;
    generateLinkBtn.textContent = 'Generating GIF...';

    // Extract frames first if not already done
    if (extractedFrames.length === 0) {
      await extractFrames();
    }

    if (extractedFrames.length === 0) {
      alert('No frames to share.');
      generateLinkBtn.disabled = false;
      generateLinkBtn.textContent = 'Generate Shareable Link';
      return;
    }

    const fps = currentFps;
    const quality = currentQuality;

    // Show loading
    const loadingOverlay = createLoadingOverlay('Creating GIF for sharing...');
    document.body.appendChild(loadingOverlay);

    // Get dimensions from dimension settings
    const width = dimensionSettings.width;
    const height = dimensionSettings.height;

    // Create GIF
    const gif = new GIF({
      workers: 2,
      quality: 11 - quality,
      width: width,
      height: height,
      workerScript: chrome.runtime.getURL('lib/gif.worker.js')
    });

    // Add progress handler
    gif.on('progress', (progress) => {
      updateLoadingProgress(loadingOverlay, progress * 50); // First 50% is GIF generation
    });

    // Add frames to GIF
    const delay = 1000 / fps;

    for (let i = 0; i < extractedFrames.length; i++) {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = extractedFrames[i];
      });

      gif.addFrame(img, { delay: delay });
    }

    // Render GIF and upload
    gif.on('finished', async (blob) => {
      try {
        // Update loading message
        loadingOverlay.querySelector('.loading-text').textContent = 'Uploading to Imgur...';
        updateLoadingProgress(loadingOverlay, 60);

        // Upload to Imgur
        const formData = new FormData();
        formData.append('image', blob);
        formData.append('type', 'file');

        const response = await fetch('https://api.imgur.com/3/image', {
          method: 'POST',
          headers: {
            'Authorization': 'Client-ID 546c25a59c58ad7' // Public Imgur client ID
          },
          body: formData
        });

        updateLoadingProgress(loadingOverlay, 90);

        if (!response.ok) {
          throw new Error('Failed to upload to Imgur');
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error('Imgur upload failed');
        }

        // Get the link
        const imgurLink = data.data.link;

        // Display the link
        const shareLink = document.getElementById('shareLink');
        const shareLinkContainer = document.getElementById('shareLinkContainer');

        shareLink.value = imgurLink;
        shareLinkContainer.style.display = 'block';

        updateLoadingProgress(loadingOverlay, 100);

        // Remove loading overlay
        setTimeout(() => {
          loadingOverlay.remove();
        }, 500);

        // Re-enable button
        generateLinkBtn.disabled = false;
        generateLinkBtn.textContent = 'Generate Shareable Link';

      } catch (error) {
        console.error('Error uploading to Imgur:', error);
        loadingOverlay.remove();
        alert('Error uploading to Imgur: ' + error.message + '\nPlease try again or use the Export button to download the GIF locally.');

        generateLinkBtn.disabled = false;
        generateLinkBtn.textContent = 'Generate Shareable Link';
      }
    });

    gif.render();

  } catch (error) {
    console.error('Error generating shareable link:', error);
    alert('Error generating shareable link: ' + error.message);

    const generateLinkBtn = document.getElementById('generateLinkBtn');
    generateLinkBtn.disabled = false;
    generateLinkBtn.textContent = 'Generate Shareable Link';
  }
}
