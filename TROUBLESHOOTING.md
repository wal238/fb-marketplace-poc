# Troubleshooting Guide

## 🐛 Common Issues and Fixes

### Issue: Repost Buttons Keep Duplicating Infinitely

**Symptoms:**
- "Repost" buttons appear multiple times on same listing
- Buttons keep getting injected non-stop
- Console shows many injection logs

**Cause:**
- MutationObserver triggering too frequently
- Duplicate detection not working

**Fixed In:** Latest build ✅

**How the fix works:**
1. **Double-check before injection**: Checks both `data-fb-marketplace-repost` attribute AND `data-repost-injected` on container
2. **Increased debounce**: MutationObserver now waits 2 seconds instead of 500ms
3. **Mark container**: Marks the actions container (more stable) instead of card
4. **Skip counter**: Logs how many already-injected buttons were skipped

**Verification:**
```javascript
// In console, you should see:
[Button Injector] Injected 3 repost buttons, skipped 0 (already injected)
// Then on subsequent runs:
[Button Injector] Injected 0 repost buttons, skipped 3 (already injected)
```

**If still duplicating:**
1. Check console for logs
2. Verify the data attribute:
   ```javascript
   document.querySelectorAll('[data-fb-marketplace-repost="true"]').length
   ```
3. Clear and reload page
4. Check if Facebook changed DOM structure

---

### Issue: Buttons Not Appearing At All

**Symptoms:**
- No "Repost" buttons visible
- Console shows "Injected 0 repost buttons"

**Possible Causes:**

#### 1. Wrong Page
**Check:** Are you on `/marketplace/you/selling`?
```javascript
// In console:
window.location.href.includes('/marketplace/you/selling')
// Should return: true
```

#### 2. Actions Container Not Found
**Check:** Is the DOM structure different?
```javascript
// In console:
const cards = document.querySelectorAll('div[aria-label][role="button"]');
console.log('Found', cards.length, 'cards');

// For first card, check for actions:
const card = cards[0];
const parent = card.closest('.x9f619.x1ja2u2z');
const actions = parent?.querySelector('.x78zum5.x1a02dak.x18a7wqs.xkwlqfy');
console.log('Actions container:', actions);
```

**Solution:** Update selectors in `findActionsContainer()` function

#### 3. Extension Not Loaded
**Check:** Console shows `[Content Script] Initializing...`?
- If not, extension might not be running
- Reload the page
- Check `chrome://extensions/` that extension is enabled

---

### Issue: Click Repost But Nothing Happens

**Symptoms:**
- Button clicks but no navigation
- No notifications appear
- Console shows errors

**Debugging Steps:**

1. **Check Console for Errors:**
   ```
   [Button Injector] Error handling repost: ...
   ```

2. **Check if Listing URL Found:**
   ```javascript
   // The button tries to find listing URL
   // Check manually:
   const card = document.querySelector('div[aria-label][role="button"]');
   const link = card.closest('a[href*="/marketplace/item/"]');
   console.log('Listing URL:', link?.href);
   ```

3. **Check Chrome Storage Access:**
   ```javascript
   chrome.storage.local.get(['repostData'], console.log);
   ```

**Common Fix:**
- Listing URL structure changed
- Update `getListingUrl()` function with new selectors

---

### Issue: Data Extraction Fails

**Symptoms:**
- Notification says "Extracting data..."
- Then shows error: "Failed to extract listing data"

**Debugging:**

1. **Manual Test Extraction:**
   ```javascript
   // On any listing page:
   window.__fbMarketplacePOC.extractData()
   ```

2. **Check Console Logs:**
   ```
   [FB Extractor] Starting data extraction...
   [FB Extractor] React props extraction failed...
   [FB Extractor] Starting DOM extraction...
   ```

3. **Inspect What Was Extracted:**
   ```javascript
   chrome.storage.local.get(['repostData'], (result) => {
     console.log('Extracted data:', result.repostData);
   });
   ```

**Solutions:**
- Update selectors in `fbExtractor.js`
- Facebook changed their DOM structure
- Add more fallback extraction methods

---

### Issue: Form Not Auto-Filling

**Symptoms:**
- Navigate to create page successfully
- Form is empty
- Notification says "Filling form..." but nothing happens

**Debugging:**

1. **Check Stored Data Exists:**
   ```javascript
   chrome.storage.local.get(['repostData'], (result) => {
     if (!result.repostData) {
       console.error('No repost data stored!');
     } else {
       console.log('Data exists:', result.repostData);
     }
   });
   ```

2. **Check Form Selectors:**
   ```javascript
   // On create page:
   console.log('Title input:', document.querySelector('input[aria-label="Title"]'));
   console.log('Price input:', document.querySelector('input[type="text"][value^="$"]'));
   console.log('Description:', document.querySelector('textarea[aria-label="Description"]'));
   ```

3. **Manual Fill Test:**
   ```javascript
   const titleInput = document.querySelector('input[aria-label="Title"]');
   titleInput.value = "Test";
   titleInput.dispatchEvent(new Event('input', { bubbles: true }));
   ```

**Solutions:**
- Update form selectors in `fbSelectors.js`
- Increase delay before filling (form might load slowly)
- Check if React events are triggering properly

---

### Issue: MutationObserver Performance

**Symptoms:**
- Page feels sluggish
- High CPU usage
- Lots of console logs

**Solutions:**

1. **Increase Debounce Time:**
   ```javascript
   // In fbButtonInjector.js, line ~267
   }, 2000); // Increase from 2000 to 5000
   ```

2. **Disable Scroll Listener:**
   ```javascript
   // Comment out in initializeButtonInjection():
   // window.addEventListener('scroll', () => { ... });
   ```

3. **Manual Re-injection Only:**
   - Remove MutationObserver entirely
   - User clicks extension icon to re-inject

---

## 🔍 Debugging Commands

### Check Extension State
```javascript
// Is on correct page?
window.location.href.includes('/marketplace/you/selling')

// Extension loaded?
typeof window.__fbMarketplacePOC !== 'undefined'

// Page type detected?
window.__fbMarketplacePOC.getPageType()
```

### Check Button Injection
```javascript
// How many buttons injected?
document.querySelectorAll('[data-fb-marketplace-repost="true"]').length

// How many should be injected?
document.querySelectorAll('div[aria-label][role="button"]').length

// Which containers marked as injected?
document.querySelectorAll('[data-repost-injected="true"]').length
```

### Check Storage
```javascript
// View stored data
chrome.storage.local.get(null, console.log);

// Clear storage
chrome.storage.local.clear();

// Check specific key
chrome.storage.local.get(['repostData'], console.log);
```

### Force Re-injection
```javascript
// Remove all repost buttons
document.querySelectorAll('[data-fb-marketplace-repost="true"]').forEach(el => el.remove());

// Remove markers
document.querySelectorAll('[data-repost-injected="true"]').forEach(el => {
  delete el.dataset.repostInjected;
});

// Manually trigger injection
// (You'll need to call this through content script)
```

---

## 🛠️ Quick Fixes

### Reset Everything
```bash
1. chrome://extensions/
2. Remove extension
3. Reload Chrome
4. Re-add extension from dist/ folder
5. Refresh Facebook Marketplace page
```

### Clear Storage
```javascript
chrome.storage.local.clear(() => {
  console.log('Storage cleared');
  location.reload();
});
```

### Disable Auto-Injection
```javascript
// In content.js, comment out:
// if (isYourListingsPage()) {
//   initializeButtonInjection();
// }
```

---

## 📊 Monitoring

### What to Watch in Console

**Good:**
```
[Content Script] Initializing on Facebook Marketplace...
[Content Script] On "Your Listings" page, initializing button injection
[Button Injector] Initializing on "Your Listings" page
[Button Injector] Injecting repost buttons...
[Button Injector] Injected 5 repost buttons, skipped 0 (already injected)
```

**Bad (Duplicates):**
```
[Button Injector] Injected 5 repost buttons
[Button Injector] Injected 5 repost buttons
[Button Injector] Injected 5 repost buttons
// ^ Repeating without "skipped X" message
```

**Bad (Errors):**
```
[Button Injector] Error handling repost: ...
[FB Extractor] Error extracting listing data: ...
Uncaught Error: Element not found: ...
```

---

## 🔧 Advanced Fixes

### Update Selectors

If Facebook changed their structure:

1. **Inspect Element** on Facebook page
2. Find the actual aria-label or class
3. Update in `fbSelectors.js`:
   ```javascript
   FORM: {
     TITLE_INPUT: 'input[aria-label="Title"]', // Update this
   }
   ```
4. Rebuild: `npm run build`
5. Reload extension

### Change Injection Strategy

If current method doesn't work:

1. **Option A**: Inject into different container
2. **Option B**: Use different marker attribute
3. **Option C**: Inject only on user request (popup button)

### Add More Logging

For debugging:
```javascript
// In fbButtonInjector.js
console.log('[DEBUG] Found', listingCards.length, 'cards');
console.log('[DEBUG] Actions container:', actionsContainer);
console.log('[DEBUG] Already injected?', actionsContainer.dataset.repostInjected);
```

---

## ✅ Success Indicators

You know it's working when:

1. ✅ Console shows: `Injected X buttons, skipped 0`
2. ✅ Second run shows: `Injected 0 buttons, skipped X`
3. ✅ Buttons appear once per listing
4. ✅ Click works and navigates correctly
5. ✅ No infinite logging in console

---

## 🆘 Still Having Issues?

1. **Check Console** for specific error messages
2. **Inspect Elements** to verify selectors
3. **Test Manually** using debug commands above
4. **Update Selectors** if Facebook changed structure
5. **Check Documentation** in REPOST_FEATURE.md

---

## 📝 Report Issues

When reporting bugs, include:

1. **Console logs** (full output)
2. **Steps to reproduce**
3. **Expected vs actual behavior**
4. **Screenshots** (if visual issue)
5. **Browser/Extension version**

---

## 🎯 Prevention Tips

**To prevent duplicate issues:**
- Always check if element exists before creating
- Use data attributes for tracking
- Debounce/throttle event listeners
- Clear timeouts before setting new ones

**To prevent selector issues:**
- Use aria-labels (most stable)
- Have multiple fallback selectors
- Test on real Facebook regularly
- Don't rely on class names
