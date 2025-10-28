# Quick Start Guide

## Get Up and Running in 5 Minutes

### Prerequisites
- Node.js 16+ installed
- Chrome browser
- Facebook account (for testing)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build the Extension
```bash
npm run build
```

### Step 3: Load in Chrome
1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `dist/` folder in this project

### Step 4: Test on Facebook Marketplace

#### Test Extraction (Proof Point 1)
1. Go to any Facebook Marketplace listing:
   - Example: `https://www.facebook.com/marketplace/item/123456789`
2. Click the extension icon in your toolbar
3. You should see: "Viewing Listing" with page type indicator
4. Click **"Extract Data"** button
5. Check console for extracted data (F12 → Console)
6. Review extracted data in popup

#### Test Repost (Proof Point 1)
1. After extracting data (above)
2. Click **"Repost This Ad"** button
3. Extension will navigate to create listing page
4. Wait for form to fill automatically
5. Review the filled form
6. **Do NOT click Publish yet** (manual review recommended for POC)

### Development Mode

For live reloading during development:

```bash
npm run dev
```

Then reload the extension in Chrome:
1. Go to `chrome://extensions/`
2. Click refresh icon on your extension

### Debugging

#### View Content Script Logs
1. Open Facebook Marketplace page
2. Press F12 (DevTools)
3. Go to Console tab
4. Look for messages prefixed with `[Content Script]`, `[FB Extractor]`, etc.

#### View Background Script Logs
1. Go to `chrome://extensions/`
2. Find "FB Marketplace POC"
3. Click "service worker" link
4. Console opens with background logs

#### Access Debug Functions
In the console on any FB Marketplace page:
```javascript
// Manual extraction test
window.__fbMarketplacePOC.extractData()

// Check page type
window.__fbMarketplacePOC.getPageType()

// Get current form state
window.__fbMarketplacePOC.getCurrentFormState()
```

### Common Issues

#### "Extension not loading"
- Check that you selected the `dist/` folder, not the root folder
- Run `npm run build` first
- Check for errors in `chrome://extensions/`

#### "No data extracted"
- Facebook's DOM structure may have changed
- Check browser console for errors
- Selectors in `fbSelectors.js` may need updating

#### "Form not filling"
- Make sure you're on the create listing page
- Check that extracted data exists
- Look for errors in console
- FB may have changed form structure

#### "Images not uploading"
- Check image URLs in extracted data
- FB CDN URLs may have changed format
- Check network tab for failed requests
- Verify DataTransfer API is working

### Testing Checklist

Before considering POC successful:

**Extraction Tests:**
- [ ] Extract title from listing
- [ ] Extract price correctly
- [ ] Extract full description
- [ ] Extract all images (URLs)
- [ ] Extract location
- [ ] Extract condition
- [ ] Extract category

**Form Filling Tests:**
- [ ] Navigate to create page
- [ ] Fill title field
- [ ] Fill price field
- [ ] Fill description
- [ ] Upload images
- [ ] Select category
- [ ] Select condition
- [ ] Fill location

**End-to-End Test:**
- [ ] Extract from existing listing
- [ ] Repost as new listing
- [ ] Verify all fields match
- [ ] Images display correctly
- [ ] Manual submission works

### Next Steps

Once basic POC is working:

1. **Test edge cases**:
   - Different categories (vehicles, electronics, etc.)
   - Listings with 1 image vs 10 images
   - Long descriptions
   - Special characters

2. **Refine selectors**:
   - Update `fbSelectors.js` based on actual DOM
   - Add more fallback selectors
   - Test on multiple listing types

3. **Implement cross-posting UI**:
   - Form for FB-specific fields
   - Category mapping interface
   - User input validation

4. **Integration planning**:
   - Review `INTEGRATION_GUIDE.md`
   - Plan backend changes
   - Design unified UI

### Getting Help

1. Check `README.md` for detailed documentation
2. Review `FACEBOOK_ANALYSIS.md` for technical details
3. See `INTEGRATION_GUIDE.md` for integration instructions
4. Check browser console for error messages

### Useful Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Build with watch mode (development)
npm run dev

# Clean build artifacts
npm run clean

# Clean and rebuild
npm run clean && npm run build
```

### File Structure Quick Reference

```
Important files to know:
├── src/
│   ├── utils/
│   │   ├── fbSelectors.js      ← Update selectors here
│   │   ├── fbExtractor.js      ← Extraction logic
│   │   ├── fbFormFiller.js     ← Form automation
│   │   └── fbImageHandler.js   ← Image pipeline
│   ├── content.js              ← Main content script
│   ├── background.js           ← Service worker
│   └── popup.jsx               ← UI components
├── manifest.json               ← Extension config
└── webpack.config.js           ← Build config
```

### Success Indicators

You'll know the POC is successful when:

1. ✅ Extension loads without errors
2. ✅ Visual indicator appears on FB Marketplace pages
3. ✅ Can extract data from any listing
4. ✅ Extracted data appears in popup
5. ✅ Can navigate to create page
6. ✅ Form fills automatically with extracted data
7. ✅ Images upload successfully
8. ✅ Form validates without errors
9. ✅ Manual submission creates listing

### Safety Notes

**For POC testing:**
- Test with non-critical listings
- Always manually review before publishing
- Don't rapid-fire create listings (risk of rate limiting)
- Use descriptive titles to identify test listings
- Delete test listings after verification

**Facebook TOS:**
- This tool is for legitimate reposting
- Don't spam or create duplicate listings
- Don't violate FB's community standards
- Respect rate limits

---

## Support

For issues or questions:
1. Check documentation files in this directory
2. Review browser console for errors
3. Test with different listings to isolate issues

Happy testing! 🚀
