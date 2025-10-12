# GIF Maker - Chrome Extension

A lightweight Chrome extension for recording, editing, and exporting screen captures as GIF, WebP, or WebM files.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Manifest](https://img.shields.io/badge/manifest-v3-green.svg)
![License](https://img.shields.io/badge/license-MIT-orange.svg)

## Features

✨ **Flexible Recording Modes**
- Drag-select specific screen areas
- Full-screen capture
- Visual selection overlay with live dimensions

🎬 **Powerful Editor**
- Trim video start and end points
- Resize output dimensions
- Lock aspect ratio
- Adjustable frame rate (5-30 fps)
- Quality controls for GIF output

📦 **Multiple Export Formats**
- **GIF** - Animated images with quality control
- **WebP** - Modern, efficient format
- **WebM** - High-quality video format

💾 **Flexible Saving Options**
- Download directly to your computer
- Prepare files for cloud upload
- Storage management utilities

## Installation

### From Source (For Development)

1. **Clone or download this repository**
   ```bash
   cd /path/to/your/projects
   git clone <repository-url> gifmaker
   # OR download and extract the ZIP file
   ```

2. **Generate Extension Icons**
   - Open `icons/create-icons.html` in Chrome
   - Click "Generate & Download Icons"
   - Move the downloaded `icon16.png`, `icon48.png`, and `icon128.png` to the `icons/` folder
   - Alternatively, create your own icons (see `icons/README.md`)

3. **Load Extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `gifmaker` directory
   - The extension icon should appear in your toolbar

### Verification

After installation, you should see:
- GIF Maker extension icon in Chrome toolbar
- Extension listed in `chrome://extensions/`
- No errors in the extensions page

## Usage

### Quick Start

1. **Click the GIF Maker extension icon** in your Chrome toolbar
2. **Choose a recording mode:**
   - **Select Area**: Click to drag-select a portion of your screen
   - **Full Screen**: Record the entire visible area
3. **Start recording** by clicking the appropriate button
4. **Stop recording** when finished
5. **Edit your capture** in the editor (automatically opens)
6. **Export** in your preferred format

### Detailed Workflow

#### 1. Recording

**Select Area Mode:**
```
1. Click "Select Area" button
2. An overlay appears on the page
3. Click and drag to select the area to record
4. The selection shows dimensions (e.g., "640 × 480")
5. Click "Record Selected Area" to begin
6. Click "Stop Recording" when done
```

**Full Screen Mode:**
```
1. Click "Full Screen" button
2. Browser prompts you to choose what to share:
   - Entire screen
   - Application window
   - Chrome tab
3. Recording starts immediately
4. Click "Stop Recording" when done
```

#### 2. Editing

The editor opens automatically after recording stops:

**Timeline Controls:**
- Drag the timeline slider to scrub through the video
- Click "Set Start" to mark trim start point
- Click "Set End" to mark trim end point
- Click "Reset Trim" to remove trim points

**Dimension Settings:**
- Enter custom width/height values
- Toggle "Lock aspect ratio" to maintain proportions
- Default dimensions match your recording

**Format-Specific Settings:**

- **GIF:**
  - Frame Rate: 5-30 fps (lower = smaller file)
  - Quality: Lowest to Best (lower = smaller file)

- **WebP:**
  - Frame Rate: 5-30 fps

- **WebM:**
  - Native video format (no additional settings)

#### 3. Exporting

1. **Select your format** (GIF, WebP, or WebM)
2. **Adjust settings** as needed
3. **Click "Export & Download"**
4. Progress bar shows encoding status
5. File downloads automatically when complete

**Cloud Upload Preparation:**
- Click "Prepare for Cloud" (when implemented)
- Extension prepares file metadata for upload
- Integrate with your cloud storage service

## Project Structure

```
gifmaker/
├── manifest.json              # Extension configuration (Manifest V3)
├── README.md                  # This file
├── icons/                     # Extension icons
│   ├── icon16.png            # 16x16 toolbar icon
│   ├── icon48.png            # 48x48 management icon
│   ├── icon128.png           # 128x128 store icon
│   ├── create-icons.html     # Icon generator tool
│   └── README.md             # Icon creation guide
├── popup/                     # Extension popup UI
│   ├── popup.html            # Popup interface
│   ├── popup.css             # Popup styling
│   └── popup.js              # Popup logic
├── content/                   # Content scripts
│   ├── selector.js           # Drag-select overlay
│   └── selector.css          # Selector styling
├── editor/                    # Video editor interface
│   ├── editor.html           # Editor UI
│   ├── editor.css            # Editor styling
│   └── editor.js             # Editor logic & controls
├── background/                # Background service worker
│   └── service-worker.js     # Recording orchestration
├── lib/                       # Third-party libraries
│   ├── gif.js                # GIF encoding library
│   ├── gif.worker.js         # GIF worker thread
│   └── recorder.js           # Screen recording utility
└── utils/                     # Utility modules
    ├── converter.js          # Format conversion (GIF/WebP/WebM)
    └── storage.js            # File storage & cloud prep
```

## Technical Details

### Technologies Used

- **Manifest V3** - Latest Chrome extension standard
- **MediaRecorder API** - Screen capture
- **Canvas API** - Frame extraction and processing
- **Web Workers** - Non-blocking GIF encoding
- **Chrome Extension APIs:**
  - `chrome.tabCapture` - Screen recording
  - `chrome.storage.local` - Data persistence
  - `chrome.downloads` - File downloads

### Browser Compatibility

- **Chrome**: Version 88+ (full support)
- **Edge**: Version 88+ (Chromium-based)
- **Opera**: Version 74+ (Chromium-based)
- **Brave**: Latest version

**Note:** Firefox uses a different extension system (WebExtensions) and would require modifications.

### Permissions Explained

| Permission | Purpose |
|------------|---------|
| `activeTab` | Access current tab for recording |
| `storage` | Save recordings and settings |
| `offscreen` | Process video in background (future) |
| `tabCapture` | Capture tab content |
| `downloads` | Save files to disk |
| `<all_urls>` | Inject selector overlay on any page |

## Development

### Debugging

**View Extension Logs:**
```
1. Go to chrome://extensions/
2. Find "GIF Maker"
3. Click "service worker" to view background logs
4. Right-click extension icon → "Inspect popup" for popup logs
5. Open editor page and use DevTools (F12) for editor logs
```

**Common Issues:**

| Issue | Solution |
|-------|----------|
| Extension not loading | Check for syntax errors in manifest.json |
| Icons not showing | Generate icons using create-icons.html |
| Recording not starting | Check screen capture permissions |
| Export fails | Open editor DevTools and check console |
| Worker errors | Verify gif.worker.js path in converter.js |

### Making Changes

1. **Edit source files** in your code editor
2. **Reload extension** in `chrome://extensions/`
   - Click the reload icon (circular arrow) for your extension
3. **Test changes** by using the extension
4. **Check logs** for any errors

### Adding Features

**Example: Add a new export format**

1. Update `editor/editor.html` - Add radio button for new format
2. Update `utils/converter.js` - Add conversion method
3. Update `editor/editor.js` - Handle new format in export function
4. Test thoroughly with different recordings

## Testing

### Manual Testing Checklist

- [ ] Install extension without errors
- [ ] Popup opens and displays correctly
- [ ] "Select Area" mode works
  - [ ] Overlay appears
  - [ ] Can drag to select area
  - [ ] Dimensions display correctly
  - [ ] Can start recording
- [ ] "Full Screen" mode works
  - [ ] Browser prompts for screen selection
  - [ ] Recording starts
- [ ] Recording controls work
  - [ ] Timer updates
  - [ ] Stop button works
- [ ] Editor opens after recording
  - [ ] Video plays
  - [ ] Timeline scrubbing works
  - [ ] Trim controls function
  - [ ] Dimension inputs work
  - [ ] Format selection works
- [ ] Export functionality
  - [ ] GIF export works
  - [ ] WebP export works
  - [ ] WebM export works
  - [ ] Files download correctly

### Test Scenarios

1. **Short Recording (3-5 seconds)**
   - Select small area (320x240)
   - Export as GIF with high quality
   - Verify file size is reasonable

2. **Medium Recording (10-15 seconds)**
   - Full screen capture
   - Trim to 5 seconds
   - Export as WebM
   - Verify trimming worked correctly

3. **Quality Comparison**
   - Same recording exported as:
     - GIF (low quality)
     - GIF (high quality)
     - WebP
     - WebM
   - Compare file sizes and visual quality

## Limitations & Known Issues

### Current Limitations

1. **GIF Encoding**: The included gif.js implementation is simplified. For production use, consider integrating the full [gif.js library](https://github.com/jnordberg/gif.js).

2. **WebP Animation**: Current implementation exports single frame. Full animated WebP requires additional libraries.

3. **Area Recording**: Selecting a screen area currently records the full tab/screen. Cropping is applied during export. True area-only recording requires additional implementation.

4. **Audio**: Currently only video recording is supported. Audio capture would require additional permissions and implementation.

5. **Large Recordings**: Very long or high-resolution recordings may consume significant memory. Recommended maximum: 30 seconds at 1080p.

### Known Issues

- **First Recording**: May show a demo video instead of actual recording (placeholder implementation)
- **Chrome Tab Capture**: Requires user permission each time
- **Memory Usage**: Large GIF exports can be memory-intensive
- **Worker Path**: gif.worker.js path must be accessible via chrome.runtime.getURL

## Performance Tips

### For Best Results

**Recording:**
- Keep recordings under 30 seconds
- Use area selection to reduce file size
- Close unnecessary tabs during recording

**Exporting:**
- Lower frame rate (10 fps) for smaller GIFs
- Reduce dimensions for web use (max 800px width)
- Use WebM for high-quality, smaller files
- Use GIF for maximum compatibility

**File Size Comparison** (approximate, 10 sec recording):

| Format | Settings | File Size |
|--------|----------|-----------|
| GIF | 640x480, 10fps, medium quality | ~2-5 MB |
| WebP | 640x480, 10fps | ~1-2 MB |
| WebM | 640x480, 30fps | ~500 KB |

## Future Enhancements

Potential features for future versions:

- [ ] Audio recording support
- [ ] Webcam overlay option
- [ ] Annotations and text overlays
- [ ] Multiple format export in one go
- [ ] Cloud storage integration (Google Drive, Dropbox)
- [ ] Keyboard shortcuts
- [ ] Scheduled/delayed recording
- [ ] Mouse click highlighting
- [ ] Direct social media sharing
- [ ] Custom watermarks
- [ ] Preset dimension templates

## Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test thoroughly
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## License

MIT License - feel free to use this extension for personal or commercial projects.

## Support

- **Issues**: Report bugs via GitHub Issues
- **Documentation**: Check this README and code comments
- **Chrome Extension Docs**: [developer.chrome.com/docs/extensions](https://developer.chrome.com/docs/extensions/)

## Acknowledgments

- GIF encoding based on [gif.js](https://github.com/jnordberg/gif.js) by Johan Nordberg
- Screen recording using native Web APIs
- UI inspired by modern video editing tools

## Changelog

### Version 1.0.0 (2025-10-06)

- ✨ Initial release
- ✅ Drag-select and full-screen recording
- ✅ Video editor with trim and resize
- ✅ GIF, WebP, and WebM export
- ✅ Local file downloads
- ✅ Manifest V3 compliant
- ✅ Modern, responsive UI

---

**Happy Recording!** 🎥✨

For questions or feedback, please open an issue on GitHub.
