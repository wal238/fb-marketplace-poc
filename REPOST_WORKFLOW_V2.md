# Repost Workflow v2 - Edit Page Strategy

## Overview

The repost feature has been completely rewritten to match the proven approach from the working extension. Instead of trying to extract data from individual listing pages, we now use Facebook's own edit page where all data is pre-filled and easily accessible.

## New Workflow

### Step 1: User on "Your Listings" Page
- **URL**: `https://www.facebook.com/marketplace/you/selling`
- **Action**: Extension injects "Repost" buttons next to each listing

### Step 2: User Clicks "Repost" Button
The extension automatically:

1. **Finds the three-dots menu** ("More options" button)
   - Searches by `aria-label="More"`
   - Multiple fallback strategies for reliability

2. **Clicks to open dropdown menu**
   - Programmatically clicks the three-dots button
   - Waits for dropdown to appear

3. **Finds and clicks "Edit Listing"**
   - Searches for button with aria-label or text containing "Edit"
   - Clicks to navigate to edit page

4. **Stores repost intent**
   - Sets `initiatingRepost: true` in Chrome storage
   - Stores listing title for reference

### Step 3: Edit Page Load
- **URL**: `https://www.facebook.com/marketplace/edit/?listing_id=XXXXX`
- **What happens**: Extension detects we're on edit page from repost flow

The extension automatically:

1. **Waits for form to load** (2 seconds)

2. **Extracts all data from pre-filled form fields**:
   - Title from `input[aria-label="Title"]`
   - Price from price input (removes $ and commas)
   - Description from `textarea[aria-label="Description"]`
   - Location from `input[aria-label="Zip code"]`
   - Condition from condition dropdown button text
   - Category from header element
   - Images from image preview thumbnails

3. **Stores extracted data**:
   ```javascript
   {
     repostData: { title, price, description, location, condition, category, images },
     repostInProgress: true
   }
   ```

4. **Shows notification**: "Data extracted! Navigating to create listing..."

5. **Navigates to create page**: `https://www.facebook.com/marketplace/create/item`

### Step 4: Create Page Auto-Fill
- **URL**: `https://www.facebook.com/marketplace/create/item`
- **What happens**: Extension detects `repostInProgress: true` and has data

The extension automatically:

1. **Waits for form to load** (3 seconds)

2. **Auto-fills all fields** using `fillMarketplaceForm()`
   - Title, price, description, location
   - Selects condition from dropdown
   - Selects category
   - Downloads and uploads images

3. **Shows notification**: "Form filled! Please review and submit."

4. **Cleans up storage**: Removes all repost flags and data

5. **User reviews and submits**: User can make any final adjustments and click Publish

## Key Improvements Over v1

### v1 Problems (Old Approach)
- ❌ Tried to find listing URL in DOM (unreliable)
- ❌ Navigated to individual listing page
- ❌ Extracted data from public listing view (less reliable)
- ❌ Complex ID extraction with 5 strategies (still failed)

### v2 Solutions (New Approach)
- ✅ Uses Facebook's own "Edit Listing" action (reliable)
- ✅ Extracts from edit page where ALL data is pre-filled
- ✅ Simple form field reading (inputs already have values)
- ✅ Matches proven working extension strategy
- ✅ More reliable - uses Facebook's internal navigation

## Code Structure

### Main Files

**`src/utils/fbButtonInjector.js`**
- `handleRepostClick()` - Finds three-dots menu, clicks Edit Listing
- `findThreeDotsMenu()` - Locates "More" button with multiple strategies
- `waitForDropdown()` - Waits for menu to appear
- `findEditListingButton()` - Locates "Edit Listing" in dropdown
- `handleExtractFromEditPage()` - Extracts data from edit form
- `extractDataFromEditForm()` - Reads all pre-filled form fields
- `handleAutoFillOnCreate()` - Fills create form with extracted data

**`src/content.js`**
- Imports `isEditListingPage()` and `handleExtractFromEditPage()`
- Detects edit page and triggers extraction
- Handles page type detection including `'edit_listing'`

## Testing Instructions

### 1. Reload Extension
1. Go to `chrome://extensions/`
2. Find "Facebook Marketplace POC"
3. Click reload button

### 2. Test on Facebook
1. Navigate to: `https://www.facebook.com/marketplace/you/selling`
2. Open browser console (F12)
3. Look for "Repost" buttons on your listings

### 3. Click Repost Button
Watch the console for this sequence:

```
[Button Injector] Repost clicked for: Your Listing Title
[Button Injector] Searching for three-dots menu...
[Button Injector] ✓ Found three-dots menu via aria-label
[Button Injector] ✓ Clicked three-dots menu
[Button Injector] Waiting for dropdown menu...
[Button Injector] ✓ Dropdown appeared
[Button Injector] Searching for "Edit Listing" button...
[Button Injector] ✓ Found "Edit Listing" via aria-label
[Button Injector] ✓ Clicked "Edit Listing" - navigating to edit page...
```

### 4. Edit Page Load
URL should change to `/marketplace/edit/?listing_id=XXXXX`

Watch for:
```
[Content Script] On edit page, handling extraction
[Button Injector] Landed on edit page for repost: Your Listing Title
[Button Injector] Extracting data from edit form...
[Button Injector] Title: Your Listing Title
[Button Injector] Price: 100
[Button Injector] Description length: 250
[Button Injector] Location: 12345
[Button Injector] Condition: Used - Good
[Button Injector] Category: Furniture
[Button Injector] Found 3 images
[Button Injector] ✓ Extracted data: {...}
```

### 5. Create Page Auto-Fill
URL should change to `/marketplace/create/item`

Watch for:
```
[Content Script] On create page, handling auto-fill
[Button Injector] Handling auto-fill on create page with extracted data
[Button Injector] Auto-filling with data: {...}
[Form Filler] Filling marketplace form...
[Form Filler] ✓ Title filled
[Form Filler] ✓ Price filled
[Form Filler] ✓ Description filled
...
[Button Injector] ✓ Repost workflow complete - form filled and ready for review
```

### 6. Review and Submit
- Check that all fields are filled correctly
- Verify images are uploaded
- Make any final adjustments
- Click "Publish" to create the new listing

## Expected Notifications

1. **After clicking Repost**: "Opening edit page..."
2. **On edit page**: "Extracting listing data from edit form..."
3. **After extraction**: "Data extracted! Navigating to create listing..."
4. **On create page**: "Filling form with extracted data..."
5. **After filling**: "Form filled! Please review and submit."

## Troubleshooting

### Button doesn't click three-dots menu
- Check console for: "Could not find three-dots menu button"
- Manually check if listing has a three-dots/More button
- Facebook may have changed the aria-label

### Dropdown doesn't open
- Check console for: "Dropdown did not appear (continuing anyway)"
- May need to adjust wait time or dropdown detection

### Can't find "Edit Listing"
- Check console for: "Could not find 'Edit Listing' button"
- Facebook may have changed button text or aria-label
- Check if dropdown actually opened

### No data extracted from edit page
- Check console for field extraction logs
- Facebook may have changed form structure
- Check if edit page actually loaded

### Form not auto-filled on create page
- Check if `repostInProgress` is true in Chrome DevTools > Application > Storage > Local Storage
- Check if `repostData` exists and has values
- May need to adjust wait time for form load

## Future Enhancements

### GraphQL Photo ID Reuse (Optional)
The working extension uses an advanced technique to reuse photo IDs directly via GraphQL mutation, avoiding re-upload:

```javascript
// Extract photo IDs from edit page GraphQL data
const photoIds = extractPhotoIdsFromGraphQL();

// Repost with same photo IDs (instant, no re-upload)
createListingMutation({
  ...listingData,
  photo_ids: photoIds
});
```

This is faster but more complex. Current approach (download + re-upload) works reliably for POC.

## Summary

The new workflow is:
1. ✅ More reliable (uses Facebook's own navigation)
2. ✅ Simpler code (just read pre-filled form fields)
3. ✅ Matches proven working extension
4. ✅ Better error handling
5. ✅ Clear step-by-step flow

The extension is ready for testing!
