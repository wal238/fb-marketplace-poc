# Repost Feature - Implementation Guide

## 🎯 Overview

The extension now automatically injects **"Repost" buttons** into your Facebook Marketplace listings on the "Your Listings" page (`/marketplace/you/selling`).

## ✨ How It Works

### User Flow:

1. **Navigate to Your Listings**
   - Go to: `https://www.facebook.com/marketplace/you/selling`

2. **Repost Buttons Appear**
   - Extension automatically injects a "Repost" button into each listing card
   - Button appears alongside "Mark as sold", "Boost listing", "Share"

3. **Click Repost**
   - Extension extracts all data from the listing
   - Navigates to create page
   - Auto-fills the form with extracted data
   - User reviews and submits

### Technical Flow:

```
[Your Listings Page]
     ↓
User clicks "Repost" button
     ↓
Navigate to listing page (with ?repost=true)
     ↓
Extract listing data
     ↓
Store data in chrome.storage.local
     ↓
Navigate to create page (with ?repost=true)
     ↓
Auto-fill form with stored data
     ↓
User reviews and submits
```

## 🔧 Implementation Details

### Files Created/Modified:

1. **[src/utils/fbButtonInjector.js](src/utils/fbButtonInjector.js)** (NEW)
   - Injects repost buttons
   - Handles repost workflow
   - Manages notifications

2. **[src/content.js](src/content.js)** (UPDATED)
   - Imports button injector
   - Initializes on "Your Listings" page
   - Handles repost flows

### Key Functions:

#### `initializeButtonInjection()`
- Checks if on "Your Listings" page
- Injects buttons into all visible listings
- Sets up MutationObserver for dynamic content
- Handles infinite scroll

#### `injectRepostButton()`
- Creates button matching Facebook's style
- Inserts into action button container
- Adds click handler

#### `handleRepostClick()`
- Extracts listing URL
- Navigates to listing with `?repost=true` flag
- Triggers extraction flow

#### `handleRepostFromListing()`
- Detects `?repost=true` in URL
- Extracts listing data
- Stores in chrome.storage
- Navigates to create page

#### `handleAutoFillOnCreate()`
- Detects `?repost=true` on create page
- Retrieves stored data
- Auto-fills form
- Shows notifications

## 🎨 Button Styling

The "Repost" button matches Facebook's native button style:

```html
<div class="x78zum5 xdt5ytf x1iyjqo2 x1xegmmw x1y1aw1k">
  <div aria-label="Repost [Title]" role="button">
    <!-- Icon and text -->
    <span>Repost</span>
  </div>
</div>
```

### Classes Used:
- Matches Facebook's existing action buttons
- Uses same icon sprite
- Hover effects included

## 📍 Page Detection

### Your Listings Page
```javascript
function isYourListingsPage() {
  return window.location.href.includes('/marketplace/you/selling');
}
```

### Page Types:
- `your_listings` - /marketplace/you/selling
- `listing_view` - /marketplace/item/[id]
- `create_listing` - /marketplace/create
- `marketplace_browse` - /marketplace

## 🔄 Repost Workflow States

### State 1: Button Injection
```javascript
// On /marketplace/you/selling
initializeButtonInjection()
  → injectRepostButtons()
  → Button added to each card
```

### State 2: Click Handler
```javascript
// User clicks "Repost"
handleRepostClick()
  → Get listing URL
  → Navigate to listing + ?repost=true
```

### State 3: Data Extraction
```javascript
// On listing page with ?repost=true
handleRepostFromListing()
  → extractAllData()
  → Save to chrome.storage.local
  → Navigate to create + ?repost=true
```

### State 4: Form Fill
```javascript
// On create page with ?repost=true
handleAutoFillOnCreate()
  → Get from chrome.storage.local
  → fillMarketplaceForm()
  → User reviews & submits
```

## 🎯 Button Location Logic

### Finding the Actions Container:

The extension looks for:
1. Parent div: `.x9f619.x1ja2u2z`
2. Actions div: `.x78zum5.x1a02dak.x18a7wqs.xkwlqfy`
3. First action button: `.x78zum5.xdt5ytf.x1iyjqo2`

Inserts "Repost" button before the first action.

### HTML Structure:
```html
<div class="listing-card">
  <div class="image">...</div>
  <div class="details">...</div>
  <div class="actions">  ← This is where we inject
    <div>Repost</div>      ← Our button (NEW)
    <div>Mark as sold</div>
    <div>Boost listing</div>
    <div>Share</div>
    <div>More options</div>
  </div>
</div>
```

## 🔔 Notifications

Custom notifications show workflow progress:

```javascript
showNotification('Extracting listing data...', 'info');
showNotification('Form filled! Please review.', 'success');
showNotification('Error: ...', 'error');
```

### Notification Styles:
- **Info**: Blue (#3498db)
- **Success**: Green (#27ae60)
- **Error**: Red (#e74c3c)

Position: Fixed top-right
Duration: 4 seconds
Animation: Slide in/out

## 🐛 Edge Cases Handled

### 1. Dynamic Content Loading
- MutationObserver watches for new listings
- Debounced injection (500ms delay)
- Scroll listener for infinite scroll

### 2. Duplicate Injection Prevention
```javascript
if (card.dataset.repostButtonInjected === 'true') {
  return; // Skip
}
card.dataset.repostButtonInjected = 'true';
```

### 3. Missing Listing URL
- Checks multiple locations for link
- Traverses parent structure
- Falls back gracefully with error

### 4. Storage Cleanup
```javascript
// After auto-fill completes
chrome.storage.local.remove(['repostData', 'pendingRepostId']);
```

## 🧪 Testing Checklist

### Test on Your Listings Page:
- [ ] Navigate to `/marketplace/you/selling`
- [ ] See "Repost" button on each listing
- [ ] Button styled like other actions
- [ ] Button doesn't duplicate on scroll

### Test Repost Flow:
- [ ] Click "Repost" button
- [ ] See "Extracting data..." notification
- [ ] Navigate to listing page
- [ ] See "Opening listing..." notification
- [ ] Navigate to create page
- [ ] See "Filling form..." notification
- [ ] Form auto-fills with correct data

### Test Edge Cases:
- [ ] Scroll down (infinite scroll)
- [ ] New listings appear
- [ ] Buttons inject automatically
- [ ] No duplicate buttons
- [ ] Error if listing URL not found

## 🚀 Usage Instructions for Users

1. **Install Extension**
   - Load unpacked in Chrome
   - Extension icon appears

2. **Go to Your Listings**
   - Click "Marketplace" on Facebook
   - Click "You" → "Selling"

3. **Click Repost**
   - Find the listing you want to repost
   - Click the "Repost" button
   - Wait for automation to complete

4. **Review & Submit**
   - Form will be pre-filled
   - Review all fields
   - Make any adjustments
   - Click "Publish"

## 🔧 Customization Options

### Change Button Text:
```javascript
// In createRepostButton()
<span>Repost</span>  // Change this
```

### Change Button Icon:
```javascript
// Update background-position in style attribute
style="background-position: 0px -216px;"
```

### Change Notification Duration:
```javascript
// In showNotification()
setTimeout(() => notification.remove(), 4000); // 4 seconds
```

### Disable Auto-Fill:
```javascript
// In init()
// Comment out:
// if (isCreateListingPage()) {
//   handleAutoFillOnCreate();
// }
```

## 📊 Monitoring & Debugging

### Console Logs:
```javascript
[Button Injector] Initializing on "Your Listings" page
[Button Injector] Injecting repost buttons...
[Button Injector] Injected 5 repost buttons
[Button Injector] Repost clicked for: Test Item
[Button Injector] Listing URL: https://...
[Button Injector] Handling repost flow from listing page
[Button Injector] Data extracted: {...}
[Button Injector] Handling auto-fill on create page
```

### Chrome Storage:
```javascript
// Check stored data
chrome.storage.local.get(['repostData'], (result) => {
  console.log('Stored repost data:', result.repostData);
});
```

### Debug in Console:
```javascript
// On any FB Marketplace page
window.__fbMarketplacePOC.extractData()
```

## 🎨 Visual Indicators

### Button Added:
- "Repost" button appears in actions row
- Matches Facebook's button styling
- Hover effect changes background

### Workflow Notifications:
- Blue banner: "Extracting data..."
- Blue banner: "Opening listing..."
- Green banner: "Form filled! Please review."
- Red banner: "Error: ..."

## 🔒 Privacy & Permissions

### Data Stored:
- `repostData`: Extracted listing data (temporary)
- `pendingRepostId`: Listing ID being reposted (temporary)

### Storage Duration:
- Cleared after form fill completes
- Or after 1 hour (automatic cleanup)

### Permissions Used:
- `storage` - For temporary data storage
- `tabs` - For navigation between pages

## ⚡ Performance Considerations

### Injection Optimization:
- Debounced: 500ms delay after DOM changes
- Throttled: 1 injection per second max on scroll
- Skip already-injected buttons

### Memory Management:
- MutationObserver only on "Your Listings" page
- Observers disconnected when leaving page
- Storage cleared after use

## 🐛 Known Issues & Limitations

### Issue 1: Slow Page Load
- **Problem**: Auto-fill happens before form loads
- **Solution**: Added 3-second delay
- **Future**: Detect form readiness

### Issue 2: Missing Listing URL
- **Problem**: Card structure varies
- **Solution**: Multiple fallback selectors
- **Future**: More robust URL detection

### Issue 3: Dynamic Class Names
- **Problem**: Facebook changes classes frequently
- **Solution**: Use aria-labels and structure
- **Future**: Add more fallback strategies

## 🔄 Future Enhancements

### Planned Features:
- [ ] Bulk repost (select multiple listings)
- [ ] Schedule repost for later
- [ ] Edit before repost (inline editor)
- [ ] Repost to different category
- [ ] Track repost history
- [ ] Auto-delete old listing after repost

### Improvements:
- [ ] Faster form detection
- [ ] Better error recovery
- [ ] Progress indicator
- [ ] Undo button
- [ ] Keyboard shortcuts

## 📖 Related Documentation

- **[REAL_SELECTORS.md](REAL_SELECTORS.md)** - Selector reference
- **[FACEBOOK_ANALYSIS.md](FACEBOOK_ANALYSIS.md)** - Technical analysis
- **[QUICKSTART.md](QUICKSTART.md)** - Getting started guide

---

## ✅ Summary

The repost feature provides a **one-click solution** to duplicate existing Facebook Marketplace listings:

1. ✅ Automatic button injection on "Your Listings" page
2. ✅ Full workflow automation (extract → navigate → fill)
3. ✅ User notifications for progress feedback
4. ✅ Error handling and recovery
5. ✅ Matches Facebook's native UI styling

**Ready to test!** Navigate to your listings and click "Repost". 🚀
