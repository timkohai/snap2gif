# Quick Start Guide

Get up and running with GIF Maker in 5 minutes!

## Installation (3 steps)

### Step 1: Generate Icons
1. Open `icons/create-icons.html` in Chrome
2. Click "Generate & Download Icons"
3. Move downloaded icons to the `icons/` folder

### Step 2: Load Extension
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Select the `gifmaker` folder
5. Extension icon appears in toolbar ✓

### Step 3: Verify
- Check that no errors appear in `chrome://extensions/`
- Click the extension icon - popup should open

## First Recording

### Method 1: Select Area (Recommended for Testing)

1. Click the **GIF Maker** icon in Chrome toolbar
2. Click **"Select Area"** button
3. On the page, drag to select an area
4. Click **"Record Selected Area"**
5. Click **"Stop Recording"** after a few seconds
6. Editor opens automatically

### Method 2: Full Screen

1. Click the **GIF Maker** icon
2. Click **"Full Screen"** button
3. Browser prompts - choose what to share
4. Recording starts automatically
5. Click **"Stop Recording"** when done

## Export Your First GIF

1. In the editor that opens:
   - Video preview shows your recording (or demo)
   - Timeline lets you scrub through
2. Leave default settings (GIF, current dimensions)
3. Click **"Export & Download"**
4. Progress bar shows encoding
5. File downloads automatically!

## Troubleshooting

**Extension won't load?**
- Check `manifest.json` for syntax errors
- Make sure all folders are present
- Look for errors in `chrome://extensions/`

**No icons showing?**
- Extension works without icons (uses defaults)
- Generate them later using `icons/create-icons.html`

**Recording doesn't start?**
- Allow screen sharing when browser prompts
- Check console logs (right-click icon → Inspect popup)

**Export fails?**
- Open editor page DevTools (F12)
- Check for JavaScript errors
- Try a shorter recording

## Next Steps

- Read full [README.md](README.md) for all features
- Check [Technical Details](#technical-details) section
- Customize the extension to your needs
- Report issues or contribute improvements

## Common Use Cases

### Create a Quick Tutorial GIF
```
1. Select area (choose the demo area)
2. Record 5-10 seconds
3. Trim to relevant portion
4. Resize to 600px width
5. Set frame rate to 10 fps
6. Export as GIF
```

### Make a High-Quality Demo Video
```
1. Full screen recording
2. Record your demo
3. Trim start/end
4. Keep original dimensions
5. Export as WebM (smallest, best quality)
```

### Share a Quick Screen Grab
```
1. Select specific area
2. Record 3-5 seconds
3. Resize to 400px width
4. Low frame rate (8 fps)
5. Export as GIF
6. Share anywhere!
```

## Development Tips

**Making Changes:**
1. Edit source files
2. Go to `chrome://extensions/`
3. Click reload icon for GIF Maker
4. Test your changes

**Viewing Logs:**
- Popup: Right-click icon → "Inspect popup"
- Editor: F12 on editor page
- Background: Click "service worker" in extensions page

**File Structure Quick Reference:**
```
popup/    → Extension popup UI
content/  → Drag-select overlay
editor/   → Video editor interface
background/ → Recording logic
lib/      → GIF encoding
utils/    → Converters & storage
```

---

**You're all set!** Start recording and creating GIFs! 🎬
