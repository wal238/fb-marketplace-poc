# Facebook Marketplace Technical Analysis

## Executive Summary

This document provides technical analysis of Facebook Marketplace's structure for building automation tools. Facebook uses a React-based single-page application with dynamic class names, making traditional DOM scraping challenging. This analysis covers data extraction strategies, form automation approaches, and integration recommendations.

## Page Structure Analysis

### React-Based Architecture

Facebook Marketplace is built using React with the following characteristics:

1. **Dynamic Class Names**: Classes are auto-generated (e.g., `x1lliihq`, `x6ikm8r`)
   - Change frequently with deployments
   - Cannot be relied upon for stable selectors

2. **Server-Side Rendering**: Initial HTML includes rendered content
   - Data is hydrated by React on client side
   - May include JSON data in script tags

3. **GraphQL/Relay**: Data fetched via GraphQL
   - Apollo cache may contain listing data
   - Can be accessed via browser debugging tools

### Key Page Types

#### 1. Listing View Page (`/marketplace/item/{id}`)

**URL Pattern**: `https://www.facebook.com/marketplace/item/[listing-id]`

**Data Location Strategies**:

**Strategy A: React Props** (Most Reliable)
```javascript
// Elements may have React props attached
const element = document.querySelector('[data-pagelet*="MarketplaceItem"]');
const reactPropsKey = Object.keys(element).find(key =>
  key.startsWith('__reactProps$') ||
  key.startsWith('__reactInternalInstance$')
);
const props = element[reactPropsKey];
```

**Strategy B: DOM Parsing** (Fallback)
```javascript
// Title: First h1 or largest heading
const title = document.querySelector('h1')?.textContent;

// Price: Look for $ followed by numbers
const priceElements = document.querySelectorAll('span');
// Filter for pattern: $XXX or $X,XXX

// Images: Large images in listing area
const images = document.querySelectorAll('img[src*="fbcdn.net"]');
// Filter by size (naturalWidth > 200px)
```

**Strategy C: JSON-LD** (If available)
```javascript
const jsonLd = document.querySelector('script[type="application/ld+json"]');
if (jsonLd) {
  const data = JSON.parse(jsonLd.textContent);
  // May contain structured product data
}
```

**Expected Data Structure**:
```javascript
{
  title: string,          // Listing title
  price: number,          // Price in cents or dollars
  description: string,    // Full description
  location: {
    city: string,
    state: string,
    coordinates: [lat, lng]
  },
  condition: string,      // "New", "Used - Like New", etc.
  category: {
    id: string,
    name: string,
    parent: string
  },
  images: [
    {
      url: string,       // High-res URL
      width: number,
      height: number
    }
  ],
  seller: {
    id: string,
    name: string,
    profileUrl: string
  },
  listingId: string,
  createdTime: timestamp,
  availability: string    // "AVAILABLE", "SOLD", "PENDING"
}
```

#### 2. Create Listing Page (`/marketplace/create`)

**URL Pattern**: `https://www.facebook.com/marketplace/create`

**Form Structure**:

The create listing form is a multi-step wizard:

**Step 1: Basic Information**
- Title input
- Price input
- Category selector (opens modal)
- Condition dropdown

**Step 2: Details**
- Description textarea/contenteditable
- Images upload
- Location input (with autocomplete)

**Step 3: Delivery Options**
- Local pickup checkbox
- Shipping checkbox

**Step 4: Review & Publish**
- Preview of listing
- Publish button

**Selector Strategy**:

```javascript
// Use aria-labels for stability
const selectors = {
  titleInput: 'input[aria-label*="Title"]',
  priceInput: 'input[aria-label*="Price"]',
  descriptionInput: '[aria-label*="Description"]',
  categoryButton: '[aria-label*="Category"]',
  locationInput: 'input[aria-label*="Location"]',
  imageInput: 'input[type="file"][accept*="image"]',
  publishButton: '[aria-label="Publish"]'
};
```

### Image Upload Mechanism

Facebook's image upload has specific characteristics:

1. **Input Element**: Hidden `<input type="file" multiple accept="image/*">`
2. **Upload Button**: Visible button that triggers input click
3. **Preview Area**: Shows thumbnails as images are added
4. **Processing**: FB processes/compresses images client-side before upload

**Programmatic Upload Approach**:

```javascript
// 1. Find or create file input
const fileInput = document.querySelector('input[type="file"][accept*="image"]');

// 2. Create DataTransfer with files
const dataTransfer = new DataTransfer();
files.forEach(file => dataTransfer.items.add(file));

// 3. Assign to input
fileInput.files = dataTransfer.files;

// 4. Trigger events for React
fileInput.dispatchEvent(new Event('input', { bubbles: true }));
fileInput.dispatchEvent(new Event('change', { bubbles: true }));
```

### Location Autocomplete

Facebook uses Google Places Autocomplete (or similar):

**Behavior**:
1. User types in location input
2. Dropdown appears with suggestions
3. User must select from suggestions (freeform text not accepted)

**Automation Approach**:
```javascript
// 1. Type location
locationInput.value = 'San Francisco, CA';
locationInput.dispatchEvent(new Event('input', { bubbles: true }));

// 2. Wait for suggestions
await waitFor(() => document.querySelector('[role="listbox"]'));

// 3. Click first suggestion
const firstSuggestion = document.querySelector('[role="option"]');
firstSuggestion.click();
```

### Category Selection

**Behavior**:
1. Click category button → Modal opens
2. Modal shows category tree
3. Search input available for filtering
4. Click category → Modal closes

**Structure**:
```
Vehicles
├── Cars & Trucks
├── Motorcycles
├── Boats
└── ...

Home & Garden
├── Furniture
├── Appliances
└── ...
```

**Automation**:
```javascript
// 1. Open modal
categoryButton.click();
await waitFor(() => document.querySelector('[role="dialog"]'));

// 2. Search if available
const searchInput = document.querySelector('[role="dialog"] input[type="search"]');
if (searchInput) {
  searchInput.value = 'Furniture';
  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
}

// 3. Find and click category
const categoryItems = document.querySelectorAll('[role="button"]');
const targetCategory = Array.from(categoryItems)
  .find(item => item.textContent.includes('Furniture'));
targetCategory.click();
```

## Data Extraction Challenges

### Challenge 1: Dynamic Content Loading

**Problem**: Content loads progressively as user scrolls or interacts.

**Solution**:
- Wait for specific elements before extraction
- Use MutationObserver to detect when content is ready
- Implement retry logic with exponential backoff

### Challenge 2: Image Quality

**Problem**: FB serves different image qualities based on context.

**Solution**:
- Parse image URLs and modify parameters for highest quality
- URL pattern: `https://scontent.xx.fbcdn.net/v/t45.../...?stp=dst-jpg_s640x640&...`
- Remove size restrictions: Delete `w`, `h` params
- Request high quality: Add `stp=dst-jpg_s2048x2048`

### Challenge 3: Obfuscated Data

**Problem**: Some data is obfuscated or encoded in non-obvious ways.

**Solution**:
- Look for data-* attributes
- Check for inline scripts with JSON data
- Access React component state (advanced)

## Form Automation Challenges

### Challenge 1: Bot Detection

**Facebook's Bot Detection**:
- Monitors action speed
- Tracks mouse movements
- Analyzes typing patterns
- Checks for typical bot signatures (instant fills, no delays)

**Mitigation Strategies**:

1. **Random Delays**: 1-2.5 seconds between actions
2. **Gradual Typing**: 50-150ms per character with variance
3. **Mouse Simulation**: Generate realistic mouse events with coordinates
4. **Scroll Simulation**: Scroll elements into view naturally
5. **Focus Management**: Properly focus inputs before typing

### Challenge 2: React Event Triggering

**Problem**: Simply setting `input.value` doesn't trigger React's onChange handlers.

**Solution**:
```javascript
function setReactValue(element, value) {
  // Set native value
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value'
  ).set;
  nativeInputValueSetter.call(element, value);

  // Trigger React events
  const events = [
    new Event('input', { bubbles: true }),
    new Event('change', { bubbles: true }),
    new Event('blur', { bubbles: true })
  ];
  events.forEach(event => element.dispatchEvent(event));
}
```

### Challenge 3: ContentEditable Fields

**Problem**: Description may be contenteditable div, not textarea.

**Solution**:
```javascript
if (element.contentEditable === 'true') {
  element.focus();
  // Use execCommand which triggers proper events
  document.execCommand('insertText', false, text);
} else {
  element.value = text;
  triggerReactEvents(element);
}
```

## Required Fields Analysis

### Minimum Required for Basic Listing

| Field | Type | Required | Max Length | Notes |
|-------|------|----------|------------|-------|
| Title | text | Yes | 100 chars | Cannot be empty |
| Price | number | Yes | N/A | Can be "0" for free items |
| Category | select | Yes | N/A | From predefined list |
| Condition | select | Yes | N/A | 4 options |
| Description | textarea | Optional* | 10,000 chars | Highly recommended |
| Location | autocomplete | Yes | N/A | Must select from suggestions |
| Images | files | Yes | 10 max | At least 1 required |
| Delivery | checkboxes | Yes | N/A | At least one option |

*Technically optional but listings without descriptions perform poorly.

### Category-Specific Fields

**Vehicles** (Cars, Motorcycles, Boats):
- Year (required)
- Make (required)
- Model (required)
- Mileage/Hours (optional)
- VIN (optional)
- Trim (optional)

**Real Estate Rentals**:
- Bedrooms (required)
- Bathrooms (required)
- Square footage (optional)
- Property type (required)

**Electronics**:
- Brand (optional)
- Model (optional)
- Condition details (optional)

## Integration Recommendations

### For Proof Point 1 (Repost FB Ad)

**Recommended Approach**:

1. **Extraction Phase**:
   - Use Strategy A (React Props) as primary
   - Fall back to Strategy B (DOM) if needed
   - Store extracted data in extension storage

2. **Navigation Phase**:
   - Programmatically navigate to `/marketplace/create`
   - Wait for form to fully load (check for key elements)

3. **Fill Phase**:
   - Fill fields in natural order (title → price → category → ...)
   - Add random delays (1-2.5 seconds)
   - Use gradual typing for text fields

4. **Image Phase**:
   - Download images from FB CDN
   - Convert to File objects
   - Use DataTransfer API to assign to input

5. **Review Phase**:
   - Do NOT auto-submit
   - Let user review and manually click Publish

### For Proof Point 2 (Cross-post Kijiji → FB)

**Recommended Approach**:

1. **Data Mapping Phase**:
   - Map Kijiji fields to FB fields
   - Identify missing required fields

2. **User Input Phase**:
   - Show form in extension popup for FB-specific fields:
     - Category (if auto-mapping fails)
     - Location (if needs refinement)
     - Delivery options
     - Any category-specific fields

3. **Merge Phase**:
   - Combine Kijiji data + user input
   - Validate all required fields present

4. **Fill Phase**:
   - Same as Proof Point 1
   - Use merged data to fill form

5. **Review Phase**:
   - User reviews before submitting

## Testing Strategy

### Phase 1: Selector Validation

Test on multiple listing types:
- [ ] Standard item (furniture, electronics)
- [ ] Vehicle listing
- [ ] Rental property
- [ ] Free item
- [ ] Listing with 1 image vs 10 images

### Phase 2: Extraction Accuracy

Verify extraction of:
- [ ] All text fields (no truncation)
- [ ] Correct price (with currency handling)
- [ ] All images (high quality URLs)
- [ ] Special characters in description
- [ ] International locations

### Phase 3: Form Automation Reliability

Test fill success rate:
- [ ] 10 consecutive form fills without errors
- [ ] Different categories
- [ ] Different field combinations
- [ ] Network delays (slow connection)

### Phase 4: Bot Detection Evasion

Monitor for:
- [ ] CAPTCHA challenges
- [ ] "Suspicious activity" warnings
- [ ] Rate limiting
- [ ] Account restrictions

## Known Limitations

1. **Selector Stability**: FB changes DOM structure frequently
   - **Mitigation**: Use multiple selector strategies
   - **Maintenance**: Selectors may need periodic updates

2. **Location Restrictions**: FB may restrict posting to user's region
   - **Impact**: Cannot post to distant locations
   - **Workaround**: Use user's actual location only

3. **Image Processing**: FB compresses images client-side
   - **Impact**: Re-uploaded images may lose quality
   - **Mitigation**: Start with high-quality source images

4. **Account Requirements**: Need active FB account
   - **Impact**: Cannot operate without login
   - **Requirement**: User must be logged into Facebook

5. **Rate Limiting**: FB may limit posting frequency
   - **Impact**: Cannot rapid-fire create listings
   - **Mitigation**: Add delays between listings (5-10 minutes)

## Security & Privacy Considerations

1. **Permissions**: Extension needs minimal permissions
   - Only access to facebook.com domains
   - No access to other sites
   - No data collection

2. **Data Storage**: Store extracted data temporarily
   - Use chrome.storage.local (not synced)
   - Clear after 24 hours
   - Never send to external servers

3. **User Control**: All actions require user initiation
   - No automatic posting
   - User reviews before submission
   - Clear indicators of automation

## Future Enhancements

1. **Smart Retries**: Implement retry logic for failed extractions
2. **Batch Processing**: Queue multiple listings for sequential posting
3. **Template System**: Save common field combinations
4. **Analytics**: Track success rates and errors
5. **A/B Testing**: Test different anti-detection strategies
6. **Multi-Account**: Support switching between FB accounts

## Appendix: Useful Debugging Commands

### In Browser Console on FB Marketplace

```javascript
// Find elements with React props
document.querySelectorAll('[data-pagelet]').forEach(el => {
  const keys = Object.keys(el);
  const reactKey = keys.find(k => k.startsWith('__react'));
  if (reactKey) console.log(el, el[reactKey]);
});

// Monitor form state
const formInputs = document.querySelectorAll('input, textarea');
formInputs.forEach(input => {
  input.addEventListener('input', (e) => {
    console.log('Input changed:', e.target.name, e.target.value);
  });
});

// Check for GraphQL data
window.__RELAY_STORE__?.getSource?.()?.toJSON?.();
```

### Extension Debug Functions

```javascript
// Available in content script console
window.__fbMarketplacePOC.extractData();
window.__fbMarketplacePOC.fillForm(data);
window.__fbMarketplacePOC.getPageType();
```

## References

- [Chrome Extension Manifest V3 Docs](https://developer.chrome.com/docs/extensions/mv3/)
- [React Synthetic Events](https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable)
- [Facebook for Developers](https://developers.facebook.com/)
- [DataTransfer API](https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer)
