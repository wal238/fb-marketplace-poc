# Facebook Marketplace POC - Chrome Extension

## Overview

This is a **proof-of-concept** Chrome extension for Facebook Marketplace integration, designed to prove two specific capabilities before integration into a larger Kijiji reposting extension:

1. **Proof Point 1**: Repost existing Facebook Marketplace ads
2. **Proof Point 2**: Cross-post listings from Kijiji to Facebook Marketplace

## Features

### ✅ Implemented

- **Data Extraction**: Extract listing data from Facebook Marketplace pages (title, price, description, images, location, etc.)
- **Form Automation**: Automated form filling with anti-detection techniques
- **Image Pipeline**: Download images from FB CDN → Convert to File objects → Upload programmatically
- **React UI**: Popup interface for controlling the extension
- **Page Detection**: Automatically detect what type of FB Marketplace page user is on
- **Platform Mapping**: Field mapping utilities for Kijiji ↔ Facebook conversions

### 🚧 To Be Implemented

- **Selector Refinement**: FB's selectors need testing and adjustment on real FB pages
- **Cross-posting UI**: User input form for FB-specific fields
- **Category Mapping**: Complete category mapping between platforms
- **Location Autocomplete**: Handle FB's location autocomplete properly
- **Error Handling**: Robust error handling and retry logic

## Project Structure

```
fb-marketplace-poc/
├── src/
│   ├── components/          # React components (for future expansion)
│   ├── utils/
│   │   ├── fbSelectors.js   # DOM selectors for FB pages
│   │   ├── fbExtractor.js   # Data extraction logic
│   │   ├── fbFormFiller.js  # Form automation with anti-detection
│   │   └── fbImageHandler.js # Image download/upload pipeline
│   ├── config/
│   │   ├── fbCategories.js  # Category mappings
│   │   └── platformMapper.js # Kijiji ↔ FB field mapping
│   ├── content.js           # Content script (runs on FB pages)
│   ├── background.js        # Service worker
│   ├── popup.jsx            # Popup UI (React)
│   ├── popup.html           # Popup HTML
│   └── popup.css            # Popup styles
├── icons/                   # Extension icons (to be added)
├── manifest.json            # Chrome extension manifest
├── webpack.config.js        # Webpack bundling config
└── package.json
```

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Build the Extension

```bash
npm run build
```

This creates a `dist/` folder with the bundled extension.

### 3. Load in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `dist/` folder

### 4. Test on Facebook Marketplace

Navigate to any Facebook Marketplace page and the extension should activate.

## Development

### Watch Mode

For development with auto-rebuild on changes:

```bash
npm run dev
```

### Clean Build

```bash
npm run clean
npm run build
```

## How to Use (POC Testing)

### Proof Point 1: Repost Existing FB Ad

1. Navigate to an existing Facebook Marketplace listing
2. Click the extension icon
3. Click "Extract Data" button
4. Review extracted data in popup
5. Click "Repost This Ad"
6. Extension will:
   - Navigate to create listing page
   - Fill form with extracted data
   - Upload images
   - Wait for manual review and submission

### Proof Point 2: Cross-post from Kijiji (Planned)

1. Have Kijiji ad data available
2. Navigate to Facebook Marketplace
3. Click "Cross-post from Kijiji"
4. Fill in FB-specific fields (category, delivery options, etc.)
5. Extension creates listing using combined data

## Technical Details

### Data Extraction Strategy

The extension uses multiple extraction methods:

1. **React Props Extraction**: Attempts to find data in React component props
2. **DOM Parsing**: Fallback to direct DOM element extraction
3. **JSON-LD**: Looks for structured data in script tags (future)

### Image Pipeline

```
FB CDN URL → fetch() → ArrayBuffer → Blob → File → DataTransfer API → input.files
```

Key features:
- Downloads images from FB's CDN
- Converts to File objects with proper MIME types
- Uses DataTransfer API to programmatically set file input
- Triggers React events for state updates

### Form Filling Anti-Detection

To avoid bot detection:

- **Random delays** between actions (1-2.5 seconds)
- **Character-by-character typing** with variable speed
- **Event simulation** (mousedown, mouseup, click)
- **Scroll into view** before interacting
- **React event triggering** (input, change, blur)

### Platform Field Mapping

Handles differences between platforms:

| Field | Kijiji | Facebook |
|-------|--------|----------|
| Title | No limit | 100 char max |
| Description | 5000 chars | 10,000 chars |
| Images | 10 max | 10 max |
| Price | Text with $ | Numeric only |
| Condition | Various | 4 options (New, Like New, Good, Fair) |

## Known Challenges

### 1. Facebook's Dynamic Selectors

**Challenge**: FB uses auto-generated class names that change frequently.

**Solution**:
- Use `aria-label` attributes (more stable)
- Use `data-*` attributes
- Provide fallback selector arrays

**Status**: ⚠️ Needs real-world testing and adjustment

### 2. React State Management

**Challenge**: FB forms update React state, not just DOM.

**Solution**:
- Trigger proper React events (`input`, `change`, `blur`)
- Use `document.execCommand` for contenteditable fields
- Wait for re-renders

**Status**: ✅ Implemented, needs testing

### 3. Image Upload Component

**Challenge**: FB may use custom upload component, not standard `<input type="file">`.

**Solution**:
- Look for hidden file inputs
- Click upload button to reveal input
- Use DataTransfer API for programmatic upload

**Status**: ✅ Implemented, needs testing

### 4. Location Autocomplete

**Challenge**: FB uses Google Places API with dropdown selection.

**Solution**:
- Type location into input
- Wait for suggestions to appear
- Programmatically click first suggestion

**Status**: ✅ Implemented, needs testing

### 5. Category Selection

**Challenge**: Multi-level category tree with dynamic subcategories.

**Solution**:
- Open category modal
- Use search input if available
- Match category text and click

**Status**: ✅ Implemented, needs category mapping completion

## Integration with Existing Kijiji Extension

### Shared Utilities

These modules can be reused from Kijiji extension:

- Image download/conversion logic (modify for FB CDN URLs)
- DataTransfer file upload technique
- Anti-detection timing utilities
- React component patterns

### FB-Specific Code

These modules are new for FB:

- `fbSelectors.js` - FB-specific DOM selectors
- `fbExtractor.js` - FB data extraction
- `fbFormFiller.js` - FB form automation
- `fbCategories.js` - FB category mappings

### Integration Plan

1. **Copy shared utilities** to common folder
2. **Adapt image handler** to support both Kijiji and FB CDN formats
3. **Create platform abstraction** layer for extraction/filling
4. **Unify UI** to support both platforms
5. **Add platform selector** in popup ("Post to Kijiji" vs "Post to Facebook")

## Testing Checklist

### Data Extraction
- [ ] Extract title correctly
- [ ] Extract price (handle various formats)
- [ ] Extract full description
- [ ] Extract all images (get high-quality URLs)
- [ ] Extract location
- [ ] Extract condition
- [ ] Extract category
- [ ] Handle listings with missing fields

### Form Filling
- [ ] Fill title without errors
- [ ] Fill price (numeric only)
- [ ] Fill description (handle long text)
- [ ] Select category from dropdown
- [ ] Select condition
- [ ] Fill location and handle autocomplete
- [ ] Upload images (all images appear)
- [ ] Form validates before submission

### Anti-Detection
- [ ] Delays feel natural (not too fast)
- [ ] Typing is character-by-character
- [ ] No rapid-fire actions
- [ ] Events trigger React state updates
- [ ] No console errors from FB

### Edge Cases
- [ ] Listings with 0 images
- [ ] Very long descriptions (>5000 chars)
- [ ] Special characters in title/description
- [ ] Multiple currency formats
- [ ] International locations
- [ ] Category not in mapping list

## Facebook Marketplace Analysis

### Required Fields (Basic Listing)

Based on FB Marketplace structure:

1. **Title** (required) - Max 100 characters
2. **Price** (required) - Numeric, can be "0" for free
3. **Category** (required) - From predefined list
4. **Condition** (required) - New / Used-Like New / Used-Good / Used-Fair
5. **Description** (optional but recommended) - Max 10,000 characters
6. **Location** (required) - City, State format with autocomplete
7. **Images** (required) - 1-10 images
8. **Delivery Options** (required) - Local pickup and/or Shipping

### FB-Specific Fields Not in Kijiji

- **Delivery/Shipping options** (checkboxes)
- **Meet-up preferences** (optional)
- **Product tags** (optional)
- **Availability** (Available / Sold / Pending)

### Selector Strategy

Priority order for finding elements:

1. `aria-label` attributes (most stable)
2. `data-*` attributes (FB-specific)
3. `role` attributes
4. Class names (last resort, change frequently)

### Category Structure

FB uses 2-level category hierarchy:
- **Parent Category** (e.g., "Vehicles")
  - **Subcategory** (e.g., "Cars & Trucks")

Some categories require additional fields (e.g., vehicles need make/model/year).

## Debugging

### Content Script Console

1. Open Facebook Marketplace page
2. Open Chrome DevTools (F12)
3. Check Console for `[Content Script]` messages
4. Access debug functions:
   ```javascript
   window.__fbMarketplacePOC.extractData()
   window.__fbMarketplacePOC.getPageType()
   ```

### Background Script Console

1. Go to `chrome://extensions/`
2. Find "FB Marketplace POC"
3. Click "service worker" link
4. Check Console for `[Background]` messages

### Visual Indicator

When extension loads on FB Marketplace page, you'll see a blue indicator in top-right corner showing:
- "FB Marketplace POC Active (listing_view)"
- "FB Marketplace POC Active (create_listing)"
- etc.

## Next Steps

1. **Test selectors** on real Facebook Marketplace pages
2. **Refine extraction logic** based on actual FB DOM structure
3. **Complete category mappings** for all Kijiji categories
4. **Implement cross-post UI** with user input form
5. **Add error handling** and retry logic
6. **Test on different listing types** (vehicles, electronics, etc.)
7. **Document FB's anti-bot measures** encountered
8. **Integrate with main Kijiji extension**

## License

MIT

## Notes

This is a **proof-of-concept**. Code is intentionally verbose with extensive comments for easy understanding and integration. Production version should optimize and remove debug logging.
