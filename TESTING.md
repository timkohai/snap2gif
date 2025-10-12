# Testing Guide for GIF Maker Extension

Complete testing checklist to ensure all features work correctly.

## Pre-Installation Testing

### ✓ File Structure Verification

```bash
# Run from the gifmaker directory
ls -R
```

Expected output should include:
- `manifest.json`
- `popup/` directory with HTML, CSS, JS
- `content/` directory with selector files
- `editor/` directory with editor files
- `background/` directory with service worker
- `lib/` directory with gif.js files
- `utils/` directory with utilities
- `icons/` directory (may be empty initially)

### ✓ Manifest Validation

1. Open `manifest.json`
2. Verify it's valid JSON (no syntax errors)
3. Check manifest_version is 3
4. Verify all file paths exist

## Installation Testing

### Test 1: Load Extension

**Steps:**
1. Open `chrome://extensions/`
2. Enable Developer mode
3. Click "Load unpacked"
4. Select gifmaker folder

**Expected:**
- ✅ Extension loads without errors
- ✅ Extension appears in list
- ✅ Icon appears in toolbar (or default icon if custom icons not generated)

**If Failed:**
- Check console for errors
- Verify manifest.json syntax
- Ensure all required files exist

### Test 2: Icon Generation (Optional)

**Steps:**
1. Open `icons/create-icons.html` in Chrome
2. Icons should display on page
3. Click "Generate & Download Icons"
4. Move icons to `icons/` folder
5. Reload extension

**Expected:**
- ✅ Icons download successfully
- ✅ Custom icons appear after reload

## Popup Testing

### Test 3: Popup Opens

**Steps:**
1. Click extension icon in toolbar

**Expected:**
- ✅ Popup window opens
- ✅ Shows "GIF Maker" title
- ✅ Two buttons visible: "Select Area" and "Full Screen"
- ✅ No console errors

**Check DevTools:**
- Right-click extension icon → Inspect popup
- Console should be clear of errors

### Test 4: UI Responsiveness

**Steps:**
1. Open popup
2. Hover over buttons
3. Observe styling changes

**Expected:**
- ✅ Buttons highlight on hover
- ✅ Gradient background displays correctly
- ✅ Text is readable
- ✅ Layout is clean and organized

## Recording Testing

### Test 5: Select Area Mode

**Steps:**
1. Navigate to any webpage (e.g., google.com)
2. Click extension icon
3. Click "Select Area"

**Expected:**
- ✅ Popup closes
- ✅ Dark overlay appears on page
- ✅ Cursor changes to crosshair
- ✅ Control panel appears at bottom

**Steps (continued):**
4. Click and drag to select an area
5. Observe the selection box

**Expected:**
- ✅ Selection box appears with blue border
- ✅ Dimensions display (e.g., "320 × 240")
- ✅ "Record Selected Area" button enables
- ✅ Button shows dimensions

**Steps (continued):**
6. Click "Record Selected Area"

**Expected:**
- ✅ Overlay disappears
- ✅ Recording state activates

**Alternative:**
7. Click "Cancel" instead

**Expected:**
- ✅ Overlay disappears
- ✅ Selection is cleared
- ✅ Returns to normal page

### Test 6: Full Screen Mode

**Steps:**
1. Click extension icon
2. Click "Full Screen"

**Expected:**
- ✅ Browser screen sharing prompt appears
- ✅ Options to share: entire screen, window, or tab
- ✅ Can select what to share

**Steps (continued):**
3. Select a screen/window/tab
4. Click "Share"

**Expected:**
- ✅ Popup shows recording state
- ✅ Timer starts (00:00, 00:01, etc.)
- ✅ Red recording indicator appears
- ✅ "Stop Recording" button visible

### Test 7: Recording Timer

**Steps:**
1. Start recording (any mode)
2. Wait 10 seconds
3. Observe timer

**Expected:**
- ✅ Timer counts up correctly
- ✅ Format is MM:SS (e.g., 00:10)
- ✅ Updates every second
- ✅ Recording indicator pulses

### Test 8: Stop Recording

**Steps:**
1. Start recording
2. Wait 5 seconds
3. Click "Stop Recording"

**Expected:**
- ✅ Recording stops
- ✅ "Processing recording..." state shows
- ✅ Spinner animation appears
- ✅ Editor opens in new tab after processing

## Editor Testing

### Test 9: Editor Loads

**Expected (after stopping recording):**
- ✅ New tab opens with editor
- ✅ Video player visible
- ✅ Timeline controls visible
- ✅ Settings panel on right side
- ✅ No console errors

**Check:**
- Open DevTools (F12)
- Look for any JavaScript errors

### Test 10: Video Preview

**Note:** Current implementation shows a demo video.

**Expected:**
- ✅ Video appears in player
- ✅ Can play/pause video
- ✅ Video has valid duration
- ✅ Video dimensions display correctly

### Test 11: Timeline Controls

**Steps:**
1. Wait for video to load
2. Drag timeline slider

**Expected:**
- ✅ Slider moves smoothly
- ✅ Video scrubs to new position
- ✅ Duration display updates (e.g., "0:02 / 0:05")

**Steps:**
3. Play video
4. Observe timeline

**Expected:**
- ✅ Slider follows playback
- ✅ Current time updates

**Steps:**
5. Click "Set Start" at 1 second
6. Click "Set End" at 3 seconds
7. Click "Reset Trim"

**Expected:**
- ✅ Buttons respond to clicks
- ✅ Console shows trim points
- ✅ Reset clears trim points

### Test 12: Dimension Controls

**Steps:**
1. Check current width/height values
2. Change width to 400
3. Observe height (if aspect ratio locked)

**Expected:**
- ✅ Height auto-calculates (maintains ratio)
- ✅ Values update correctly

**Steps:**
4. Uncheck "Lock aspect ratio"
5. Change width to 500
6. Change height to 300

**Expected:**
- ✅ Width and height change independently
- ✅ Checkbox state works correctly

### Test 13: Format Selection

**Steps:**
1. Select "GIF" format (default)
2. Observe settings panel

**Expected:**
- ✅ Frame Rate slider visible
- ✅ Quality slider visible

**Steps:**
3. Select "WebP" format

**Expected:**
- ✅ Frame Rate slider visible
- ✅ Quality slider hidden

**Steps:**
4. Select "WebM" format

**Expected:**
- ✅ Both sliders hidden
- ✅ Format description shows "Video format"

### Test 14: Frame Rate Slider

**Steps:**
1. Select GIF or WebP format
2. Move frame rate slider

**Expected:**
- ✅ FPS value updates (5-30)
- ✅ Display shows current value

### Test 15: Quality Slider (GIF only)

**Steps:**
1. Select GIF format
2. Move quality slider

**Expected:**
- ✅ Quality label updates (Lowest/Low/Medium/High/Best)
- ✅ Slider moves smoothly

## Export Testing

### Test 16: Export GIF

**Steps:**
1. Select GIF format
2. Set width to 320, height to 240
3. Set FPS to 10
4. Set quality to medium
5. Click "Export & Download"

**Expected:**
- ✅ Export progress panel appears
- ✅ Progress text shows "Converting to GIF..."
- ✅ Progress bar fills
- ✅ File download initiates
- ✅ "Export complete!" message appears

**Verify:**
- Check downloads folder
- File named like `recording-[timestamp].gif`
- File can be opened and plays

### Test 17: Export WebP

**Steps:**
1. Select WebP format
2. Click "Export & Download"

**Expected:**
- ✅ Progress shows "Converting to WebP..."
- ✅ File downloads as `.webp`
- ✅ File can be opened in Chrome

### Test 18: Export WebM

**Steps:**
1. Select WebM format
2. Click "Export & Download"

**Expected:**
- ✅ Progress shows "Preparing WebM..."
- ✅ File downloads as `.webm`
- ✅ File can be opened in video player

### Test 19: Export with Custom Settings

**Steps:**
1. Select GIF format
2. Set width: 800, height: 600
3. Set FPS: 5
4. Set quality: Best
5. Export

**Expected:**
- ✅ Export completes successfully
- ✅ Resulting GIF is approximately 800×600
- ✅ Animation is slower (5 fps)
- ✅ File size is larger (best quality)

### Test 20: Cloud Upload Button

**Steps:**
1. Check "Prepare for Cloud" button

**Expected:**
- ✅ Button is disabled (not yet implemented)
- ✅ Button styling indicates disabled state

## Edge Cases & Error Handling

### Test 21: Very Small Selection

**Steps:**
1. Click "Select Area"
2. Make a tiny selection (< 50×50 pixels)
3. Release mouse

**Expected:**
- ✅ Selection is rejected
- ✅ Selection box disappears
- ✅ "Record" button stays disabled

### Test 22: Cancel Selection

**Steps:**
1. Click "Select Area"
2. Make a selection
3. Click "Cancel"

**Expected:**
- ✅ Overlay disappears
- ✅ Selection is cleared
- ✅ Returns to normal page

### Test 23: Deny Screen Sharing

**Steps:**
1. Click "Full Screen"
2. Click "Cancel" on browser prompt

**Expected:**
- ✅ Recording doesn't start
- ✅ No errors shown
- ✅ Popup returns to idle state

### Test 24: Close Popup During Recording

**Steps:**
1. Start recording
2. Close popup
3. Reopen popup

**Expected:**
- ✅ Popup shows recording state
- ✅ Timer continues
- ✅ Can stop recording

### Test 25: Close Editor Without Exporting

**Steps:**
1. Open editor
2. Click close button (×)

**Expected:**
- ✅ Tab closes
- ✅ No errors

### Test 26: Export Multiple Times

**Steps:**
1. Export a file
2. Wait for completion
3. Change settings
4. Export again

**Expected:**
- ✅ Second export works
- ✅ Both files download
- ✅ Files have different timestamps

## Performance Testing

### Test 27: Memory Usage

**Steps:**
1. Open Chrome Task Manager (Shift+Esc)
2. Find GIF Maker extension
3. Record for 10 seconds
4. Export as GIF
5. Monitor memory usage

**Expected:**
- ✅ Memory usage is reasonable (< 200MB)
- ✅ Memory is released after export
- ✅ No memory leaks

### Test 28: Long Recording

**Steps:**
1. Record for 30 seconds
2. Export as WebM

**Expected:**
- ✅ Recording completes
- ✅ Export works
- ✅ File size is reasonable

**Note:** Very long recordings may cause issues. 30 seconds is the recommended maximum.

## Browser Compatibility

### Test 29: Chrome Version

**Steps:**
1. Check Chrome version (chrome://version/)
2. Ensure version 88 or higher

**Expected:**
- ✅ Extension works on Chrome 88+
- ✅ All features functional

### Test 30: Edge Browser (Optional)

**Steps:**
1. Install extension in Edge
2. Test basic functionality

**Expected:**
- ✅ Extension loads
- ✅ Basic features work

## Regression Testing

Run this quick test after making changes:

**Quick Smoke Test (5 minutes):**
1. [ ] Extension loads without errors
2. [ ] Popup opens
3. [ ] Select Area mode works
4. [ ] Recording starts
5. [ ] Recording stops
6. [ ] Editor opens
7. [ ] GIF export works
8. [ ] File downloads

## Test Results Template

```markdown
## Test Session: [Date]

**Tester:** [Name]
**Chrome Version:** [Version]
**OS:** [Operating System]

### Results:

- Installation: ✅ / ❌
- Popup: ✅ / ❌
- Recording: ✅ / ❌
- Editor: ✅ / ❌
- Export: ✅ / ❌

### Issues Found:

1. [Description]
2. [Description]

### Notes:

[Any additional observations]
```

## Automated Testing (Future)

For production deployment, consider adding:

- Unit tests (Jest)
- Integration tests (Puppeteer)
- E2E tests (Playwright)
- Performance tests
- Accessibility tests

## Reporting Issues

When reporting bugs, include:

1. **Steps to reproduce**
2. **Expected behavior**
3. **Actual behavior**
4. **Screenshots/video** if applicable
5. **Console errors** (from DevTools)
6. **Chrome version**
7. **Operating system**

---

**Happy Testing!** 🧪

All tests passing? Your extension is ready to use! 🎉
