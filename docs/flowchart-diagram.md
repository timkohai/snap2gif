# Flowchart Diagram - snap2gif

This flowchart illustrates the complete user journey and decision logic flow through the snap2gif extension.

```mermaid
%%{init: {'theme':'base'}}%%
flowchart TD
    Start([👤 User Opens Extension]) --> ShowPopup[Display Popup Menu]

    ShowPopup --> ChooseMode{Choose Recording Mode}

    ChooseMode -->|Select Area| AreaSelection[Enable Area Selection Overlay]
    ChooseMode -->|Full Screen| ShowRecordBtn[Show Record Button]

    AreaSelection --> UserDraws[User Draws Selection Box]
    UserDraws --> AreaSelected{Area Selected?}

    AreaSelected -->|Yes| ShowRecordBtn
    AreaSelected -->|No| AreaSelection

    ShowRecordBtn --> ShowIndicator[Display Recording Area Indicator]
    ShowIndicator --> WaitRecord{User Action?}

    WaitRecord -->|Click Record| StartRecording[Initialize Recording]
    WaitRecord -->|Click Cancel| CancelSetup[Remove UI Elements]

    CancelSetup --> End1([End])

    StartRecording --> HideIndicator[Hide Area Indicator]
    HideIndicator --> CreateCanvas[Create Canvas with Dimensions]
    CreateCanvas --> InitCapture[Initialize Frame Capture]
    InitCapture --> StartTimer[Start 15s Countdown Timer]
    StartTimer --> ShowControls[Display Recording Controls]
    ShowControls --> CaptureLoop[Start Capturing Frames at 10 FPS]

    CaptureLoop --> CaptureFrame[Capture Browser Screenshot]
    CaptureFrame --> ProcessFrame[Process & Crop Frame if Needed]
    ProcessFrame --> StoreFrame[Store Frame in Array]
    StoreFrame --> CheckStatus{Recording Status?}

    CheckStatus -->|Timer Expired| StopCapture[Stop Capturing]
    CheckStatus -->|User Stops| StopCapture
    CheckStatus -->|User Cancels| CancelRecording[Clear Frames & Stop]
    CheckStatus -->|Continue| CaptureLoop

    CancelRecording --> CleanupUI1[Remove UI Elements]
    CleanupUI1 --> End2([End])

    StopCapture --> CheckFrames{Frames Captured > 0?}

    CheckFrames -->|No| ShowError[Show Error Message]
    CheckFrames -->|Yes| SaveStorage[Save Frames to Chrome Storage]

    ShowError --> CleanupUI2[Remove UI Elements]
    CleanupUI2 --> End3([End])

    SaveStorage --> OpenEditPage[Open Edit Page in New Tab]
    OpenEditPage --> LoadEdit[Load Edit Page]

    LoadEdit --> LoadFrames[Load Frames from Storage]
    LoadFrames --> InitEditor[Initialize Editor Canvas]
    InitEditor --> SetDefaults[Set Default Edit Settings]
    SetDefaults --> ShowPreview[Display First Frame Preview]
    ShowPreview --> EditMenu[Show Edit Menu Tabs]

    EditMenu --> WaitEdit{User Editing?}

    WaitEdit -->|Add Text| AddText[Add Text Layer to Frames]
    WaitEdit -->|Crop| EnableCrop[Enable Crop Tool]
    WaitEdit -->|Apply Filters| ApplyFilters[Apply Visual Filters]
    WaitEdit -->|Trim| TrimFrames[Set Start/End Frame Range]
    WaitEdit -->|Adjust Size| ChangeDimensions[Change Output Dimensions]
    WaitEdit -->|Configure| SetExportSettings[Set FPS & Quality]
    WaitEdit -->|Export| ExportDecision{Select Export Format}

    AddText --> UpdatePreview[Update Preview Canvas]
    EnableCrop --> UpdatePreview
    ApplyFilters --> UpdatePreview
    TrimFrames --> UpdatePreview
    ChangeDimensions --> UpdatePreview
    SetExportSettings --> UpdatePreview
    UpdatePreview --> WaitEdit

    ExportDecision -->|GIF| GenerateGIF[Generate GIF using gif.js]
    ExportDecision -->|WebP| GenerateWebP[Generate WebP Animation]
    ExportDecision -->|MP4| GenerateMP4[Generate MP4 Video]

    GenerateGIF --> ShowProgress[Show Progress Indicator]
    GenerateWebP --> ShowProgress
    GenerateMP4 --> ShowProgress

    ShowProgress --> ProcessFrames[Process All Frames with Edits]
    ProcessFrames --> EncodeFile[Encode to Selected Format]
    EncodeFile --> CreateBlob[Create File Blob]
    CreateBlob --> TriggerDownload[Trigger Browser Download]
    TriggerDownload --> FileDownloaded{File Downloaded?}

    FileDownloaded -->|Yes| SharePrompt{Share Recording?}
    FileDownloaded -->|No| ShowDownloadError[Show Error Message]

    ShowDownloadError --> WaitEdit

    SharePrompt -->|Yes| GenerateLink[Generate Shareable Link]
    SharePrompt -->|No| ExportComplete([🎉 Export Complete])

    GenerateLink --> DisplayLink[Display Link with Copy Button]
    DisplayLink --> ExportComplete

    %% Styling
    style Start fill:#667eea,stroke:#333,stroke-width:3px,color:#fff
    style End1 fill:#f44336,stroke:#333,stroke-width:2px,color:#fff
    style End2 fill:#f44336,stroke:#333,stroke-width:2px,color:#fff
    style End3 fill:#f44336,stroke:#333,stroke-width:2px,color:#fff
    style ExportComplete fill:#4CAF50,stroke:#333,stroke-width:3px,color:#fff

    style ShowPopup fill:#2196F3,stroke:#333,stroke-width:2px
    style ChooseMode fill:#FF9800,stroke:#333,stroke-width:2px
    style AreaSelection fill:#9C27B0,stroke:#333,stroke-width:2px
    style ShowRecordBtn fill:#9C27B0,stroke:#333,stroke-width:2px
    style StartRecording fill:#4CAF50,stroke:#333,stroke-width:2px
    style CaptureLoop fill:#00BCD4,stroke:#333,stroke-width:2px
    style SaveStorage fill:#8BC34A,stroke:#333,stroke-width:2px
    style OpenEditPage fill:#673AB7,stroke:#333,stroke-width:2px
    style LoadEdit fill:#3F51B5,stroke:#333,stroke-width:2px
    style EditMenu fill:#2196F3,stroke:#333,stroke-width:2px
    style UpdatePreview fill:#00BCD4,stroke:#333,stroke-width:2px
    style GenerateGIF fill:#E91E63,stroke:#333,stroke-width:2px
    style GenerateWebP fill:#E91E63,stroke:#333,stroke-width:2px
    style GenerateMP4 fill:#E91E63,stroke:#333,stroke-width:2px
    style TriggerDownload fill:#4CAF50,stroke:#333,stroke-width:2px

    style AreaSelected fill:#FFC107,stroke:#333,stroke-width:2px
    style WaitRecord fill:#FFC107,stroke:#333,stroke-width:2px
    style CheckStatus fill:#FFC107,stroke:#333,stroke-width:2px
    style CheckFrames fill:#FFC107,stroke:#333,stroke-width:2px
    style WaitEdit fill:#FFC107,stroke:#333,stroke-width:2px
    style ExportDecision fill:#FFC107,stroke:#333,stroke-width:2px
    style FileDownloaded fill:#FFC107,stroke:#333,stroke-width:2px
    style SharePrompt fill:#FFC107,stroke:#333,stroke-width:2px

    style ShowError fill:#f44336,stroke:#333,stroke-width:2px
    style CancelSetup fill:#f44336,stroke:#333,stroke-width:2px
    style CancelRecording fill:#f44336,stroke:#333,stroke-width:2px
```

## Flowchart Process Description

### 1. Recording Initiation Phase
1. **User Opens Extension** - User clicks the snap2gif extension icon in the browser toolbar
2. **Display Popup Menu** - Extension popup displays with two recording options
3. **Choose Recording Mode** - Decision point: Select Area or Full Screen
   - If Select Area → Enable area selection overlay
   - If Full Screen → Show record button directly

### 2. Area Selection Phase (Optional)
4. **Enable Area Selection Overlay** - Transparent overlay appears over the page
5. **User Draws Selection Box** - User clicks and drags to define recording area
6. **Area Selected?** - Decision point: Valid area selected?
   - If No → Return to area selection
   - If Yes → Proceed to record button

### 3. Recording Setup Phase
7. **Show Record Button** - Display start recording and cancel buttons
8. **Display Recording Area Indicator** - Red border shows the area to be recorded
9. **User Action?** - Decision point: Record or Cancel?
   - If Cancel → Remove UI and end
   - If Record → Start recording

### 4. Frame Capture Phase
10. **Initialize Recording** - Hide indicator, create canvas, set up capture mechanism
11. **Start 15s Countdown Timer** - Begin countdown from 15 seconds
12. **Display Recording Controls** - Show stop, cancel buttons and timer
13. **Start Capturing Frames** - Begin capture loop at 10 FPS
14. **Capture Browser Screenshot** - Request screenshot from background script
15. **Process & Crop Frame** - Apply area crop if needed, scale to canvas size
16. **Store Frame in Array** - Add processed frame to captured frames array
17. **Recording Status?** - Decision point: Continue, stop, cancel, or timeout?
   - If Continue → Capture next frame
   - If Stop/Timeout → Stop capturing
   - If Cancel → Clear frames and end

### 5. Storage & Transition Phase
18. **Stop Capturing** - End frame capture loop
19. **Frames Captured > 0?** - Decision point: Any frames captured?
   - If No → Show error and end
   - If Yes → Save to storage
20. **Save Frames to Chrome Storage** - Store frame array with metadata
21. **Open Edit Page in New Tab** - Launch editor interface

### 6. Editor Initialization Phase
22. **Load Edit Page** - Editor HTML loads with all UI components
23. **Load Frames from Storage** - Retrieve saved frame data
24. **Initialize Editor Canvas** - Set up preview canvas with frame dimensions
25. **Set Default Edit Settings** - Initialize all editing parameters
26. **Display First Frame Preview** - Show initial preview of recording
27. **Show Edit Menu Tabs** - Display text, crop, filters, trim, dimensions, export tabs

### 7. Editing Phase
28. **User Editing?** - Decision point: What edit action?
   - **Add Text** → Add text layer with font, size, color settings
   - **Crop** → Enable crop tool for region selection
   - **Apply Filters** → Adjust brightness, contrast, saturation, blur, effects
   - **Trim** → Set start and end frame range
   - **Adjust Size** → Change output dimensions
   - **Configure** → Set FPS and quality parameters
   - **Export** → Proceed to export
29. **Update Preview Canvas** - Re-render preview with current edits

### 8. Export Phase
30. **Select Export Format** - Decision point: GIF, WebP, or MP4?
31. **Generate File** - Process frames with all edits using selected encoder
32. **Show Progress Indicator** - Display generation progress to user
33. **Process All Frames** - Apply all edits (text, crop, filters, trim, dimensions)
34. **Encode to Selected Format** - Use appropriate encoder (gif.js, WebP, MP4)
35. **Create File Blob** - Generate binary file data
36. **Trigger Browser Download** - Initiate file download

### 9. Completion Phase
37. **File Downloaded?** - Decision point: Download successful?
   - If No → Show error and return to editing
   - If Yes → Prompt for sharing
38. **Share Recording?** - Decision point: Generate share link?
   - If Yes → Generate and display shareable link
   - If No → Export complete
39. **Export Complete** - Process successfully finished

## Decision Points Summary

| Decision Point | Options | Description |
|----------------|---------|-------------|
| Choose Recording Mode | Select Area / Full Screen | Determines recording region |
| Area Selected? | Yes / No | Validates area selection |
| User Action? | Record / Cancel | Start or abort recording setup |
| Recording Status? | Continue / Stop / Cancel / Timeout | Controls frame capture loop |
| Frames Captured > 0? | Yes / No | Validates recording success |
| User Editing? | Multiple edit actions / Export | Edit menu selection |
| Select Export Format | GIF / WebP / MP4 | Output format selection |
| File Downloaded? | Yes / No | Download success validation |
| Share Recording? | Yes / No | Optional sharing feature |

## Error Handling

- **No Area Selected** - Returns user to area selection overlay
- **No Frames Captured** - Displays error message and cleans up UI
- **Download Failed** - Shows error and returns to edit menu
- **User Cancels** - Properly cleans up all UI elements and data at any stage
