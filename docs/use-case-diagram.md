# Use Case Diagram - snap2gif

This diagram shows the various use cases and interactions between the user and the snap2gif browser extension system.

```mermaid
%%{init: {'theme':'base'}}%%
graph TB
    subgraph "snap2gif Browser Extension"
        UC1[Select Recording Area]
        UC2[Record Full Screen]
        UC3[Start Recording]
        UC4[Stop Recording]
        UC5[Cancel Recording]
        UC6[Add Text to Frames]
        UC7[Crop Frames]
        UC8[Apply Filters]
        UC9[Trim Recording]
        UC10[Adjust Dimensions]
        UC11[Configure FPS & Quality]
        UC12[Preview Recording]
        UC13[Export as GIF]
        UC14[Export as WebP]
        UC15[Export as MP4]
        UC16[Download Recording]
        UC17[Share Recording Link]
    end

    User((User))

    User -->|initiates| UC1
    User -->|initiates| UC2
    User -->|initiates| UC3
    User -->|initiates| UC4
    User -->|initiates| UC5
    User -->|edits with| UC6
    User -->|edits with| UC7
    User -->|edits with| UC8
    User -->|edits with| UC9
    User -->|configures| UC10
    User -->|configures| UC11
    User -->|views| UC12
    User -->|exports to| UC13
    User -->|exports to| UC14
    User -->|exports to| UC15
    User -->|saves| UC16
    User -->|generates| UC17

    UC1 -.->|extends| UC3
    UC2 -.->|extends| UC3
    UC3 -->|produces| UC12
    UC4 -->|completes| UC12
    UC6 -.->|modifies| UC12
    UC7 -.->|modifies| UC12
    UC8 -.->|modifies| UC12
    UC9 -.->|modifies| UC12
    UC10 -.->|modifies| UC12
    UC11 -.->|affects| UC13
    UC11 -.->|affects| UC14
    UC11 -.->|affects| UC15
    UC13 -->|enables| UC16
    UC14 -->|enables| UC16
    UC15 -->|enables| UC16

    style User fill:#667eea,stroke:#333,stroke-width:3px,color:#fff
    style UC1 fill:#4CAF50,stroke:#333,stroke-width:2px
    style UC2 fill:#4CAF50,stroke:#333,stroke-width:2px
    style UC3 fill:#2196F3,stroke:#333,stroke-width:2px
    style UC4 fill:#2196F3,stroke:#333,stroke-width:2px
    style UC5 fill:#f44336,stroke:#333,stroke-width:2px
    style UC6 fill:#FF9800,stroke:#333,stroke-width:2px
    style UC7 fill:#FF9800,stroke:#333,stroke-width:2px
    style UC8 fill:#FF9800,stroke:#333,stroke-width:2px
    style UC9 fill:#FF9800,stroke:#333,stroke-width:2px
    style UC10 fill:#9C27B0,stroke:#333,stroke-width:2px
    style UC11 fill:#9C27B0,stroke:#333,stroke-width:2px
    style UC12 fill:#00BCD4,stroke:#333,stroke-width:2px
    style UC13 fill:#8BC34A,stroke:#333,stroke-width:2px
    style UC14 fill:#8BC34A,stroke:#333,stroke-width:2px
    style UC15 fill:#8BC34A,stroke:#333,stroke-width:2px
    style UC16 fill:#FFC107,stroke:#333,stroke-width:2px
    style UC17 fill:#FFC107,stroke:#333,stroke-width:2px
```

## Use Case Descriptions

### Recording Use Cases
- **UC1: Select Recording Area** - User draws a selection box to define the area to record
- **UC2: Record Full Screen** - User chooses to record the entire visible screen
- **UC3: Start Recording** - Begins capturing frames at specified FPS (up to 15 seconds)
- **UC4: Stop Recording** - User manually stops the recording before timeout
- **UC5: Cancel Recording** - User cancels the recording without saving

### Editing Use Cases
- **UC6: Add Text to Frames** - User adds custom text overlays with font, size, and color options
- **UC7: Crop Frames** - User crops the recorded frames to a specific region
- **UC8: Apply Filters** - User applies visual filters (brightness, contrast, saturation, blur, grayscale, sepia, invert)
- **UC9: Trim Recording** - User trims the start and end frames of the recording
- **UC10: Adjust Dimensions** - User changes output dimensions (original, 480x270, 500x500, 720x405, or custom)
- **UC11: Configure FPS & Quality** - User adjusts frames per second and quality settings

### Export Use Cases
- **UC12: Preview Recording** - User views the recording with all applied edits in real-time
- **UC13: Export as GIF** - User exports the recording as an animated GIF
- **UC14: Export as WebP** - User exports the recording as an animated WebP
- **UC15: Export as MP4** - User exports the recording as an MP4 video
- **UC16: Download Recording** - User downloads the exported file to their device
- **UC17: Share Recording Link** - User generates a shareable link for the recording

## Actor Description

**User**: The primary actor who interacts with the snap2gif browser extension to capture, edit, and share screen recordings as animated images or videos.
