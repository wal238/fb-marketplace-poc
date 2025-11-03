# Repost Button - Complete Flow Explained

## 🔄 **How the Repost Flow Works (Step-by-Step)**

### **Overview**
When you click the "Repost" button, the extension automatically extracts all your listing data, navigates to the create page, and fills in the form for you.

---

## 📍 **Step 1: You're on Your Listings Page**

**URL**: `https://www.facebook.com/marketplace/you/selling`

**What you see:**
- Your existing listings
- Each listing has "Mark as sold", "Boost listing", "Share" buttons
- **NEW**: "Repost" button (injected by extension)

**What extension does:**
```javascript
// Extension automatically injects "Repost" buttons
initializeButtonInjection()
  → Finds all listings
  → Injects "Repost" button next to other actions
  → Adds click handler to each button
```

---

## 🖱️ **Step 2: You Click "Repost" Button**

**What happens immediately:**
1. Click event triggers
2. Extension shows notification: **"Extracting listing data..."**
3. Extension finds the listing URL from the card
4. Extension extracts the listing ID

**Code flow:**
```javascript
User clicks "Repost" button
  ↓
handleRepostClick(card, listingTitle)
  ↓
Get listing URL from card
  ↓
Extract listing ID from URL
  ↓
Store ID in chrome.storage.local
  ↓
Navigate to: listing-url + "?repost=true"
```

**What you see:**
- Blue notification appears: "Opening listing to extract data..."
- Page navigates to your listing page

---

## 📄 **Step 3: Listing Page Opens**

**URL**: `https://www.facebook.com/marketplace/item/123456?repost=true`

**What extension does:**
```javascript
// Extension detects ?repost=true in URL
handleRepostFromListing()
  ↓
Wait 2 seconds for page to load
  ↓
extractAllData() // Call extraction function
  ↓
Extract:
  - Title
  - Price
  - Description
  - Category
  - Condition
  - Location
  - Images (URLs from FB CDN)
  ↓
Store data in chrome.storage.local as "repostData"
  ↓
Show notification: "Data extracted! Navigating to create page..."
  ↓
Wait 1.5 seconds
  ↓
Navigate to: https://www.facebook.com/marketplace/create?repost=true
```

**What you see:**
- Listing page loads briefly
- Blue notification: "Extracting listing data..."
- Green notification: "Data extracted! Navigating..."
- Page automatically navigates to create page

**Data stored:**
```javascript
{
  title: "Your Listing Title",
  price: "100",
  description: "Your description...",
  category: "Furniture",
  condition: "Used - Good",
  location: "Toronto, ON",
  images: [
    "https://scontent.xx.fbcdn.net/...",
    "https://scontent.xx.fbcdn.net/..."
  ],
  listingId: "123456",
  extractedAt: "2025-01-28T10:30:00.000Z"
}
```

---

## ✏️ **Step 4: Create Page Opens**

**URL**: `https://www.facebook.com/marketplace/create?repost=true`

**What extension does:**
```javascript
// Extension detects ?repost=true on create page
handleAutoFillOnCreate()
  ↓
Get stored data from chrome.storage.local
  ↓
Show notification: "Filling form with extracted data..."
  ↓
Wait 3 seconds for form to load
  ↓
fillMarketplaceForm(extractedData)
  ↓
Fill each field:
  1. Title input ← extractedData.title
  2. Price input ← extractedData.price
  3. Description textarea ← extractedData.description
  4. Condition dropdown ← select extractedData.condition
  5. Category selector ← select extractedData.category
  6. Location input ← extractedData.location
  7. Images ← download from URLs, convert to Files, upload
  ↓
Trigger React events on each field (input, change, blur)
  ↓
Show notification: "Form filled! Please review and submit."
  ↓
Clear stored data from chrome.storage.local
```

**What you see:**
- Create page loads
- Blue notification: "Filling form..."
- Form fields populate automatically:
  - Title appears
  - Price fills in
  - Description loads
  - Condition selected
  - Category selected
  - Images start uploading
- Green notification: "Form filled! Please review and submit."

---

## 👁️ **Step 5: You Review & Submit**

**What you do:**
1. **Review all fields** - Make sure everything looks correct
2. **Make adjustments** if needed (edit any field)
3. **Add/remove images** if you want
4. **Click "Publish"** or "Next"

**Extension does:**
- ✅ Nothing! You're in control
- Extension does NOT auto-submit
- You manually review and publish

---

## 🎯 **Complete Flow Diagram**

```
┌─────────────────────────────────────┐
│  Your Listings Page                 │
│  /marketplace/you/selling           │
│                                     │
│  [Listing 1]                        │
│    - Mark as sold                   │
│    - Boost listing                  │
│    - Share                          │
│    - [Repost] ← YOU CLICK HERE     │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Notification:                      │
│  "Opening listing to extract..."    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Listing Page                       │
│  /marketplace/item/123?repost=true  │
│                                     │
│  Extension runs extraction:         │
│  - Find title in DOM                │
│  - Find price                       │
│  - Find description                 │
│  - Find images                      │
│  - Extract all data                 │
│  - Store in chrome.storage          │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Notification:                      │
│  "Data extracted! Navigating..."    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Create Page                        │
│  /marketplace/create?repost=true    │
│                                     │
│  Extension auto-fills:              │
│  Title: [✓ Filled]                  │
│  Price: [✓ Filled]                  │
│  Description: [✓ Filled]            │
│  Condition: [✓ Selected]            │
│  Category: [✓ Selected]             │
│  Images: [✓ Uploading...]           │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Notification:                      │
│  "Form filled! Please review."      │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  YOU REVIEW:                        │
│  - Check all fields                 │
│  - Make any edits                   │
│  - Click "Publish"                  │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  ✅ NEW LISTING CREATED!            │
└─────────────────────────────────────┘
```

---

## ⏱️ **Timing Breakdown**

| Step | Action | Duration | What You See |
|------|--------|----------|--------------|
| 1 | Click "Repost" | Instant | Notification appears |
| 2 | Navigate to listing | 1-2 seconds | Page loads |
| 3 | Extract data | 2 seconds | Notification: "Extracting..." |
| 4 | Navigate to create | 1-2 seconds | Page loads |
| 5 | Wait for form | 3 seconds | Blank form visible |
| 6 | Fill form | 2-5 seconds | Fields populate |
| 7 | Upload images | 3-10 seconds | Images appear |
| **Total** | **Full automation** | **12-24 seconds** | ✅ Form ready to submit |

---

## 🔄 **Data Flow**

```
Click Repost Button
       ↓
[Extract listing ID from card]
       ↓
chrome.storage.local.set({
  pendingRepostId: "123456"
})
       ↓
Navigate → Listing Page (?repost=true)
       ↓
[Run extraction on listing page]
       ↓
chrome.storage.local.set({
  repostData: {
    title: "...",
    price: "...",
    images: [...],
    // ... all data
  }
})
       ↓
Navigate → Create Page (?repost=true)
       ↓
[Get data from storage]
       ↓
chrome.storage.local.get(["repostData"])
       ↓
[Fill form with data]
       ↓
chrome.storage.local.remove(["repostData", "pendingRepostId"])
       ↓
✅ Form filled, storage cleaned
```

---

## 🎨 **Visual Indicators**

### Notifications:
1. **Blue** - Info (extraction in progress)
2. **Green** - Success (data extracted, form filled)
3. **Red** - Error (something went wrong)

### Console Logs:
```javascript
[Button Injector] Repost clicked for: Your Listing Title
[Button Injector] Listing URL: https://...
[Button Injector] Handling repost flow from listing page
[FB Extractor] Starting data extraction...
[FB Extractor] Title: Your Listing Title
[FB Extractor] Price: 100
[FB Extractor] Images: 5
[Button Injector] Data extracted: {...}
[Button Injector] Handling auto-fill on create page
[Form Filler] Starting form fill process...
[Form Filler] Filling title...
[Form Filler] Filling price...
[Form Filler] Form filled successfully
```

---

## 🛡️ **Error Handling**

### If extraction fails:
```
Notification: "Error extracting data: [error message]"
  ↓
You stay on listing page
  ↓
You can try clicking "Repost" again
```

### If form fill fails:
```
Notification: "Error filling form: [error message]"
  ↓
You're on create page with empty form
  ↓
You can fill manually
```

### If images don't upload:
```
Form is filled except images
  ↓
You can upload images manually
  ↓
Then submit
```

---

## 🔧 **Technical Details**

### URL Flags:
- `?repost=true` - Tells extension to trigger automation
- Without this flag, extension does nothing

### Storage Keys:
- `pendingRepostId` - Listing ID being reposted (temporary)
- `repostData` - Full listing data (temporary, cleared after use)

### Event Flow:
```javascript
// On "Your Listings" page
isYourListingsPage() → initializeButtonInjection()

// When button clicked
handleRepostClick() → navigate with ?repost=true

// On listing page
isListingPage() + ?repost=true → handleRepostFromListing()

// On create page
isCreateListingPage() + ?repost=true → handleAutoFillOnCreate()
```

---

## 📝 **What Gets Reposted**

✅ **Automatically Copied:**
- Title
- Price
- Description
- Category
- Condition
- Location
- All images

❌ **NOT Copied (manual):**
- Delivery options (you choose)
- Availability status
- View counts
- Original post date

---

## 🎯 **Why This Flow?**

### Why 3 pages instead of directly filling?

1. **Extract from source** - Need to see actual listing to get data
2. **Reliable data** - Viewing the listing ensures all data loads
3. **Handle images** - Must download images from FB CDN
4. **User control** - You can review before submitting

### Why not use GraphQL?

- More complex to implement
- Requires API analysis
- This method works with DOM (simpler)
- Future enhancement to reuse photo IDs

---

## 🚀 **Summary**

**One Click** → **Automatic** → **Review** → **Publish**

1. Click "Repost"
2. Wait ~15 seconds (automated)
3. Review form
4. Click "Publish"
5. Done!

**That's it!** The extension handles all the tedious work of copying data field-by-field. 🎉
