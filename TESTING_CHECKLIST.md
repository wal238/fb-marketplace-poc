# Repost Feature Testing Checklist

## Pre-Testing Setup

- [ ] Extension built successfully (`npm run build`)
- [ ] Extension loaded in Chrome (`chrome://extensions/`)
- [ ] Extension enabled
- [ ] Have at least one active listing on Facebook Marketplace

## Test 1: Button Injection

**Page**: `https://www.facebook.com/marketplace/you/selling`

- [ ] Navigate to "Your Listings" page
- [ ] Open browser console (F12)
- [ ] Look for console message: `[Button Injector] Initializing on "Your Listings" page`
- [ ] Verify "Repost" buttons appear on listing cards
- [ ] Buttons should NOT duplicate infinitely (check console for skip counter)
- [ ] Scroll down to load more listings - buttons should inject on new items

**Expected Console Output**:
```
[Button Injector] Initializing on "Your Listings" page
[Button Injector] Injecting repost buttons...
[Button Injector] Found X listing cards
[Button Injector] Injected Y repost buttons, skipped Z (already injected)
```

## Test 2: Three-Dots Menu Click

**Action**: Click a "Repost" button

- [ ] Click one of the "Repost" buttons
- [ ] Look for notification: "Opening edit page..."
- [ ] Console shows: `[Button Injector] Repost clicked for: [TITLE]`
- [ ] Console shows: `[Button Injector] ✓ Found three-dots menu via aria-label`
- [ ] Console shows: `[Button Injector] ✓ Clicked three-dots menu`
- [ ] Visually verify dropdown menu appears

**Expected Console Output**:
```
[Button Injector] Repost clicked for: Test Listing
[Button Injector] Searching for three-dots menu...
[Button Injector] ✓ Found three-dots menu via aria-label
[Button Injector] ✓ Clicked three-dots menu
```

**If Failed**:
- [ ] Check if listing has three-dots menu
- [ ] Check console error messages
- [ ] Copy HTML structure of listing card

## Test 3: Edit Listing Button Click

**Action**: Continues automatically after dropdown opens

- [ ] Console shows: `[Button Injector] Waiting for dropdown menu...`
- [ ] Console shows: `[Button Injector] ✓ Dropdown appeared`
- [ ] Console shows: `[Button Injector] ✓ Found "Edit Listing" via aria-label`
- [ ] Console shows: `[Button Injector] ✓ Clicked "Edit Listing" - navigating to edit page...`
- [ ] Page navigates to edit URL

**Expected Console Output**:
```
[Button Injector] Waiting for dropdown menu...
[Button Injector] ✓ Dropdown appeared
[Button Injector] Searching for "Edit Listing" button...
[Button Injector] ✓ Found "Edit Listing" via aria-label
[Button Injector] ✓ Clicked "Edit Listing" - navigating to edit page...
```

**If Failed**:
- [ ] Check if dropdown actually opened
- [ ] Manually click "Edit Listing" to verify it exists
- [ ] Check console for error messages

## Test 4: Edit Page Data Extraction

**Page**: Should navigate to `/marketplace/edit/?listing_id=XXXXX`

- [ ] URL contains `/marketplace/edit/` and `listing_id=`
- [ ] Console shows: `[Content Script] On edit page, handling extraction`
- [ ] Console shows: `[Button Injector] Landed on edit page for repost: [TITLE]`
- [ ] Notification appears: "Extracting listing data from edit form..."
- [ ] Console shows extraction logs for each field:
  - [ ] Title
  - [ ] Price
  - [ ] Description length
  - [ ] Location
  - [ ] Condition
  - [ ] Category
  - [ ] Number of images found
- [ ] Console shows: `[Button Injector] ✓ Extracted data: {...}`
- [ ] Notification appears: "Data extracted! Navigating to create listing..."
- [ ] After ~1.5 seconds, page navigates to create page

**Expected Console Output**:
```
[Content Script] On edit page, handling extraction
[Button Injector] Landed on edit page for repost: Test Listing
[Button Injector] Extracting data from edit form...
[Button Injector] Listing ID: 123456789
[Button Injector] Title: Test Listing
[Button Injector] Price: 100
[Button Injector] Description length: 250
[Button Injector] Location: 12345
[Button Injector] Condition: Used - Good
[Button Injector] Category: Furniture
[Button Injector] Found 3 images
[Button Injector] ✓ Extracted data: {title: "Test Listing", price: "100", ...}
```

**If Failed**:
- [ ] Check if edit page actually loaded
- [ ] Check if form fields are visible
- [ ] Open DevTools > Application > Local Storage - check for `initiatingRepost`
- [ ] Manually inspect form fields with DevTools

## Test 5: Create Page Auto-Fill

**Page**: Should navigate to `/marketplace/create/item`

- [ ] URL is `/marketplace/create/item`
- [ ] Console shows: `[Content Script] On create page, handling auto-fill`
- [ ] Console shows: `[Button Injector] Handling auto-fill on create page with extracted data`
- [ ] Notification appears: "Filling form with extracted data..."
- [ ] Console shows: `[Button Injector] Auto-filling with data: {...}`
- [ ] Console shows form filling progress from `fillMarketplaceForm()`
- [ ] Notification appears: "Form filled! Please review and submit."
- [ ] Console shows: `[Button Injector] ✓ Repost workflow complete - form filled and ready for review`

**Verify Form Fields**:
- [ ] Title is filled correctly
- [ ] Price is filled correctly (with $)
- [ ] Description is filled correctly
- [ ] Location/Zip code is filled
- [ ] Condition is selected
- [ ] Category is selected
- [ ] Images are uploaded (or in progress)

**Expected Console Output**:
```
[Content Script] On create page, handling auto-fill
[Button Injector] Handling auto-fill on create page with extracted data
[Button Injector] Auto-filling with data: {title: "Test Listing", ...}
[Form Filler] Filling marketplace form...
[Form Filler] ✓ Filling title: Test Listing
[Form Filler] ✓ Filling price: 100
[Form Filler] ✓ Filling description (250 chars)
[Form Filler] ✓ Filling location: 12345
[Form Filler] ✓ Selecting condition: Used - Good
[Form Filler] ✓ Selecting category: Furniture
[Image Handler] Downloading and uploading 3 images...
[Button Injector] ✓ Repost workflow complete - form filled and ready for review
```

**If Failed**:
- [ ] Open DevTools > Application > Local Storage
- [ ] Check if `repostInProgress` is `true`
- [ ] Check if `repostData` exists and has values
- [ ] Check console for specific field filling errors
- [ ] Manually verify form is visible and ready

## Test 6: Manual Review and Submit

**Page**: Still on `/marketplace/create/item`

- [ ] Manually review all filled fields
- [ ] Check that data matches original listing
- [ ] Verify images are uploaded or uploading
- [ ] Make any desired adjustments
- [ ] Click "Publish" button (manually)
- [ ] Listing publishes successfully
- [ ] New listing appears in "Your Listings"

## Test 7: Storage Cleanup

**After auto-fill completes**:

- [ ] Open DevTools > Application > Local Storage > chrome-extension://...
- [ ] Verify these keys are REMOVED:
  - `initiatingRepost`
  - `repostListingTitle`
  - `repostData`
  - `repostInProgress`

## Test 8: Error Handling

### Test 8a: No three-dots menu found
- [ ] If button can't find menu, shows error notification
- [ ] Console shows clear error message

### Test 8b: No "Edit Listing" in dropdown
- [ ] If can't find edit button, shows error notification
- [ ] Console shows clear error message

### Test 8c: Edit page doesn't load
- [ ] If edit page fails to load, shows error notification
- [ ] Stored flags are cleared

### Test 8d: No data extracted
- [ ] If extraction fails, shows error notification
- [ ] Can retry by manually going to edit page

## Success Criteria

✅ **All tests pass if**:
1. Buttons inject correctly without duplicating
2. Three-dots menu is found and clicked
3. "Edit Listing" is found and clicked
4. Edit page loads and data is extracted
5. Create page auto-fills all fields correctly
6. User can review and publish successfully
7. Storage is cleaned up properly

## Known Limitations (Expected Behavior)

- Images are re-downloaded and re-uploaded (not reusing IDs)
- Requires active listings to test
- Facebook may rate-limit if testing too many repost in quick succession
- Some fields may need manual adjustment (e.g., delivery options)

## Reporting Issues

If any test fails, please provide:

1. **Which test step failed**
2. **Complete console output** (copy all `[Button Injector]` and `[Form Filler]` messages)
3. **Current URL** when error occurred
4. **Error notification text** (if any)
5. **Chrome DevTools > Application > Local Storage** screenshot
6. **HTML structure** of relevant element (if button/menu not found)

## Quick Debug Commands

Open console and run:

```javascript
// Check current storage
chrome.storage.local.get(null, (data) => console.log('Storage:', data));

// Check page type
document.querySelector('[role="main"]'); // Should exist on FB pages

// Find three-dots manually
document.querySelector('[aria-label="More"]');

// Find edit button in dropdown
document.querySelectorAll('[role="menuitem"], [role="link"]');
```
