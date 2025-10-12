# GIF Maker Extension - Installation Checklist

Use this checklist to verify your extension is properly set up and working.

## 📋 Pre-Installation

- [ ] Chrome browser installed (version 88 or higher)
- [ ] Developer mode can be enabled in Chrome
- [ ] All project files are present in the `gifmaker` folder

## 🎨 Icon Setup (Optional but Recommended)

- [ ] Open `icons/create-icons.html` in Chrome browser
- [ ] Click "Generate & Download Icons" button
- [ ] Download all three icons (16px, 48px, 128px)
- [ ] Move icons to the `icons/` folder in the project
- [ ] Icons named: `icon16.png`, `icon48.png`, `icon128.png`

**Note:** Extension works without custom icons, but they improve the appearance.

## 🔧 Installation Steps

- [ ] Open Chrome and navigate to `chrome://extensions/`
- [ ] Toggle "Developer mode" ON (top-right corner)
- [ ] Click "Load unpacked" button
- [ ] Navigate to and select the `gifmaker` folder
- [ ] Extension appears in the extensions list
- [ ] No errors shown on the extension card
- [ ] Extension icon appears in Chrome toolbar (next to address bar)

## ✅ Verification Steps

### Basic Verification
- [ ] Extension shows in `chrome://extensions/` without errors
- [ ] Extension icon is visible in toolbar
- [ ] Clicking icon opens the popup window
- [ ] Popup displays without errors
- [ ] Popup shows "GIF Maker" title
- [ ] Two buttons visible: "Select Area" and "Full Screen"

### Quick Functional Test
- [ ] Open any webpage (e.g., google.com)
- [ ] Click extension icon
- [ ] Click "Select Area" button
- [ ] Overlay appears on the page
- [ ] Can drag to select an area
- [ ] Selection shows dimensions
- [ ] "Cancel" button works
- [ ] "Record Selected Area" button appears

### Recording Test
- [ ] Start a recording (either mode)
- [ ] Timer appears and counts up
- [ ] Recording indicator is visible
- [ ] Can stop recording
- [ ] Editor opens in new tab
- [ ] Video preview loads (may be demo video)

### Editor Test
- [ ] Video player is visible
- [ ] Timeline slider works
- [ ] Can scrub through video
- [ ] Settings panel is visible
- [ ] Can change dimensions
- [ ] Can select format (GIF/WebP/WebM)
- [ ] Export button is visible

### Export Test
- [ ] Can export as GIF
- [ ] Progress bar shows during export
- [ ] File downloads successfully
- [ ] Downloaded file can be opened
- [ ] File is valid GIF/WebP/WebM

## 🐛 Troubleshooting Checks

If something isn't working:

- [ ] Check `chrome://extensions/` for error messages
- [ ] Right-click extension icon → "Inspect popup" → check Console tab
- [ ] Open editor page → Press F12 → check Console tab
- [ ] Verify all files are present in project folder
- [ ] Reload extension using the reload icon
- [ ] Try in a new browser window/tab

## 📝 Common Issues

### Extension won't load
- [ ] Verified `manifest.json` exists
- [ ] Checked for JSON syntax errors in manifest
- [ ] All folders are present (popup, content, editor, background, lib, utils, icons)

### Popup doesn't open
- [ ] Extension is enabled in `chrome://extensions/`
- [ ] No errors in extension list
- [ ] Tried reloading the extension

### Recording doesn't start
- [ ] Allowed screen sharing when browser prompted
- [ ] Using Chrome 88 or higher
- [ ] Tested on a regular webpage (not chrome:// pages)

### Export fails
- [ ] Checked browser console for errors (F12)
- [ ] Tried with shorter recording
- [ ] Tried different export format

## 🎉 Success Criteria

Your extension is working correctly if:

- ✅ Extension loads without errors
- ✅ Can open popup and see controls
- ✅ Can activate selection overlay
- ✅ Can select an area or choose full screen
- ✅ Recording starts (timer appears)
- ✅ Can stop recording
- ✅ Editor opens and displays
- ✅ Can export and download a file
- ✅ Downloaded file is valid and playable

## 📚 Next Steps

Once installation is verified:

- [ ] Read [README.md](README.md) for full documentation
- [ ] Review [QUICKSTART.md](QUICKSTART.md) for usage tips
- [ ] Try different export formats
- [ ] Experiment with editor settings
- [ ] Test trim and resize features
- [ ] Create your first real GIF!

## 🔄 Maintenance

For ongoing use:

- [ ] Bookmark `chrome://extensions/` for quick access
- [ ] Know how to reload extension after code changes
- [ ] Check console logs when troubleshooting
- [ ] Keep Chrome updated

## 📊 Testing Checklist

For thorough testing, see [TESTING.md](TESTING.md) which includes:
- 30+ test cases
- Edge case scenarios
- Performance testing
- Browser compatibility checks

---

**Installation Complete?** ✅

If all checkboxes are checked, you're ready to start creating GIFs! 🎬

**Need Help?**
- Check [README.md](README.md) for detailed documentation
- Review [TESTING.md](TESTING.md) for troubleshooting
- Look at browser console for error messages
- Verify all files are present in the project folder
