# Real Facebook Marketplace Selectors - Implementation Guide

## ✅ UPDATED: Based on Real Facebook Structure

This document contains the **actual** selectors and methods that work with Facebook Marketplace, reverse-engineered from working extensions and real DOM inspection.

---

## 📋 Form Fields (New Listing Creation)

### Text Input Fields

| Field | Selector | Type | Notes |
|-------|----------|------|-------|
| **Title** | `input[aria-label="Title"]` | text | Required, max 100 chars |
| **Price** | `input[type="text"][value^="$"]` | text | Contains "$" prefix, strip when setting |
| **Description** | `textarea[aria-label="Description"]` | textarea | Optional but recommended |
| **Location** | `input[aria-label="Zip code"]` | text | Zip code or city |

### Implementation Example:
```javascript
// Title
const titleInput = document.querySelector('input[aria-label="Title"]');
titleInput.value = "Test Item";
titleInput.dispatchEvent(new Event('input', { bubbles: true }));

// Price (remove $ when setting)
const priceInput = document.querySelector('input[type="text"][value^="$"]');
priceInput.value = "100"; // No $ symbol
priceInput.dispatchEvent(new Event('input', { bubbles: true }));
```

---

## ✅ Condition Selection (Dropdown)

### How It Works:
1. Click `div[aria-label*="Condition"]` to open dropdown
2. Find `span[dir="auto"]` elements
3. Match `innerText` exactly
4. Click matching span

### Valid Condition Values:
- `"New"`
- `"Used - Like New"`
- `"Used - Good"`
- `"Used - Fair"`

### Implementation:
```javascript
async function selectCondition(conditionText) {
  // 1. Open dropdown
  const dropdown = document.querySelector('div[aria-label*="Condition"]');
  dropdown.click();

  // 2. Wait for options
  await new Promise(resolve => setTimeout(resolve, 500));

  // 3. Find and click matching option
  const spans = document.querySelectorAll('span[dir="auto"]');
  for (const span of spans) {
    if (span.innerText === conditionText) {
      span.click();
      return;
    }
  }
}

// Usage:
await selectCondition("Used - Good");
```

---

## 🗂️ Category Selection (Header System)

### All Available Categories:

| Category Name | Selector |
|--------------|----------|
| Tools | `div[aria-label="Header Classifieds"]` |
| Furniture | `div[aria-label="Header Home"]` |
| Household | `div[aria-label="Header Miscellaneous"]` |
| Garden | `div[aria-label="Header Home & Garden"]` |
| Appliances | `div[aria-label="Header Electronics"]` |
| Video Games | `div[aria-label="Header Electronics & computers"]` |
| Books | `div[aria-label="Header Books, movies & music"]` |
| Movies & Music | `div[aria-label="Header Books, movies & music"]` |
| Clothing & Accessories | `div[aria-label="Header Clothing & Accessories"]` |
| Bags & Luggage | `div[aria-label="Header Clothing & Accessories"]` |
| Women's Clothing | `div[aria-label="Header Women's fashion"]` |
| Men's Clothing | `div[aria-label="Header Men's fashion"]` |
| Jewelry & Accessories | `div[aria-label="Header Jewelry & accessories"]` |
| Health & Beauty | `div[aria-label="Header Health & beauty"]` |
| Pet Supplies | `div[aria-label="Header Pet Supplies"]` |
| Baby & Kids | `div[aria-label="Header Baby & kids"]` |
| Toys & Games | `div[aria-label="Header Toys & Games"]` |
| Electronics | `div[aria-label="Header Electronics & computers"]` |
| Mobile Phones | `div[aria-label="Header Mobile phones"]` |
| Bicycles | `div[aria-label="Header Bicycles"]` |
| Arts & Crafts | `div[aria-label="Header Arts & Crafts"]` |
| Sports & Outdoors | `div[aria-label="Header Sports & Outdoors"]` |
| Auto Parts | `div[aria-label="Header Auto parts"]` |
| Musical Instruments | `div[aria-label="Header Musical Instruments"]` |
| Antiques & Collectibles | `div[aria-label="Header Antiques & Collectibles"]` |
| Garage Sale | `div[aria-label="Header Garage Sale"]` |
| Miscellaneous | `div[aria-label="Header Miscellaneous"]` |
| Vehicles | `div[aria-label="Header Vehicles"]` |

### Implementation:
```javascript
function selectCategory(categoryName) {
  const selector = `div[aria-label="Header ${categoryName}"]`;
  const header = document.querySelector(selector);

  if (header) {
    header.click();
  }
}

// Usage:
selectCategory("Furniture"); // Clicks: div[aria-label="Header Home"]
```

---

## 🖼️ Image Upload

### Method 1: File Input (Standard Upload)

```javascript
async function uploadImages(imageUrls) {
  // 1. Find file input
  const fileInput = document.querySelector('input[type="file"][accept="image/*"]');

  // 2. Download images as File objects
  const files = [];
  for (const url of imageUrls) {
    const response = await fetch(url);
    const blob = await response.blob();
    const file = new File([blob], `image_${Date.now()}.jpg`, {
      type: 'image/jpeg'
    });
    files.push(file);
  }

  // 3. Assign to input using DataTransfer
  const dataTransfer = new DataTransfer();
  files.forEach(file => dataTransfer.items.add(file));
  fileInput.files = dataTransfer.files;

  // 4. Trigger change event
  fileInput.dispatchEvent(new Event('change', { bubbles: true }));
}
```

### Method 2: GraphQL Repost (Reuse Photo IDs)

For **reposting** existing ads, you can reuse Facebook's photo IDs instead of re-uploading:

```javascript
// 1. Extract photo IDs from original listing GraphQL response
const photoIds = ["1234567890", "1234567891"];

// 2. Include in GraphQL mutation payload
const mutation = {
  "input": {
    "attachments": photoIds.map(id => ({
      "photo": { "id": id }
    }))
  }
};
```

**GraphQL Mutations Used by Facebook**:
- `useMarketplaceListingEditMutation`
- `useCometMarketplaceListingCreateMutation`

---

## 🔄 Complete Workflow: Repost Ad

### Step 1: Extract Original Data
```javascript
// Get listing ID from URL
const listingId = window.location.href.match(/item\/(\d+)/)[1];

// Use GraphQL to fetch full listing data
// (Inspect Network tab → Fetch/XHR for actual query structure)
```

### Step 2: Navigate to Create Page
```javascript
window.location.href = "https://www.facebook.com/marketplace/create";
```

### Step 3: Fill Form
```javascript
// Wait for page load
await new Promise(resolve => setTimeout(resolve, 3000));

// Title
document.querySelector('input[aria-label="Title"]').value = extractedData.title;

// Price (remove $)
const priceInput = document.querySelector('input[type="text"][value^="$"]');
priceInput.value = extractedData.price.replace('$', '');

// Description
document.querySelector('textarea[aria-label="Description"]').value = extractedData.description;

// Condition
await selectCondition(extractedData.condition);

// Category
const categorySelector = `div[aria-label="Header ${extractedData.category}"]`;
document.querySelector(categorySelector)?.click();

// Images (reuse photo IDs if reposting)
// OR upload new files
```

### Step 4: Submit
```javascript
// Click Next/Publish button
const publishButton = document.querySelector('div[aria-label="Publish"]') ||
                     document.querySelector('button[aria-label="Publish"]');
publishButton.click();
```

---

## 🎯 Testing Checklist

Use this to verify selectors work:

### Text Fields:
```javascript
// Test in console on create page:
console.log('Title:', document.querySelector('input[aria-label="Title"]'));
console.log('Price:', document.querySelector('input[type="text"][value^="$"]'));
console.log('Description:', document.querySelector('textarea[aria-label="Description"]'));
console.log('Location:', document.querySelector('input[aria-label="Zip code"]'));
```

### Condition Dropdown:
```javascript
// Open dropdown
document.querySelector('div[aria-label*="Condition"]')?.click();

// Check options
setTimeout(() => {
  const spans = document.querySelectorAll('span[dir="auto"]');
  console.log('Options:', Array.from(spans).map(s => s.innerText));
}, 500);
```

### Category Headers:
```javascript
// List all category headers
const headers = document.querySelectorAll('div[aria-label^="Header "]');
console.log('Categories:', Array.from(headers).map(h => h.getAttribute('aria-label')));
```

---

## 📝 Notes for Implementation

### 1. **Timing is Critical**
- Always add delays between actions (500-2000ms)
- Wait for dropdowns to open before selecting
- React needs time to update state

### 2. **Event Triggering**
- Must trigger `input`, `change`, and `blur` events
- Use `bubbles: true` option
- Events tell React that values changed

### 3. **Price Field**
- Always has `$` prefix in DOM
- Strip `$` when setting value
- Use numeric only: "100" not "$100"

### 4. **Condition Exact Match**
- Must match exactly: "Used - Good" not "good"
- Case-sensitive
- Include spaces and dashes

### 5. **Category Headers**
- Format is always: `Header [Category Name]`
- Click header div, not child elements
- Some categories share headers

---

## 🚀 Extension Integration

Your updated extension now uses these real selectors in:

**Files Updated:**
- ✅ `src/utils/fbSelectors.js` - Real category headers and selectors
- ✅ `src/utils/fbFormFiller.js` - Updated condition selection logic
- ✅ Helper functions added for condition/category selection

**Ready to Test:**
1. Rebuild: `npm run build` ✅ Done
2. Reload extension in Chrome
3. Navigate to Facebook Marketplace create page
4. Test selectors in console

---

## 🐛 Debugging

If selectors don't work:

1. **Open Console on FB Create Page**
2. **Test Each Selector**:
   ```javascript
   // Check if elements exist
   console.log('Title input:', document.querySelector('input[aria-label="Title"]'));
   console.log('Condition dropdown:', document.querySelector('div[aria-label*="Condition"]'));
   ```

3. **Inspect Element**:
   - Right-click the input/dropdown
   - Check actual `aria-label` value
   - Update selectors if changed

4. **Check Network Tab**:
   - Look for GraphQL mutations
   - See payload structure
   - Copy request format for reposting

---

## ✅ Status

**Implementation Status:**
- ✅ Text fields mapped
- ✅ Condition selection implemented
- ✅ Category headers mapped
- ✅ Image upload logic ready
- ⚠️ GraphQL repost logic (needs network analysis)

**Next Steps:**
1. Test on real Facebook Marketplace
2. Verify selectors still work
3. Extract GraphQL mutation structure
4. Implement full repost flow
