# Data Flow Diagram - snap2gif

This diagram illustrates how data flows through the snap2gif browser extension system from user input to final output.

```mermaid
%%{init: {'theme':'base'}}%%
flowchart TB
    subgraph External["External Entities"]
        User[👤 User]
        Browser[🌐 Browser Tab]
        FileSystem[💾 File System]
    end

    subgraph Level0["Level 0 - Context Diagram"]
        System[snap2gif Extension System]
    end

    subgraph Level1["Level 1 - Main Processes"]
        P1[📹 1.0<br/>Capture Process]
        P2[✏️ 2.0<br/>Edit Process]
        P3[🎬 3.0<br/>Export Process]
        P4[📤 4.0<br/>Share Process]
    end

    subgraph Storage["Data Stores"]
        DS1[(D1: Chrome Local Storage<br/>Frame Data)]
        DS2[(D2: Temporary Memory<br/>Edit Settings)]
        DS3[(D3: Canvas Buffer<br/>Preview Data)]
    end

    subgraph Level2["Level 2 - Capture Sub-processes"]
        P1_1[1.1 Selection Handler]
        P1_2[1.2 Frame Capturer]
        P1_3[1.3 Frame Encoder]
        P1_4[1.4 Storage Manager]
    end

    subgraph Level2Edit["Level 2 - Edit Sub-processes"]
        P2_1[2.1 Text Editor]
        P2_2[2.2 Crop Handler]
        P2_3[2.3 Filter Processor]
        P2_4[2.4 Trim Manager]
        P2_5[2.5 Dimension Scaler]
    end

    subgraph Level2Export["Level 2 - Export Sub-processes"]
        P3_1[3.1 GIF Generator]
        P3_2[3.2 WebP Generator]
        P3_3[3.3 MP4 Generator]
        P3_4[3.4 Download Manager]
    end

    %% User interactions
    User -->|Recording Settings| P1
    User -->|Edit Commands| P2
    User -->|Export Format| P3
    User -->|Share Request| P4

    %% Main process flow
    Browser -->|Screen Capture Data| P1
    P1 -->|Raw Frames| DS1
    DS1 -->|Stored Frames| P2
    P2 -->|Edited Frames| DS2
    P2 -->|Preview Data| DS3
    DS3 -->|Visual Feedback| User
    DS2 -->|Final Frame Data| P3
    P3 -->|Generated File| FileSystem
    P3 -->|File Blob| P4
    FileSystem -->|Downloaded File| User
    P4 -->|Shareable Link| User

    %% Capture sub-process flow
    P1 --> P1_1
    P1_1 -->|Area Coordinates| P1_2
    Browser -->|Screenshot Data| P1_2
    P1_2 -->|Raw Image Data| P1_3
    P1_3 -->|JPEG/PNG Frames| P1_4
    P1_4 -->|Frame Array + Metadata| DS1

    %% Edit sub-process flow
    P2 --> P2_1
    P2 --> P2_2
    P2 --> P2_3
    P2 --> P2_4
    P2 --> P2_5
    P2_1 -->|Frames + Text Overlays| DS2
    P2_2 -->|Cropped Frames| DS2
    P2_3 -->|Filtered Frames| DS2
    P2_4 -->|Trimmed Frame Range| DS2
    P2_5 -->|Scaled Frames| DS2

    %% Export sub-process flow
    P3 --> P3_1
    P3 --> P3_2
    P3 --> P3_3
    P3_1 -->|GIF Blob| P3_4
    P3_2 -->|WebP Blob| P3_4
    P3_3 -->|MP4 Blob| P3_4
    P3_4 -->|File Download| FileSystem

    %% Styling
    style User fill:#667eea,stroke:#333,stroke-width:3px,color:#fff
    style Browser fill:#4CAF50,stroke:#333,stroke-width:2px
    style FileSystem fill:#FF9800,stroke:#333,stroke-width:2px

    style P1 fill:#2196F3,stroke:#333,stroke-width:2px,color:#fff
    style P2 fill:#9C27B0,stroke:#333,stroke-width:2px,color:#fff
    style P3 fill:#f44336,stroke:#333,stroke-width:2px,color:#fff
    style P4 fill:#00BCD4,stroke:#333,stroke-width:2px,color:#fff

    style DS1 fill:#FFC107,stroke:#333,stroke-width:2px
    style DS2 fill:#FFC107,stroke:#333,stroke-width:2px
    style DS3 fill:#FFC107,stroke:#333,stroke-width:2px

    style P1_1 fill:#64B5F6,stroke:#333,stroke-width:1px
    style P1_2 fill:#64B5F6,stroke:#333,stroke-width:1px
    style P1_3 fill:#64B5F6,stroke:#333,stroke-width:1px
    style P1_4 fill:#64B5F6,stroke:#333,stroke-width:1px

    style P2_1 fill:#BA68C8,stroke:#333,stroke-width:1px
    style P2_2 fill:#BA68C8,stroke:#333,stroke-width:1px
    style P2_3 fill:#BA68C8,stroke:#333,stroke-width:1px
    style P2_4 fill:#BA68C8,stroke:#333,stroke-width:1px
    style P2_5 fill:#BA68C8,stroke:#333,stroke-width:1px

    style P3_1 fill:#E57373,stroke:#333,stroke-width:1px
    style P3_2 fill:#E57373,stroke:#333,stroke-width:1px
    style P3_3 fill:#E57373,stroke:#333,stroke-width:1px
    style P3_4 fill:#E57373,stroke:#333,stroke-width:1px
```

## Data Flow Description

### Level 0 - System Context
The snap2gif extension system receives recording settings and edit commands from the user, captures screen data from the browser, and produces downloadable files to the file system.

### Level 1 - Main Processes

#### 1.0 Capture Process
- **Input**: Recording settings (area/full screen), screen capture data
- **Output**: Raw frames stored in Chrome local storage
- **Description**: Captures browser tab screenshots at specified intervals and stores them as frame data

#### 2.0 Edit Process
- **Input**: Stored frames, edit commands (text, crop, filters, trim, dimensions)
- **Output**: Edited frames, preview data
- **Description**: Applies user-specified modifications to captured frames and generates real-time preview

#### 3.0 Export Process
- **Input**: Final frame data, export format (GIF/WebP/MP4), quality settings
- **Output**: Generated file blob
- **Description**: Converts edited frames into the selected output format with specified quality

#### 4.0 Share Process
- **Input**: Generated file blob, share request
- **Output**: Shareable link
- **Description**: Generates a shareable link for the exported recording

### Level 2 - Sub-processes

#### Capture Sub-processes (1.x)
- **1.1 Selection Handler**: Processes user's area selection coordinates
- **1.2 Frame Capturer**: Captures screenshots from browser at 10 FPS (default)
- **1.3 Frame Encoder**: Encodes raw image data to JPEG/PNG format
- **1.4 Storage Manager**: Saves frame array and metadata to Chrome local storage

#### Edit Sub-processes (2.x)
- **2.1 Text Editor**: Overlays text with custom font, size, and color
- **2.2 Crop Handler**: Crops frames to specified region
- **2.3 Filter Processor**: Applies visual filters (brightness, contrast, etc.)
- **2.4 Trim Manager**: Trims frame range (start/end)
- **2.5 Dimension Scaler**: Scales frames to target dimensions

#### Export Sub-processes (3.x)
- **3.1 GIF Generator**: Uses gif.js library to create animated GIF
- **3.2 WebP Generator**: Creates animated WebP format
- **3.3 MP4 Generator**: Generates MP4 video file
- **3.4 Download Manager**: Triggers browser download with generated file

### Data Stores

#### D1: Chrome Local Storage
- Stores captured frame data array
- Includes metadata: width, height, frame count
- Temporary storage cleared after export

#### D2: Temporary Memory
- Holds current edit settings and modified frames
- Active during edit session
- Not persisted beyond session

#### D3: Canvas Buffer
- Renders preview of current frame with all edits applied
- Updates in real-time as user makes changes
- Used for visual feedback loop

## Data Elements

| Data Element | Description | Format |
|--------------|-------------|--------|
| Frame Data | Individual screenshot capture | Base64 encoded JPEG/PNG |
| Area Coordinates | Selection region | {x, y, width, height} |
| Text Layer | Text overlay information | {text, font, size, color, position} |
| Crop Settings | Crop region | {x, y, width, height, enabled} |
| Filter Settings | Visual effect parameters | {brightness, contrast, saturation, blur, effects} |
| Trim Settings | Frame range | {startFrame, endFrame} |
| Dimension Settings | Output size | {mode, width, height} |
| Export Settings | Generation parameters | {fps, quality, format} |
| File Blob | Generated output file | Binary data (GIF/WebP/MP4) |
