# Component Diagram - snap2gif

This component diagram illustrates the architecture and relationships between all components of the snap2gif browser extension.

```mermaid
%%{init: {'theme':'base'}}%%
graph TB
    subgraph BrowserEnvironment["🌐 Browser Environment"]
        subgraph ExtensionComponents["snap2gif Extension Components"]
            subgraph UILayer["🎨 UI Layer"]
                PopupComponent["📱 Popup Component<br/>(popup.html/js)<br/>---<br/>• Extension popup interface<br/>• Recording mode selection<br/>• Tab query & messaging"]

                EditComponent["✏️ Edit Component<br/>(edit.html/js)<br/>---<br/>• Editor interface<br/>• Preview canvas<br/>• Edit controls<br/>• Menu tabs"]

                ContentUI["🎭 Content UI Manager<br/>(content.js - UI)<br/>---<br/>• Selection overlay<br/>• Record button<br/>• Recording controls<br/>• Area indicator<br/>• Countdown timer"]
            end

            subgraph BusinessLogic["⚙️ Business Logic Layer"]
                RecordingEngine["📹 Recording Engine<br/>(content.js)<br/>---<br/>• Area selection handler<br/>• Frame capture loop<br/>• Canvas processing<br/>• Coordinate calculations"]

                EditEngine["🎨 Edit Engine<br/>(edit.js)<br/>---<br/>• Text layer manager<br/>• Crop handler<br/>• Filter processor<br/>• Trim manager<br/>• Dimension scaler"]

                ExportEngine["📦 Export Engine<br/>(edit.js)<br/>---<br/>• Format selector<br/>• Frame processor<br/>• Encoder coordinator<br/>• Download manager<br/>• Share link generator"]
            end

            subgraph ServiceLayer["🔧 Service Layer"]
                BackgroundService["⚡ Background Service<br/>(background.js)<br/>---<br/>• Message listener<br/>• Tab capture bridge<br/>• Screenshot provider"]

                StorageService["💾 Storage Service<br/>(Chrome Storage API)<br/>---<br/>• Frame data storage<br/>• Metadata storage<br/>• Data retrieval"]
            end

            subgraph ExternalLibs["📚 External Libraries"]
                GifJS["🎞️ GIF.js Library<br/>---<br/>• GIF encoder<br/>• Web worker support<br/>• Frame optimization<br/>• Delay management"]

                GifWorker["⚙️ GIF Worker<br/>(gif.worker.js)<br/>---<br/>• Background processing<br/>• Non-blocking encoding"]
            end

            subgraph Assets["🎨 Assets & Resources"]
                Icons["🖼️ Icons<br/>(icon16/48/128.png)<br/>---<br/>• Extension icons<br/>• UI graphics"]

                Styles["💅 Stylesheets<br/>(content.css)<br/>---<br/>• Content script styles<br/>• UI component styles"]

                BrandAssets["🎨 Brand Assets<br/>(assets/*.png)<br/>---<br/>• Logo<br/>• Branding elements"]
            end
        end

        subgraph BrowserAPIs["🔌 Browser APIs"]
            TabsAPI["📑 Tabs API<br/>---<br/>• Query active tab<br/>• Capture visible tab<br/>• Tab messaging"]

            StorageAPI["💾 Storage API<br/>---<br/>• Local storage access<br/>• Data persistence"]

            RuntimeAPI["⚡ Runtime API<br/>---<br/>• Message passing<br/>• Extension URLs<br/>• Error handling"]

            ExtensionAPI["🔧 Extension API<br/>---<br/>• Action (popup)<br/>• Content scripts<br/>• Service worker"]
        end
    end

    subgraph ExternalSystems["🌍 External Systems"]
        FileSystem["💾 File System<br/>---<br/>• Downloaded files<br/>• User storage"]

        UserDevice["📱 User Device<br/>---<br/>• Clipboard<br/>• Display<br/>• Input devices"]
    end

    User["👤 User"]

    %% User interactions
    User -->|interacts| PopupComponent
    User -->|interacts| EditComponent
    User -->|interacts| ContentUI
    User -->|downloads to| FileSystem
    User -->|uses| UserDevice

    %% UI Layer connections
    PopupComponent -->|sends messages| RecordingEngine
    PopupComponent -->|queries| TabsAPI
    PopupComponent -->|uses| Icons

    ContentUI -->|displays on| RecordingEngine
    ContentUI -->|uses| Styles

    EditComponent -->|controls| EditEngine
    EditComponent -->|controls| ExportEngine
    EditComponent -->|uses| Icons

    %% Business Logic connections
    RecordingEngine -->|requests capture| BackgroundService
    RecordingEngine -->|saves frames| StorageService
    RecordingEngine -->|opens| EditComponent
    RecordingEngine -->|renders to| ContentUI

    EditEngine -->|loads frames| StorageService
    EditEngine -->|updates| EditComponent
    EditEngine -->|sends frames| ExportEngine

    ExportEngine -->|uses| GifJS
    ExportEngine -->|triggers download| TabsAPI
    ExportEngine -->|updates| EditComponent

    %% Service Layer connections
    BackgroundService -->|calls| TabsAPI
    BackgroundService -->|listens| RuntimeAPI
    BackgroundService -->|responds to| RecordingEngine

    StorageService -->|uses| StorageAPI
    StorageService -->|provides data| RecordingEngine
    StorageService -->|provides data| EditEngine

    %% Library connections
    GifJS -->|spawns| GifWorker
    GifJS -->|returns blob| ExportEngine
    GifWorker -->|processes frames| GifJS

    %% Browser API connections
    TabsAPI -->|part of| ExtensionAPI
    StorageAPI -->|part of| ExtensionAPI
    RuntimeAPI -->|part of| ExtensionAPI
    ExtensionAPI -->|provides| PopupComponent
    ExtensionAPI -->|injects| RecordingEngine
    ExtensionAPI -->|runs| BackgroundService

    %% External system connections
    ExportEngine -->|writes to| FileSystem
    UserDevice -->|input to| User

    %% Styling
    style User fill:#667eea,stroke:#333,stroke-width:4px,color:#fff

    style PopupComponent fill:#2196F3,stroke:#333,stroke-width:2px
    style EditComponent fill:#2196F3,stroke:#333,stroke-width:2px
    style ContentUI fill:#2196F3,stroke:#333,stroke-width:2px

    style RecordingEngine fill:#9C27B0,stroke:#333,stroke-width:2px
    style EditEngine fill:#9C27B0,stroke:#333,stroke-width:2px
    style ExportEngine fill:#9C27B0,stroke:#333,stroke-width:2px

    style BackgroundService fill:#FF9800,stroke:#333,stroke-width:2px
    style StorageService fill:#FF9800,stroke:#333,stroke-width:2px

    style GifJS fill:#4CAF50,stroke:#333,stroke-width:2px
    style GifWorker fill:#4CAF50,stroke:#333,stroke-width:2px

    style Icons fill:#00BCD4,stroke:#333,stroke-width:2px
    style Styles fill:#00BCD4,stroke:#333,stroke-width:2px
    style BrandAssets fill:#00BCD4,stroke:#333,stroke-width:2px

    style TabsAPI fill:#FFC107,stroke:#333,stroke-width:2px
    style StorageAPI fill:#FFC107,stroke:#333,stroke-width:2px
    style RuntimeAPI fill:#FFC107,stroke:#333,stroke-width:2px
    style ExtensionAPI fill:#FFC107,stroke:#333,stroke-width:2px

    style FileSystem fill:#f44336,stroke:#333,stroke-width:2px,color:#fff
    style UserDevice fill:#E91E63,stroke:#333,stroke-width:2px
```

## Component Architecture Overview

The snap2gif extension follows a layered architecture pattern with clear separation of concerns:

### 1. UI Layer
Handles all user interface and presentation logic.

### 2. Business Logic Layer
Contains core application logic and data processing.

### 3. Service Layer
Provides foundational services and browser API integration.

### 4. External Libraries & Assets
Third-party dependencies and static resources.

## Component Descriptions

### UI Layer Components

#### Popup Component
**Files**: `popup/popup.html`, `popup/popup.js`

**Responsibilities**:
- Display extension icon popup interface
- Provide recording mode selection buttons (Select Area / Full Screen)
- Query active browser tab
- Send messages to content script
- Close popup after selection

**Interfaces**:
- Exposes: UI for recording mode selection
- Uses: Tabs API, Runtime API, Recording Engine
- Events: Click handlers for mode selection

**Dependencies**: Chrome Tabs API, Icons

---

#### Edit Component
**Files**: `edit/edit.html`, `edit/edit.js`

**Responsibilities**:
- Render editor interface in new tab
- Display preview canvas with current frame
- Provide edit control panels (text, crop, filters, trim, dimensions, export)
- Show real-time preview of edits
- Display progress indicators during export

**Interfaces**:
- Exposes: Complete editing UI
- Uses: Edit Engine, Export Engine, Storage Service
- Events: User input handlers for all edit controls

**Dependencies**: Edit Engine, Export Engine, Icons, Chrome Storage

---

#### Content UI Manager
**Files**: `content/content.js` (UI functions), `styles/content.css`

**Responsibilities**:
- Inject and manage UI overlays on web pages
- Display area selection overlay
- Show recording area indicator
- Render record/cancel buttons
- Display recording controls (stop, cancel, timer)
- Show countdown timer during recording

**Interfaces**:
- Exposes: Injected UI elements
- Uses: Recording Engine
- Events: Mouse events for area selection, button clicks

**Dependencies**: Recording Engine, Stylesheets

---

### Business Logic Layer Components

#### Recording Engine
**Files**: `content/content.js` (recording logic)

**Responsibilities**:
- Handle area selection logic (mousedown, mousemove, mouseup)
- Calculate selection coordinates
- Manage frame capture loop (10 FPS)
- Initialize and manage canvas for frame processing
- Request screenshots from background service
- Process and crop captured images
- Encode frames to JPEG dataURL
- Manage 15-second countdown timer
- Store frames to Chrome storage
- Open edit page when recording complete

**Interfaces**:
- Exposes: Recording API (start, stop, cancel)
- Uses: Background Service, Storage Service, Content UI Manager
- Events: Message listener for popup commands

**Data Structures**:
```javascript
{
  capturedFrames: string[],  // Array of dataURL frames
  selectedArea: {x, y, width, height},
  canvas: HTMLCanvasElement,
  isCapturing: boolean
}
```

**Dependencies**: Background Service, Storage Service, Content UI Manager, Tabs API

---

#### Edit Engine
**Files**: `edit/edit.js` (editing logic)

**Responsibilities**:
- Load frames from Chrome storage
- Manage text layers (add, remove, position)
- Handle crop tool (enable, drag, resize)
- Apply visual filters (brightness, contrast, saturation, blur, effects)
- Manage trim settings (start/end frame range)
- Handle dimension scaling (presets and custom)
- Update preview canvas with all edits in real-time
- Provide frame data to export engine

**Interfaces**:
- Exposes: Editing API for all edit operations
- Uses: Storage Service, Edit Component, Export Engine
- Events: User input handlers for all edit controls

**Data Structures**:
```javascript
{
  textLayers: [{text, font, size, color, x, y}],
  cropSettings: {x, y, width, height, enabled},
  filters: {brightness, contrast, saturation, blur, grayscale, sepia, invert},
  trimSettings: {startFrame, endFrame},
  dimensionSettings: {mode, width, height}
}
```

**Dependencies**: Storage Service, Edit Component

---

#### Export Engine
**Files**: `edit/edit.js` (export logic)

**Responsibilities**:
- Coordinate export process
- Process frames with all applied edits
- Interface with format-specific encoders (GIF.js, WebP, MP4)
- Manage export progress display
- Generate file blob
- Trigger browser download
- Create shareable links

**Interfaces**:
- Exposes: Export API (exportGIF, exportWebP, exportMP4)
- Uses: Edit Engine, GIF.js, Edit Component
- Events: Progress callbacks during encoding

**Data Structures**:
```javascript
{
  exportSettings: {fps, quality, format},
  progressCallback: (percent) => void
}
```

**Dependencies**: Edit Engine, GIF.js Library, Tabs API

---

### Service Layer Components

#### Background Service
**Files**: `background/background.js`

**Responsibilities**:
- Run as persistent service worker
- Listen for messages from content scripts
- Bridge access to chrome.tabs.captureVisibleTab()
- Handle screenshot capture requests
- Return captured image data
- Provide error handling

**Interfaces**:
- Exposes: Message API for tab capture
- Uses: Tabs API, Runtime API
- Events: onMessage listener

**Message Protocol**:
```javascript
// Request
{action: 'captureVisibleTab'}

// Response
{dataUrl: string} or {error: string}
```

**Dependencies**: Chrome Tabs API, Runtime API

---

#### Storage Service
**Files**: Chrome Storage API wrapper

**Responsibilities**:
- Store captured frame data temporarily
- Save frame metadata (width, height, count)
- Provide frame data to edit page
- Clear storage after use

**Interfaces**:
- Exposes: Storage API (set, get, remove)
- Uses: Chrome Storage API

**Data Format**:
```javascript
{
  capturedFrames: {
    frames: string[],      // Array of dataURL frames
    width: number,
    height: number,
    frameCount: number
  }
}
```

**Dependencies**: Chrome Storage API

---

### External Libraries

#### GIF.js Library
**Files**: `lib/gif.js`

**Responsibilities**:
- Encode frames to animated GIF format
- Manage frame delays based on FPS
- Optimize GIF file size
- Use web workers for non-blocking encoding
- Support quality settings (1-10)

**Interfaces**:
- Exposes: GIF encoder API
- Methods: `addFrame(canvas, {delay})`, `render()`, `on('finished', callback)`
- Uses: GIF Worker

**Dependencies**: GIF Worker

---

#### GIF Worker
**Files**: `lib/gif.worker.js`

**Responsibilities**:
- Process GIF encoding in background thread
- Prevent UI blocking during export
- Perform computationally intensive encoding
- Return finished blob to main thread

**Interfaces**:
- Exposes: Worker message API
- Uses: Web Worker API

**Dependencies**: None (runs in worker context)

---

### Assets & Resources

#### Icons
**Files**: `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`

**Purpose**: Extension icons for browser toolbar and chrome web store

---

#### Stylesheets
**Files**: `styles/content.css`

**Purpose**: Styles for content script injected UI elements (overlay, selection box, controls)

---

#### Brand Assets
**Files**: `assets/*.png`

**Purpose**: Logo and branding elements used in UI

---

### Browser APIs

#### Tabs API
**Chrome Extension API**: `chrome.tabs`

**Capabilities**:
- Query active tabs
- Capture visible tab screenshots
- Send messages to content scripts

**Used By**: Popup Component, Background Service, Recording Engine

---

#### Storage API
**Chrome Extension API**: `chrome.storage`

**Capabilities**:
- Store data locally in browser
- Persist data across sessions
- Synchronize data (optional)

**Used By**: Storage Service

---

#### Runtime API
**Chrome Extension API**: `chrome.runtime`

**Capabilities**:
- Message passing between components
- Get extension URLs
- Handle runtime errors
- Access extension resources

**Used By**: All components for inter-component communication

---

#### Extension API
**Chrome Extension API**: `chrome.*`

**Capabilities**:
- Manifest configuration
- Action (popup) management
- Content script injection
- Service worker lifecycle

**Used By**: Extension framework

---

## Component Communication Patterns

### 1. Message Passing
Components communicate using Chrome's message passing API:

```javascript
// Sender
chrome.tabs.sendMessage(tabId, {action: 'command', data: ...})

// Receiver
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Handle message
  sendResponse({result: ...})
})
```

**Used Between**:
- Popup → Recording Engine
- Recording Engine → Background Service
- Background Service → Recording Engine

---

### 2. Storage-based Communication
Components share data via Chrome Storage:

```javascript
// Writer
await chrome.storage.local.set({key: data})

// Reader
const {key} = await chrome.storage.local.get(['key'])
```

**Used Between**:
- Recording Engine → Edit Engine (frame data transfer)

---

### 3. Direct Function Calls
Within same execution context:

```javascript
// Direct invocation
editEngine.applyText(textLayer)
exportEngine.generateGIF(frames, settings)
```

**Used Between**:
- Edit Component → Edit Engine → Export Engine
- Content UI Manager → Recording Engine

---

### 4. Event-based Communication
UI events trigger logic:

```javascript
button.addEventListener('click', () => {
  engine.performAction()
})
```

**Used Between**:
- All UI Components → Business Logic Components

---

## Data Flow Summary

1. **User Input** → UI Layer (Popup/Content/Edit)
2. **UI Layer** → Business Logic Layer (Recording/Edit/Export Engines)
3. **Business Logic** → Service Layer (Background/Storage Services)
4. **Service Layer** → Browser APIs (Tabs/Storage/Runtime)
5. **Browser APIs** → External Systems (Screenshots, File Downloads)
6. **External Libraries** (GIF.js) → Export Engine → File System → User

---

## Extension Manifest Configuration

The components are wired together via `manifest.json`:

```json
{
  "action": {
    "default_popup": "popup/popup.html"
  },
  "background": {
    "service_worker": "background/background.js"
  },
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content/content.js"],
    "css": ["styles/content.css"]
  }],
  "web_accessible_resources": [{
    "resources": ["edit/edit.html", "lib/*", "assets/*"],
    "matches": ["<all_urls>"]
  }]
}
```

This configuration:
- Sets popup component as extension action
- Registers background service worker
- Injects content script on all pages
- Makes edit page and libraries accessible

---

## Component Lifecycle

### Recording Flow
1. **Popup Component** (user clicks icon) → Activated
2. **Recording Engine** (message received) → Activated
3. **Background Service** (capture requests) → Active during recording
4. **Storage Service** (save frames) → Activated at end
5. **Edit Component** (new tab) → Activated

### Editing Flow
1. **Edit Component** (page loads) → Activated
2. **Storage Service** (load frames) → One-time activation
3. **Edit Engine** (user edits) → Active during session
4. **Export Engine** (user exports) → Activated on demand

### Export Flow
1. **Export Engine** (export clicked) → Activated
2. **GIF.js Library** (encoding) → Spawns worker
3. **GIF Worker** (background processing) → Runs until complete
4. **File System** (download) → One-time write

---

## Security & Permissions

Each component operates within browser security constraints:

| Component | Required Permissions |
|-----------|---------------------|
| Popup | activeTab, tabs |
| Recording Engine | activeTab, tabs |
| Background Service | activeTab, tabs |
| Storage Service | storage |
| Edit Engine | storage |

**Content Security Policy**: All inline scripts avoided, CSP-compliant

**Privacy**: All data processed locally, no external servers

---

## Performance Considerations

- **Recording Engine**: Optimized for 10 FPS capture rate
- **Background Service**: Minimal processing, acts as bridge only
- **GIF.js**: Uses web worker to prevent UI blocking
- **Edit Engine**: Real-time preview updates with debouncing
- **Storage**: Temporary storage, cleared after export to save space

---

## Extension Points

The architecture supports future extensions:

1. **Additional Export Formats**: Add new encoders to Export Engine
2. **More Edit Features**: Extend Edit Engine with new processors
3. **Cloud Storage**: Add cloud storage service alongside local storage
4. **Sharing Platforms**: Extend Export Engine with platform integrations
5. **Advanced Filters**: Plugin architecture for Edit Engine filters
