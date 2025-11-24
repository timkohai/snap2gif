# snap2gif Documentation

Welcome to the snap2gif browser extension documentation. This folder contains comprehensive diagrams that illustrate the architecture, design, and functionality of the extension.

## 📚 Documentation Contents

This documentation includes five detailed Mermaid diagrams that provide different perspectives on the system:

### 1. [Use Case Diagram](./use-case-diagram.md)
**Purpose**: Illustrates user interactions and system functionality

**What you'll find**:
- All available use cases (17 total)
- User interactions with the system
- Relationships between different use cases
- Detailed descriptions of each use case
- Recording, editing, and export capabilities

**When to use this**: To understand what features the extension offers and how users interact with it.

---

### 2. [Data Flow Diagram](./data-flow-diagram.md)
**Purpose**: Shows how data moves through the system

**What you'll find**:
- Three-level DFD (Context, Main Processes, Sub-processes)
- Data stores (Chrome Storage, Memory, Canvas Buffer)
- External entities (User, Browser, File System)
- Detailed data element specifications
- Data transformation processes

**When to use this**: To understand data movement, storage, and transformation throughout the application lifecycle.

---

### 3. [Flowchart Diagram](./flowchart-diagram.md)
**Purpose**: Maps the complete user journey and decision logic

**What you'll find**:
- Step-by-step process flow from start to finish
- Decision points and branching logic
- Error handling paths
- Nine distinct phases (Initiation → Export)
- Detailed process descriptions for each step

**When to use this**: To understand the complete user flow and decision-making logic in the application.

---

### 4. [Sequence Diagram](./sequence-diagram.md)
**Purpose**: Shows time-ordered interactions between components

**What you'll find**:
- Seven phases of operation
- Component communication patterns
- Message passing protocols
- Timing considerations
- Detailed interaction descriptions

**When to use this**: To understand how components communicate over time and the sequence of operations during recording, editing, and exporting.

---

### 5. [Component Diagram](./component-diagram.md)
**Purpose**: Illustrates system architecture and component relationships

**What you'll find**:
- Layered architecture (UI, Business Logic, Service, External)
- 15+ component descriptions with responsibilities
- Component interfaces and dependencies
- Communication patterns
- Data structures and APIs
- Security and performance considerations

**When to use this**: To understand the system architecture, component responsibilities, and how everything fits together.

---

## 🎯 Quick Navigation Guide

**If you want to...**
- Understand what the extension can do → Start with [Use Case Diagram](./use-case-diagram.md)
- Learn how data flows → Check [Data Flow Diagram](./data-flow-diagram.md)
- Follow the user journey → Read [Flowchart Diagram](./flowchart-diagram.md)
- See component interactions → Review [Sequence Diagram](./sequence-diagram.md)
- Understand the architecture → Study [Component Diagram](./component-diagram.md)

---

## 🔍 System Overview

**snap2gif** is a browser extension that allows users to:
1. **Capture** screen recordings (full screen or selected area)
2. **Edit** recordings with text, crops, filters, trim, and dimension adjustments
3. **Export** as GIF, WebP, or MP4 format
4. **Share** with downloadable files or shareable links

---

## 🏗️ Architecture Summary

The extension follows a **layered architecture** pattern:

```
┌─────────────────────────────────────┐
│         UI Layer                    │
│  (Popup, Content UI, Edit Page)    │
└─────────────────────────────────────┘
           ↓ ↑
┌─────────────────────────────────────┐
│      Business Logic Layer           │
│  (Recording, Edit, Export Engines)  │
└─────────────────────────────────────┘
           ↓ ↑
┌─────────────────────────────────────┐
│       Service Layer                 │
│  (Background, Storage Services)     │
└─────────────────────────────────────┘
           ↓ ↑
┌─────────────────────────────────────┐
│       Browser APIs                  │
│  (Tabs, Storage, Runtime, etc.)    │
└─────────────────────────────────────┘
```

---

## 📊 Diagram Statistics

| Diagram | File Size | Sections | Key Concepts |
|---------|-----------|----------|--------------|
| Use Case | 4.4 KB | 4 | 17 use cases, 1 actor |
| Data Flow | 7.4 KB | 5 | 3 DFD levels, 3 data stores, 10+ processes |
| Flowchart | 11 KB | 11 | 9 phases, 39 steps, 9 decision points |
| Sequence | 15 KB | 8 | 7 phases, 8 components, 40+ interactions |
| Component | 19 KB | 18 | 4 layers, 15 components, 4 API types |

**Total Documentation**: ~57 KB of detailed technical documentation

---

## 🎨 Diagram Rendering

All diagrams use **Mermaid** syntax, which can be rendered by:
- GitHub (native support)
- GitLab (native support)
- VS Code (with Mermaid extension)
- Markdown preview tools (with Mermaid support)
- Online Mermaid editors (https://mermaid.live)

---

## 🚀 Technology Stack

### Core Technologies
- **Manifest V3** - Chrome Extension framework
- **JavaScript ES6+** - Main programming language
- **HTML5 Canvas** - Frame rendering and processing
- **Chrome Storage API** - Temporary data storage

### External Libraries
- **gif.js** - GIF encoding with web worker support
- **Web Workers** - Non-blocking GIF generation

### Browser APIs Used
- `chrome.tabs` - Tab management and screenshot capture
- `chrome.storage` - Local data storage
- `chrome.runtime` - Message passing and extension management
- Content Scripts - Page interaction and UI injection

---

## 📝 Version Information

**Extension Version**: 1.0
**Manifest Version**: 3
**Documentation Created**: November 2024

---

## 🔗 Related Files

- **Source Code**: `../` (parent directory)
- **Manifest**: `../manifest.json`
- **Popup**: `../popup/`
- **Content Script**: `../content/`
- **Background Service**: `../background/`
- **Editor**: `../edit/`
- **Libraries**: `../lib/`

---

## 📄 License

This documentation is part of the snap2gif browser extension project.

---

## 🤝 Contributing

When contributing to this project, please ensure that:
1. Documentation stays synchronized with code changes
2. Diagrams are updated when architecture changes
3. New features are reflected in use case and flowchart diagrams
4. Component changes update the component diagram

---

## 💡 Tips for Reading Diagrams

1. **Start with the big picture** - Read the overview sections first
2. **Follow the colors** - Components are color-coded by type/layer
3. **Check the legends** - Each diagram has detailed descriptions
4. **Use multiple diagrams** - Cross-reference for complete understanding
5. **Zoom in on Mermaid** - Use Mermaid Live Editor for interactive exploration

---

## 📞 Support

For questions about the architecture or documentation:
- Review all five diagrams for comprehensive understanding
- Check code comments in source files
- Refer to component interface descriptions in the component diagram
- Follow sequence diagrams for understanding message flows

---

**Happy coding! 🎉**
