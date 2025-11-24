# snap2gif

<div align="center">

**Capture, Edit, Share**

A powerful Chrome extension for capturing screen recordings and converting them to GIFs, WebP, or MP4 with advanced editing capabilities.

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-brightgreen)](https://github.com)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License](https://img.shields.io/badge/license-MIT-orange)](LICENSE)

</div>

---

## 📖 Table of Contents

- [Features](#-features)
- [Installation](#-installation)
- [Usage Guide](#-usage-guide)
- [Editing Features](#-editing-features)
- [Export Options](#-export-options)
- [Technical Details](#-technical-details)
- [Project Structure](#-project-structure)
- [Development](#-development)
- [Documentation](#-documentation)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🎬 Recording Capabilities
- **Flexible Area Selection** - Draw a custom selection box to record any portion of your screen
- **Full Screen Recording** - Capture the entire visible tab with one click
- **High-Quality Capture** - Records at 10 FPS with configurable quality settings
- **15-Second Recordings** - Perfect length for creating shareable GIFs and clips
- **Real-time Controls** - Stop or cancel recording at any time with intuitive overlay controls
- **Visual Feedback** - See exactly what area is being recorded with clear indicators

### ✏️ Powerful Editing Suite
- **Text Overlays** - Add custom text with multiple fonts, sizes, and colors
- **Crop Tool** - Interactive crop with drag-and-resize functionality
- **Visual Filters** - Apply brightness, contrast, saturation, blur adjustments
- **Creative Effects** - Grayscale, sepia, and invert filters
- **Trim Timeline** - Cut unwanted frames from start or end
- **Dimension Presets** - Quick resize to common formats (480x270, 500x500, 720x405)
- **Custom Dimensions** - Set any width and height for your export
- **Real-time Preview** - See all edits instantly before exporting

### 📤 Multiple Export Formats
- **Animated GIF** - Classic format with optimized file size
- **WebP Animation** - Modern format with better compression
- **MP4 Video** - Standard video format for universal compatibility
- **Quality Control** - Adjustable quality settings (1-10)
- **FPS Configuration** - Set frame rate for exports
- **One-Click Download** - Instant download to your device

### 🔗 Sharing Options
- **Shareable Links** - Generate links to share your recordings
- **Copy to Clipboard** - Quick copy functionality for easy sharing
- **Direct Download** - Save files locally with descriptive names

---

## 🚀 Installation

### From Source (Developer Mode)

1. **Clone or Download** this repository
   ```bash
   git clone https://github.com/yourusername/snap2gif.git
   cd snap2gif
   ```

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or: Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `gifextension` folder (the one containing `manifest.json`)

5. **Verify Installation**
   - The snap2gif icon should appear in your Chrome toolbar
   - If not visible, click the puzzle piece icon and pin snap2gif

### From Chrome Web Store

*Coming soon - extension will be available on the Chrome Web Store*

---

## 📘 Usage Guide

### Starting a Recording

1. **Click the Extension Icon**
   - Click the snap2gif icon in your Chrome toolbar
   - The popup will display two recording options

2. **Choose Recording Mode**

   **Option A: Select Area to Record**
   - Click "Select Area to Record"
   - Your cursor will change to a crosshair
   - Click and drag to draw a selection box around the area you want to record
   - Release to confirm the selection
   - A red border will indicate the recording area

   **Option B: Record Full Screen**
   - Click "Record Full Screen"
   - The entire visible tab will be captured

3. **Start Recording**
   - Click the "Start Recording" button
   - The recording area indicator will disappear (to avoid capturing it)
   - Recording controls will appear in the top-right corner
   - A 15-second countdown timer will begin

4. **Control Your Recording**
   - **Stop Recording** - Click "Stop Recording" to finish and proceed to editing
   - **Cancel** - Click "Cancel" to discard the recording
   - **Auto-stop** - Recording automatically stops after 15 seconds

### Editing Your Recording

After stopping a recording, the edit page opens automatically with your captured frames.

#### Menu Overview

The edit page features six main tabs:

**1. 📝 Text Tab**
- Enter your text in the input field
- Choose from multiple font options (Arial, Helvetica, Times New Roman, Courier, Verdana, Georgia, Comic Sans MS, Impact)
- Adjust font size with the slider (12-72px)
- Pick a color with the color picker
- Click "Add Text" to overlay text on your recording
- Drag text to reposition it on the canvas
- Delete text layers from the list

**2. ✂️ Crop Tab**
- Click "Enable Crop" to activate the crop tool
- A crop box appears on the preview canvas
- Drag the box to move it
- Drag corner/edge handles to resize
- Crop coordinates are displayed (X, Y, Width, Height)
- Click "Reset Crop" to remove cropping

**3. 🎨 Filters Tab**
- **Brightness** - Adjust from 0-200% (default: 100%)
- **Contrast** - Adjust from 0-200% (default: 100%)
- **Saturation** - Adjust from 0-200% (default: 100%)
- **Blur** - Apply blur from 0-10px
- **Grayscale** - Toggle black and white effect
- **Sepia** - Toggle vintage sepia tone
- **Invert** - Toggle color inversion
- Click "Reset All Filters" to restore defaults

**4. ⏱️ Trim Tab**
- Adjust "Start Frame" slider to set beginning
- Adjust "End Frame" slider to set ending
- Duration display updates in real-time
- Only frames within the range will be exported
- Click "Reset Trim" to include all frames

**5. 📐 Dimensions Tab**
- **Original** - Keep recorded dimensions
- **480x270** - Standard small format
- **500x500** - Square format
- **720x405** - HD format
- **Custom** - Enter any width and height
- Original dimensions are displayed for reference

**6. 📤 Export Tab**
- **FPS Slider** - Set frames per second (1-30 FPS)
- **Quality Slider** - Set export quality (1-10)
- **Format Selection**:
  - **GIF** - Animated GIF with wide compatibility
  - **WebP** - Modern format, better compression
  - **MP4** - Video format for versatility
- Click "Export" to generate and download your file
- Progress indicator shows encoding status
- Optional: Generate shareable link after export

### Tips for Best Results

- **Recording Tips**:
  - Close unnecessary tabs to improve performance
  - Ensure the area you're recording is fully visible
  - Avoid scrolling during recording for best results
  - Keep recordings focused - 15 seconds is plenty for most GIFs

- **Editing Tips**:
  - Preview changes frequently to see real-time updates
  - Apply filters before adding text for best text visibility
  - Crop first, then add text to ensure text positioning is correct
  - Trim unnecessary frames to reduce file size

- **Export Tips**:
  - Lower FPS (5-10) creates smaller file sizes for GIFs
  - Use higher quality (7-10) for important details
  - WebP format offers best compression for modern browsers
  - MP4 is best for social media and video platforms

---

## 🎨 Editing Features

### Text Overlays

Add professional text overlays to your recordings:

- **Multiple Text Layers** - Add as many text layers as needed
- **Draggable Positioning** - Click and drag text to any position
- **Font Customization** - 8 font families to choose from
- **Size Control** - Slider from 12px to 72px
- **Color Picker** - Full RGB color selection
- **Layer Management** - List view of all text layers with delete option

### Crop & Resize

Precise control over your recording dimensions:

- **Interactive Crop Box** - Visual crop tool with handles
- **Drag to Move** - Click inside box to reposition
- **Resize Handles** - 8 handles for precise sizing (corners and edges)
- **Coordinate Display** - Real-time X, Y, Width, Height values
- **Manual Input** - Type exact crop coordinates
- **Reset Option** - One-click return to full frame

### Visual Filters

Professional-grade filters for enhancing your recordings:

| Filter | Range | Effect |
|--------|-------|--------|
| Brightness | 0-200% | Lighten or darken the image |
| Contrast | 0-200% | Increase or decrease contrast |
| Saturation | 0-200% | Make colors more or less vibrant |
| Blur | 0-10px | Apply Gaussian blur |
| Grayscale | Toggle | Convert to black and white |
| Sepia | Toggle | Apply vintage brown tone |
| Invert | Toggle | Reverse all colors |

All filters work together and update the preview in real-time.

### Trim Timeline

Frame-by-frame control over your recording:

- **Start Frame Slider** - Choose where recording begins
- **End Frame Slider** - Choose where recording ends
- **Frame Counter** - See current start/end frame numbers
- **Duration Display** - Real-time calculation of final length
- **Visual Preview** - Scrub through frames to find perfect cut points

### Dimension Presets

Quick resize options for common use cases:

| Preset | Dimensions | Use Case |
|--------|------------|----------|
| Original | Varies | Keep source quality |
| 480x270 | 480 × 270 | Small, web-friendly |
| 500x500 | 500 × 500 | Square format, social media |
| 720x405 | 720 × 405 | HD quality |
| Custom | Any size | Exact requirements |

Custom dimensions maintain aspect ratio or allow free sizing.

---

## 📤 Export Options

### Format Comparison

| Format | File Size | Quality | Compatibility | Best For |
|--------|-----------|---------|---------------|----------|
| **GIF** | Large | Good | Universal | Classic animations, wide support |
| **WebP** | Small | Excellent | Modern browsers | Web use, best compression |
| **MP4** | Medium | Excellent | Universal | Video platforms, social media |

### Export Settings

**FPS (Frames Per Second)**
- Range: 1-30 FPS
- Default: 10 FPS (same as recording)
- Lower FPS = Smaller file size, choppier animation
- Higher FPS = Larger file size, smoother animation
- Recommended: 8-12 FPS for GIFs, 15-24 FPS for videos

**Quality**
- Range: 1-10
- Default: 5
- Lower quality = Smaller file size, reduced detail
- Higher quality = Larger file size, maximum detail
- Recommended: 5-7 for web, 8-10 for archival

### Export Process

1. Configure FPS and quality settings
2. Select desired format (GIF/WebP/MP4)
3. Click "Export" button
4. Progress indicator shows encoding status
5. File automatically downloads when complete
6. Optionally generate shareable link

---

## 🔧 Technical Details

### Architecture

snap2gif uses a layered architecture with clear separation of concerns:

- **UI Layer** - Popup, content script UI, edit page interface
- **Business Logic** - Recording engine, edit engine, export engine
- **Service Layer** - Background service worker, storage management
- **External Libraries** - gif.js for GIF encoding with web workers

See the [Component Diagram](docs/component-diagram.md) for detailed architecture information.

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Extension Framework** | Manifest V3 | Modern Chrome extension API |
| **Language** | JavaScript ES6+ | Core programming language |
| **Rendering** | HTML5 Canvas | Frame processing and preview |
| **Storage** | Chrome Storage API | Temporary frame data storage |
| **GIF Encoding** | gif.js | Efficient GIF generation |
| **Background Processing** | Web Workers | Non-blocking export |
| **UI Framework** | Vanilla JavaScript | Lightweight, no dependencies |

### Recording Mechanism

1. **Capture Method**: Uses `chrome.tabs.captureVisibleTab()` API
2. **Frame Rate**: 10 FPS (one capture every 100ms)
3. **Max Duration**: 15 seconds (150 frames maximum)
4. **Capture Flow**:
   - Content script requests screenshot from background service
   - Background service calls browser API
   - Screenshot returned as dataURL
   - Content script processes image on canvas
   - Crops to selected area if applicable
   - Converts to JPEG dataURL (90% quality)
   - Stores in frame array
5. **Storage**: Frames saved to Chrome local storage with metadata

### Edit Processing

- **Canvas Rendering**: All edits rendered in real-time on HTML5 canvas
- **Text Rendering**: Canvas 2D context text rendering with custom fonts
- **Crop Processing**: Canvas drawImage with source/destination rectangles
- **Filter Application**: CSS filters applied to canvas context
- **Trim Handling**: Frame range selection for export
- **Dimension Scaling**: Canvas rescaling with maintained quality

### Export Encoding

**GIF Export**:
- Uses gif.js library with web worker support
- Processes frames sequentially with all edits applied
- Optimizes palette for file size
- Configurable delay based on FPS
- Non-blocking encoding in background thread

**WebP Export**:
- Modern format with superior compression
- Animated WebP support
- Better quality-to-size ratio than GIF

**MP4 Export**:
- Standard H.264 video codec
- Universal compatibility
- Best for video platforms

### Browser Permissions

The extension requires these permissions:

| Permission | Purpose |
|------------|---------|
| `activeTab` | Access current tab for screenshot capture |
| `tabs` | Query tab information and capture visible tab |
| `storage` | Store captured frames temporarily |
| `desktopCapture` | Screen capture capability (declared but uses tab capture) |
| `tabCapture` | Tab audio/video capture capability |

### Performance Considerations

- **Memory Usage**: Approximately 5-15MB per recording (depends on dimensions)
- **CPU Usage**: Spikes during recording (10 captures/sec) and export encoding
- **Storage**: Temporary storage cleared after export
- **Optimization**: Web workers prevent UI freezing during export
- **Frame Limit**: 150 frames maximum (15 seconds @ 10 FPS)

### Browser Compatibility

- **Chrome**: Full support (primary platform)
- **Edge**: Full support (Chromium-based)
- **Brave**: Full support (Chromium-based)
- **Opera**: Expected to work (Chromium-based, not tested)
- **Firefox**: Not supported (uses different extension API)
- **Safari**: Not supported (uses different extension API)

---

## 📁 Project Structure

```
gifextension/
├── manifest.json           # Extension configuration and permissions
├── README.md              # This file
│
├── assets/                # Brand assets and images
│   └── *.png             # Logo and branding elements
│
├── background/           # Background service worker
│   └── background.js     # Screenshot capture bridge
│
├── content/              # Content scripts (injected into pages)
│   └── content.js        # Recording logic, UI overlays, area selection
│
├── popup/                # Extension popup
│   ├── popup.html        # Popup interface
│   └── popup.js          # Popup logic and tab messaging
│
├── edit/                 # Editor page
│   ├── edit.html         # Edit interface with all controls
│   └── edit.js           # Edit engine, export logic
│
├── styles/               # Stylesheets
│   └── content.css       # Content script UI styles
│
├── icons/                # Extension icons
│   ├── icon16.png        # 16x16 toolbar icon
│   ├── icon48.png        # 48x48 management icon
│   └── icon128.png       # 128x128 store icon
│
├── lib/                  # External libraries
│   ├── gif.js            # GIF encoding library
│   └── gif.worker.js     # Web worker for GIF processing
│
└── docs/                 # Documentation (Mermaid diagrams)
    ├── README.md                 # Documentation index
    ├── use-case-diagram.md       # User interactions and features
    ├── data-flow-diagram.md      # Data movement through system
    ├── flowchart-diagram.md      # User journey and logic flow
    ├── sequence-diagram.md       # Component interactions over time
    └── component-diagram.md      # Architecture and components
```

---

## 🛠️ Development

### Prerequisites

- Google Chrome (latest version)
- Text editor or IDE (VS Code recommended)
- Basic knowledge of JavaScript and Chrome Extension APIs

### Setting Up Development Environment

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/snap2gif.git
   cd snap2gif
   ```

2. **Load Extension in Developer Mode**
   - Follow the [Installation](#-installation) instructions above

3. **Make Changes**
   - Edit files in your preferred editor
   - The extension will automatically reload in some cases
   - For some changes, you may need to click "Reload" on chrome://extensions

4. **Testing**
   - Test recording on various websites
   - Test different screen areas and dimensions
   - Verify all editing features work correctly
   - Test all three export formats

### Development Tips

- **Debugging Popup**: Right-click extension icon → "Inspect popup"
- **Debugging Background**: chrome://extensions → "Inspect views: service worker"
- **Debugging Content Script**: Open DevTools on any page, check Console
- **Debugging Edit Page**: Edit page is a regular tab, use standard DevTools
- **View Storage**: DevTools → Application → Storage → Local Storage

### Making Modifications

**Adding a New Text Font**:
1. Edit `edit/edit.html` - Add option to `<select id="fontSelect">`
2. CSS will automatically support system fonts

**Changing Recording Duration**:
1. Edit `content/content.js`
2. Modify `countdownSeconds = 15` to desired duration
3. Adjust timer logic in `startCountdown()` function

**Adding a New Filter**:
1. Edit `edit/edit.js` - Add filter to `filters` object
2. Edit `edit/edit.html` - Add control UI for new filter
3. Update `applyFiltersToCanvas()` function to apply new filter

**Adding Export Format**:
1. Edit `edit/edit.html` - Add radio button for new format
2. Edit `edit/edit.js` - Add encoding logic in export button handler
3. Implement encoder function for new format

### Building for Production

1. **Update Version** - Increment version in `manifest.json`
2. **Test Thoroughly** - Verify all features work
3. **Remove Debug Code** - Remove console.logs and debug statements
4. **Optimize Assets** - Compress images if needed
5. **Create ZIP** - Package extension folder
6. **Submit to Chrome Web Store** - Follow Chrome's submission process

---

## 📚 Documentation

Comprehensive technical documentation is available in the `docs/` folder:

| Document | Description |
|----------|-------------|
| [Use Case Diagram](docs/use-case-diagram.md) | All features and user interactions |
| [Data Flow Diagram](docs/data-flow-diagram.md) | How data moves through the system |
| [Flowchart Diagram](docs/flowchart-diagram.md) | Complete user journey and logic |
| [Sequence Diagram](docs/sequence-diagram.md) | Component interactions over time |
| [Component Diagram](docs/component-diagram.md) | Architecture and component details |

All diagrams use Mermaid syntax and render automatically on GitHub.

---

## ❓ Troubleshooting

### Recording Issues

**Problem**: "No frames captured" error
- **Solution**: Ensure the tab you're recording is visible and active
- **Solution**: Try recording a smaller area
- **Solution**: Close other tabs to free up memory

**Problem**: Recording controls don't appear
- **Solution**: Reload the page and try again
- **Solution**: Check if another extension is conflicting
- **Solution**: Disable ad blockers temporarily

**Problem**: Area selection overlay doesn't show
- **Solution**: Check if content script is blocked by CSP (some sites block it)
- **Solution**: Try on a different website
- **Solution**: Reload the extension from chrome://extensions

### Editing Issues

**Problem**: Edit page shows "No recording found"
- **Solution**: The recording may not have saved properly, try recording again
- **Solution**: Check Chrome storage isn't full (unlikely but possible)

**Problem**: Preview doesn't update with edits
- **Solution**: Click on different tab and back to refresh
- **Solution**: Reload the edit page (data is stored, won't lose frames)

**Problem**: Text appears blurry
- **Solution**: Increase font size
- **Solution**: Export at higher quality setting
- **Solution**: Use original dimensions instead of scaling down

### Export Issues

**Problem**: Export takes very long time
- **Solution**: Reduce number of frames (trim recording)
- **Solution**: Lower output dimensions
- **Solution**: Lower quality setting
- **Solution**: Be patient - GIF encoding is CPU intensive

**Problem**: Exported file is too large
- **Solution**: Lower FPS (try 8 FPS)
- **Solution**: Reduce dimensions
- **Solution**: Lower quality setting
- **Solution**: Trim unnecessary frames
- **Solution**: Use WebP instead of GIF (much better compression)

**Problem**: Export fails or hangs
- **Solution**: Try exporting with lower quality
- **Solution**: Close other tabs to free up memory
- **Solution**: Try a different format (WebP is fastest)

### General Issues

**Problem**: Extension icon doesn't appear
- **Solution**: Click puzzle piece icon and pin snap2gif
- **Solution**: Reload extension from chrome://extensions

**Problem**: Extension doesn't work on certain websites
- **Solution**: Some sites (chrome://, chrome web store) block extensions for security
- **Solution**: Try on regular websites

**Problem**: Extension crashes or becomes unresponsive
- **Solution**: Reload the extension from chrome://extensions
- **Solution**: Clear browser cache
- **Solution**: Restart Chrome

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

### Reporting Bugs

1. Check if the issue already exists in GitHub Issues
2. Create a new issue with:
   - Clear description of the problem
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Browser version and OS

### Suggesting Features

1. Open a GitHub Issue with the "enhancement" label
2. Describe the feature and its use case
3. Explain how it would benefit users
4. Provide mockups or examples if possible

### Submitting Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test thoroughly
5. Update documentation if needed
6. Commit with clear messages (`git commit -m 'Add amazing feature'`)
7. Push to your fork (`git push origin feature/amazing-feature`)
8. Open a Pull Request with description of changes

### Code Style

- Use meaningful variable and function names
- Comment complex logic
- Follow existing code patterns
- Keep functions focused and small
- Update documentation for new features

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **gif.js** - Excellent GIF encoding library by jnordberg
- **Chrome Extension API** - Powerful platform for browser extensions
- **Mermaid** - Beautiful diagram rendering

---

## 📞 Support

- **Documentation**: Check the [docs/](docs/) folder
- **Issues**: Report bugs on GitHub Issues
- **Questions**: Open a discussion on GitHub

---

## 🗺️ Roadmap

Future enhancements being considered:

- [ ] Video recording with audio support
- [ ] More text styling options (bold, italic, outline)
- [ ] Stickers and emoji overlays
- [ ] Drawing tools (arrows, shapes, highlighting)
- [ ] Undo/redo functionality
- [ ] Keyboard shortcuts
- [ ] Recording history
- [ ] Cloud storage integration
- [ ] Direct social media sharing
- [ ] Custom watermarks
- [ ] Batch processing
- [ ] Recording templates

---

<div align="center">

**Made with ❤️ for creating awesome GIFs**

[⬆ Back to Top](#snap2gif)

</div>
