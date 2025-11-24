# Sequence Diagram - snap2gif

This sequence diagram shows the interactions between different components of the snap2gif extension over time.

## Main Recording & Editing Sequence

```mermaid
%%{init: {'theme':'base'}}%%
sequenceDiagram
    actor User
    participant Popup as Popup UI<br/>(popup.js)
    participant Content as Content Script<br/>(content.js)
    participant Background as Background Service<br/>(background.js)
    participant Browser as Browser API
    participant Storage as Chrome Storage
    participant Editor as Edit Page<br/>(edit.js)
    participant GifLib as GIF.js Library

    Note over User,GifLib: Phase 1: Recording Initiation

    User->>Popup: Click extension icon
    activate Popup
    Popup->>User: Display recording options
    deactivate Popup

    User->>Popup: Click "Select Area" or "Full Screen"
    activate Popup
    Popup->>Browser: Query active tab
    Browser-->>Popup: Return tab info
    Popup->>Content: Send message: startAreaSelection / startFullScreenRecording
    Popup->>Popup: Close popup window
    deactivate Popup

    Note over Content,Browser: Phase 2: Area Selection (if applicable)

    activate Content
    Content->>Content: Create selection overlay
    Content->>User: Display overlay on page
    User->>Content: Draw selection box (mousedown, mousemove, mouseup)
    Content->>Content: Calculate area coordinates {x, y, width, height}
    Content->>Content: Remove overlay
    Content->>Content: Show record button & area indicator
    deactivate Content

    Note over User,Storage: Phase 3: Frame Capture

    User->>Content: Click "Start Recording"
    activate Content
    Content->>Content: Hide area indicator
    Content->>Content: Create canvas with dimensions
    Content->>Content: Initialize frame capture array
    Content->>Content: Start 15s countdown timer
    Content->>Content: Display recording controls
    Content->>Content: Start capture interval (10 FPS)

    loop Every 100ms (10 FPS)
        Content->>Background: Send message: captureVisibleTab
        activate Background
        Background->>Browser: chrome.tabs.captureVisibleTab()
        Browser-->>Background: Return screenshot dataURL
        Background-->>Content: Return {dataUrl: screenshot}
        deactivate Background

        Content->>Content: Load image from dataURL
        Content->>Content: Calculate scale factors
        Content->>Content: Draw to canvas (crop if needed)
        Content->>Content: Convert canvas to JPEG dataURL
        Content->>Content: Add frame to array
        Content->>Content: Log progress
    end

    alt User clicks Stop or Timer expires
        User->>Content: Click "Stop Recording" or timeout
        Content->>Content: Stop capture interval
        Content->>Content: Stop countdown timer
    else User clicks Cancel
        User->>Content: Click "Cancel"
        Content->>Content: Stop intervals
        Content->>Content: Clear frames array
        Content->>Content: Remove UI elements
        Content->>User: Recording cancelled
    end

    Content->>Content: Validate frames.length > 0
    Content->>Storage: Save frames + metadata {frames[], width, height, frameCount}
    activate Storage
    Storage-->>Content: Frames saved
    deactivate Storage

    Content->>Browser: Open edit page in new tab
    Content->>Content: Remove UI elements
    deactivate Content

    Note over Editor,GifLib: Phase 4: Editor Initialization

    Browser->>Editor: Load edit.html
    activate Editor
    Editor->>Storage: Load capturedFrames data
    activate Storage
    Storage-->>Editor: Return {frames[], width, height, frameCount}
    deactivate Storage

    Editor->>Editor: Initialize preview canvas
    Editor->>Editor: Set default edit settings
    Editor->>Editor: Load first frame image
    Editor->>Editor: Draw frame to canvas
    Editor->>User: Display preview & menu tabs
    deactivate Editor

    Note over User,Editor: Phase 5: Editing Operations

    loop While User is Editing
        alt User adds text
            User->>Editor: Enter text, select font, size, color
            activate Editor
            User->>Editor: Click "Add Text"
            Editor->>Editor: Create text layer object
            Editor->>Editor: Add to textLayers array
            Editor->>Editor: Render text on canvas
            Editor->>User: Show text in list & preview
            deactivate Editor
        else User enables crop
            User->>Editor: Click "Enable Crop"
            activate Editor
            Editor->>Editor: Draw crop box on canvas
            User->>Editor: Drag/resize crop box
            Editor->>Editor: Update crop settings {x, y, width, height}
            Editor->>Editor: Re-render preview with crop
            Editor->>User: Show cropped preview
            deactivate Editor
        else User applies filters
            User->>Editor: Adjust filter sliders
            activate Editor
            Editor->>Editor: Update filter settings
            Editor->>Editor: Apply CSS filters to canvas
            Editor->>User: Show filtered preview
            deactivate Editor
        else User trims recording
            User->>Editor: Adjust trim sliders
            activate Editor
            Editor->>Editor: Update trim settings {startFrame, endFrame}
            Editor->>Editor: Update frame range display
            Editor->>User: Show updated duration
            deactivate Editor
        else User changes dimensions
            User->>Editor: Select dimension preset or custom
            activate Editor
            Editor->>Editor: Update dimension settings
            Editor->>Editor: Calculate new canvas size
            Editor->>Editor: Re-render preview at new size
            Editor->>User: Show resized preview
            deactivate Editor
        else User configures export
            User->>Editor: Adjust FPS & quality sliders
            activate Editor
            Editor->>Editor: Update export settings
            Editor->>User: Show updated settings
            deactivate Editor
        end

        Editor->>Editor: Update preview with all edits
    end

    Note over User,GifLib: Phase 6: Export & Download

    User->>Editor: Click "Export as GIF/WebP/MP4"
    activate Editor
    Editor->>User: Show progress indicator
    Editor->>Editor: Initialize encoder (gif.js/WebP/MP4)

    alt Export as GIF
        Editor->>GifLib: Create GIF encoder with settings {fps, quality}
        activate GifLib

        loop For each frame in trim range
            Editor->>Editor: Load frame image
            Editor->>Editor: Apply all edits (text, crop, filters, dimensions)
            Editor->>Editor: Draw to processing canvas
            Editor->>GifLib: addFrame(canvas, {delay})
            GifLib->>GifLib: Process frame
            Editor->>User: Update progress (frame X of Y)
        end

        GifLib->>GifLib: Render GIF
        GifLib-->>Editor: Return GIF blob
        deactivate GifLib
    else Export as WebP
        Editor->>Editor: Create WebP encoder
        loop For each frame
            Editor->>Editor: Process frame with edits
            Editor->>Editor: Encode frame as WebP
        end
        Editor->>Editor: Combine frames into animated WebP
        Editor->>Editor: Return WebP blob
    else Export as MP4
        Editor->>Editor: Create MP4 encoder
        loop For each frame
            Editor->>Editor: Process frame with edits
            Editor->>Editor: Encode frame for video
        end
        Editor->>Editor: Generate MP4 file
        Editor->>Editor: Return MP4 blob
    end

    Editor->>Editor: Create download link with blob
    Editor->>Browser: Trigger download (click hidden <a> element)
    Browser->>User: Save file dialog / Download

    Editor->>User: Show "Export Complete" message
    Editor->>User: Hide progress indicator
    deactivate Editor

    Note over User,Editor: Phase 7: Sharing (Optional)

    opt User wants to share
        User->>Editor: Click "Generate Link"
        activate Editor
        Editor->>Editor: Create shareable link from blob
        Editor->>User: Display link with copy button
        User->>Editor: Click "Copy Link"
        Editor->>Browser: Copy link to clipboard
        Browser-->>User: Link copied notification
        deactivate Editor
    end

    Note over User,GifLib: Process Complete
```

## Detailed Interaction Description

### Phase 1: Recording Initiation
1. User clicks the extension icon, opening the popup
2. Popup displays two recording options
3. User selects a recording mode
4. Popup queries the browser for the active tab information
5. Popup sends a message to the content script with the selected action
6. Popup closes itself

### Phase 2: Area Selection (Conditional)
7. Content script receives the startAreaSelection message
8. Creates and displays a transparent overlay on the page
9. User interacts with overlay (mousedown, mousemove, mouseup) to draw selection
10. Content script calculates area coordinates
11. Removes overlay and shows record button with area indicator

### Phase 3: Frame Capture
12. User clicks "Start Recording" button
13. Content script hides the area indicator to prevent it from appearing in screenshots
14. Creates a canvas element sized to the recording area
15. Initializes empty frames array and starts 15-second countdown
16. Displays recording controls (stop, cancel buttons, timer)
17. Begins capture loop running at 10 FPS (every 100ms):
    - Sends message to background script requesting screenshot
    - Background script calls chrome.tabs.captureVisibleTab()
    - Browser API returns screenshot as dataURL
    - Background script forwards dataURL to content script
    - Content script loads image and calculates scale factors
    - Draws image to canvas (crops to selected area if applicable)
    - Converts canvas to JPEG dataURL with 90% quality
    - Adds frame to array and logs progress
18. Loop continues until user stops or timer expires
19. If cancelled, clears frames and removes UI
20. Validates frames were captured
21. Saves frames array with metadata to Chrome storage
22. Opens edit page in new browser tab
23. Cleans up UI elements

### Phase 4: Editor Initialization
24. Browser loads edit.html
25. Editor page queries Chrome storage for capturedFrames data
26. Storage returns frame array with metadata
27. Editor initializes preview canvas with recorded dimensions
28. Sets default values for all edit settings
29. Loads first frame image and draws to canvas
30. Displays preview and shows all menu tabs to user

### Phase 5: Editing Operations
Users can perform multiple edits in any order:

**Text Editing:**
- User enters text and configures font properties
- Clicks "Add Text" button
- Editor creates text layer object with settings
- Adds to textLayers array
- Renders text overlay on canvas preview
- Shows text item in list for management

**Cropping:**
- User clicks "Enable Crop" button
- Editor draws interactive crop box on canvas
- User drags or resizes crop box
- Editor updates crop settings continuously
- Re-renders preview showing cropped area

**Filters:**
- User adjusts filter control sliders
- Editor updates filter settings object
- Applies CSS filters to canvas in real-time
- Preview updates to show filtered result

**Trimming:**
- User adjusts start/end frame sliders
- Editor updates trim range settings
- Recalculates and displays new duration
- Only selected frame range will be exported

**Dimensions:**
- User selects preset or custom dimensions
- Editor updates dimension settings
- Recalculates canvas size
- Re-renders preview at new dimensions

**Export Configuration:**
- User adjusts FPS and quality sliders
- Editor stores updated export settings
- These settings affect the final export quality and file size

### Phase 6: Export & Download
31. User clicks export button (GIF/WebP/MP4)
32. Editor displays progress indicator
33. Initializes appropriate encoder with user settings

**For GIF Export:**
- Creates gif.js encoder instance with FPS and quality
- Iterates through frame range (respecting trim settings):
  - Loads each frame image
  - Applies all edits: text overlays, crop, filters, dimension scaling
  - Draws final result to processing canvas
  - Adds frame to GIF encoder with delay
  - Updates progress display
- gif.js renders the complete GIF
- Returns GIF blob to editor

**For WebP/MP4 Export:**
- Similar process with format-specific encoder
- Processes all frames with edits
- Generates appropriate file format
- Returns blob to editor

34. Editor creates temporary download link
35. Triggers browser download by programmatically clicking link
36. Browser shows save dialog or downloads file
37. Editor displays completion message and hides progress

### Phase 7: Sharing (Optional)
38. User clicks "Generate Link" button
39. Editor creates shareable link from blob URL
40. Displays link with copy button
41. User clicks copy button
42. Editor copies link to system clipboard
43. Browser shows confirmation notification

## Component Responsibilities

| Component | Responsibilities |
|-----------|-----------------|
| **Popup UI** | • Display recording options<br/>• Query active tab<br/>• Send messages to content script<br/>• Close popup |
| **Content Script** | • Handle area selection<br/>• Manage recording UI<br/>• Capture frames via background script<br/>• Process and store frames<br/>• Open edit page |
| **Background Service** | • Bridge for tab capture API<br/>• Execute chrome.tabs.captureVisibleTab()<br/>• Return screenshot data |
| **Browser API** | • Provide tab information<br/>• Capture visible tab screenshots<br/>• Trigger file downloads<br/>• Clipboard operations |
| **Chrome Storage** | • Store captured frames temporarily<br/>• Provide frames to edit page<br/>• Clear data after use |
| **Edit Page** | • Load and display frames<br/>• Provide editing interface<br/>• Apply real-time preview<br/>• Process frames for export<br/>• Coordinate with encoders |
| **GIF.js Library** | • Encode frames to GIF format<br/>• Handle frame delays<br/>• Optimize GIF output<br/>• Return final GIF blob |

## Message Passing

| From | To | Message | Payload |
|------|----|---------| --------|
| Popup | Content Script | startAreaSelection | - |
| Popup | Content Script | startFullScreenRecording | - |
| Content Script | Background | captureVisibleTab | - |
| Background | Content Script | Response | {dataUrl: string} or {error: string} |

## Timing Considerations

- **Frame Capture Rate**: 10 FPS (100ms intervals)
- **Recording Duration**: Maximum 15 seconds (150 frames)
- **Screenshot Latency**: ~10-50ms per capture (varies by system)
- **Storage Operation**: ~100-500ms depending on frame count
- **GIF Generation**: ~1-10 seconds depending on frame count, dimensions, and quality
- **Preview Updates**: Real-time (<16ms) for smooth user experience
