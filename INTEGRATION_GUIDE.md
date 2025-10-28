# Integration Guide: FB Marketplace POC → Main Kijiji Extension

## Overview

This guide explains how to integrate the Facebook Marketplace POC into your existing Kijiji Chrome extension.

## Prerequisites

Your existing Kijiji extension has:
- ✅ React-based UI
- ✅ Webpack 5 bundling
- ✅ Manifest V3
- ✅ Image download/upload via DataTransfer API
- ✅ Form automation capabilities
- ✅ Backend (FastAPI + PostgreSQL)

## Integration Strategy

### Phase 1: Isolated Module Integration (Recommended First Step)

Keep FB functionality as separate module initially, minimizing changes to existing code.

**Benefits**:
- Low risk to existing Kijiji functionality
- Easy to test independently
- Can roll back easily if needed
- Gradual learning curve

### Phase 2: Shared Utilities Refactoring

Extract common code into shared utilities used by both platforms.

### Phase 3: Unified Platform Architecture

Create platform-agnostic abstraction layer.

---

## Phase 1: Isolated Module Integration

### Step 1: Directory Structure

Add FB module to your extension:

```
your-kijiji-extension/
├── src/
│   ├── kijiji/              # Existing Kijiji code
│   │   ├── components/
│   │   ├── utils/
│   │   └── ...
│   ├── facebook/            # New FB module (from POC)
│   │   ├── components/
│   │   ├── utils/
│   │   │   ├── fbSelectors.js
│   │   │   ├── fbExtractor.js
│   │   │   ├── fbFormFiller.js
│   │   │   └── fbImageHandler.js
│   │   ├── config/
│   │   │   ├── fbCategories.js
│   │   │   └── platformMapper.js
│   │   └── content-fb.js    # FB-specific content script
│   ├── shared/              # Common utilities (create this)
│   │   ├── imageHandler.js  # Platform-agnostic image handling
│   │   ├── formUtils.js     # Common form utilities
│   │   └── antiDetection.js # Shared anti-detection
│   ├── content-kijiji.js    # Existing Kijiji content script
│   ├── background.js        # Updated to handle both platforms
│   └── popup.jsx            # Updated UI with platform selector
```

### Step 2: Update Manifest

Add Facebook permissions and content script:

```json
{
  "manifest_version": 3,
  "name": "Your Extension Name",
  "permissions": [
    "storage",
    "tabs",
    "activeTab",
    "scripting"
  ],
  "host_permissions": [
    "https://www.kijiji.ca/*",
    "https://www.facebook.com/*",
    "https://facebook.com/*",
    "https://*.fbcdn.net/*"
  ],
  "content_scripts": [
    {
      "matches": ["https://www.kijiji.ca/*"],
      "js": ["content-kijiji.js"],
      "run_at": "document_idle"
    },
    {
      "matches": [
        "https://www.facebook.com/marketplace/*",
        "https://facebook.com/marketplace/*"
      ],
      "js": ["content-fb.js"],
      "run_at": "document_idle"
    }
  ]
}
```

### Step 3: Update Background Script

Add platform detection and routing:

```javascript
// background.js

const state = {
  kijijiData: new Map(),      // Existing
  facebookData: new Map(),     // New
  currentPlatform: new Map()   // tabId -> 'kijiji' | 'facebook'
};

// Detect platform from URL
function detectPlatform(url) {
  if (url.includes('kijiji.ca')) return 'kijiji';
  if (url.includes('facebook.com/marketplace')) return 'facebook';
  return 'unknown';
}

// Route messages based on platform
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const platform = message.platform || detectPlatform(sender.tab?.url);

  if (platform === 'kijiji') {
    handleKijijiMessage(message, sender, sendResponse);
  } else if (platform === 'facebook') {
    handleFacebookMessage(message, sender, sendResponse);
  }

  return false;
});

function handleFacebookMessage(message, sender, sendResponse) {
  // Use existing handlers from POC background.js
  // ...
}
```

### Step 4: Update Popup UI

Add platform selector:

```jsx
// popup.jsx

function App() {
  const [platform, setPlatform] = useState(null); // 'kijiji' | 'facebook'
  const [currentTab, setCurrentTab] = useState(null);

  useEffect(() => {
    async function detectPlatform() {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setCurrentTab(tab);

      if (tab.url.includes('kijiji.ca')) {
        setPlatform('kijiji');
      } else if (tab.url.includes('facebook.com/marketplace')) {
        setPlatform('facebook');
      } else {
        setPlatform('unknown');
      }
    }

    detectPlatform();
  }, []);

  return (
    <div className="app">
      {platform === 'kijiji' && <KijijiView />}
      {platform === 'facebook' && <FacebookView />}
      {platform === 'unknown' && <PlatformSelector />}
    </div>
  );
}

function PlatformSelector() {
  return (
    <div>
      <h2>Select Platform</h2>
      <button onClick={() => navigateToKijiji()}>
        Post to Kijiji
      </button>
      <button onClick={() => navigateToFacebook()}>
        Post to Facebook
      </button>
    </div>
  );
}
```

### Step 5: Backend Integration

Add FB listing tracking to your database:

```sql
-- New table for Facebook listings
CREATE TABLE facebook_listings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    fb_listing_id VARCHAR(255),
    title VARCHAR(255),
    price DECIMAL(10, 2),
    category VARCHAR(100),
    posted_at TIMESTAMP DEFAULT NOW(),
    source_platform VARCHAR(50), -- 'facebook' or 'kijiji'
    source_listing_id INTEGER,   -- If cross-posted from Kijiji
    data JSONB                   -- Full listing data
);

-- Link table for cross-posts
CREATE TABLE cross_posts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    kijiji_listing_id INTEGER REFERENCES kijiji_listings(id),
    facebook_listing_id INTEGER REFERENCES facebook_listings(id),
    created_at TIMESTAMP DEFAULT NOW()
);
```

Add API endpoints:

```python
# backend/routers/facebook.py

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

router = APIRouter(prefix="/api/facebook", tags=["facebook"])

@router.post("/listings")
async def create_facebook_listing(
    listing_data: FacebookListingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Save Facebook listing to database"""
    # Implementation
    pass

@router.post("/cross-post")
async def cross_post_to_facebook(
    kijiji_listing_id: int,
    fb_specific_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Cross-post Kijiji listing to Facebook"""
    # 1. Get Kijiji listing data
    # 2. Map to Facebook format
    # 3. Merge with FB-specific data
    # 4. Return combined data to extension
    pass
```

---

## Phase 2: Shared Utilities Refactoring

### Shared Image Handler

Extract common image logic:

```javascript
// src/shared/imageHandler.js

export class ImageHandler {
  constructor(platform) {
    this.platform = platform;
  }

  // Platform-specific URL optimization
  getOptimalImageUrl(url) {
    if (this.platform === 'facebook') {
      return this.optimizeFacebookImageUrl(url);
    } else if (this.platform === 'kijiji') {
      return this.optimizeKijijiImageUrl(url);
    }
    return url;
  }

  optimizeFacebookImageUrl(url) {
    // Logic from fbImageHandler.js
    const urlObj = new URL(url);
    urlObj.searchParams.delete('w');
    urlObj.searchParams.delete('h');
    urlObj.searchParams.set('stp', 'dst-jpg_s2048x2048');
    return urlObj.toString();
  }

  optimizeKijijiImageUrl(url) {
    // Existing Kijiji logic
    return url;
  }

  // Common download logic (works for both)
  async downloadImageAsFile(imageUrl, filename) {
    const optimizedUrl = this.getOptimalImageUrl(imageUrl);

    const response = await fetch(optimizedUrl, {
      mode: 'cors',
      credentials: 'include'
    });

    const arrayBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const blob = new Blob([arrayBuffer], { type: contentType });

    return new File([blob], filename || `image_${Date.now()}.jpg`, {
      type: contentType,
      lastModified: Date.now()
    });
  }

  // Common upload logic (works for both)
  async uploadFilesToInput(inputElement, files) {
    const dataTransfer = new DataTransfer();
    files.forEach(file => dataTransfer.items.add(file));

    inputElement.files = dataTransfer.files;

    // Trigger events
    inputElement.dispatchEvent(new Event('change', { bubbles: true }));
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

// Usage:
// const fbImageHandler = new ImageHandler('facebook');
// const kijijiImageHandler = new ImageHandler('kijiji');
```

### Shared Form Utilities

```javascript
// src/shared/formUtils.js

export class FormFiller {
  constructor(platform, selectors, antiDetection = true) {
    this.platform = platform;
    this.selectors = selectors;
    this.antiDetection = antiDetection;
  }

  async fillTextField(selector, value) {
    const input = await this.waitForElement(selector);
    input.focus();

    if (this.antiDetection) {
      await this.typeText(input, value);
    } else {
      input.value = value;
    }

    this.triggerReactEvents(input);
  }

  async typeText(element, text) {
    // Shared typing logic used by both platforms
    for (const char of text) {
      element.value += char;
      await this.randomDelay(50, 150);
    }
  }

  triggerReactEvents(element) {
    // Both platforms need this
    const events = [
      new Event('input', { bubbles: true }),
      new Event('change', { bubbles: true }),
      new Event('blur', { bubbles: true })
    ];
    events.forEach(e => element.dispatchEvent(e));
  }

  randomDelay(min, max) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  waitForElement(selector, timeout = 10000) {
    // Shared waiting logic
    return new Promise((resolve, reject) => {
      // Implementation
    });
  }
}
```

---

## Phase 3: Platform Abstraction Layer

Create interface that works for both platforms:

```javascript
// src/shared/platformAdapter.js

export class PlatformAdapter {
  constructor(platform) {
    if (platform === 'kijiji') {
      this.implementation = new KijijiAdapter();
    } else if (platform === 'facebook') {
      this.implementation = new FacebookAdapter();
    }
  }

  async extractListingData() {
    return this.implementation.extractListingData();
  }

  async fillForm(data) {
    return this.implementation.fillForm(data);
  }

  async submitForm() {
    return this.implementation.submitForm();
  }
}

class KijijiAdapter {
  async extractListingData() {
    // Your existing Kijiji extraction
  }

  async fillForm(data) {
    // Your existing Kijiji form filling
  }

  async submitForm() {
    // Your existing Kijiji submission
  }
}

class FacebookAdapter {
  async extractListingData() {
    // Use fbExtractor.js
    return await extractAllData();
  }

  async fillForm(data) {
    // Use fbFormFiller.js
    return await fillMarketplaceForm(data);
  }

  async submitForm() {
    // Use fbFormFiller.js
    return await submitForm();
  }
}
```

---

## Data Flow for Cross-Posting

### Kijiji → Facebook Cross-Post Flow

```
1. User on Kijiji listing page
   ↓
2. Clicks "Cross-post to Facebook"
   ↓
3. Extension extracts Kijiji data
   ↓
4. Sends to backend with user_id
   ↓
5. Backend maps Kijiji → FB fields
   ↓
6. Backend identifies missing FB-specific fields
   ↓
7. Backend returns:
   {
     mappedData: { ... },
     requiredUserInput: ['delivery', 'location']
   }
   ↓
8. Extension shows form for missing fields
   ↓
9. User provides FB-specific data
   ↓
10. Extension merges data
   ↓
11. Extension navigates to FB create page
   ↓
12. Extension fills form
   ↓
13. User reviews and submits
   ↓
14. Extension captures FB listing ID
   ↓
15. Sends to backend to create cross-post record
```

### Backend API for Cross-Posting

```python
@router.post("/cross-post/prepare")
async def prepare_cross_post(
    kijiji_listing_id: int,
    target_platform: str,  # 'facebook'
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Prepare Kijiji data for cross-posting to Facebook.
    Returns mapped data and required user inputs.
    """
    # Get Kijiji listing
    kijiji_listing = db.query(KijijiListing).filter_by(
        id=kijiji_listing_id,
        user_id=current_user.id
    ).first()

    if not kijiji_listing:
        raise HTTPException(404, "Listing not found")

    # Map to Facebook format
    from .mappers import KijijiToFacebookMapper
    mapper = KijijiToFacebookMapper()

    mapped_data = mapper.map(kijiji_listing.data)
    required_fields = mapper.get_required_user_inputs(kijiji_listing.data)

    return {
        "mapped_data": mapped_data,
        "required_user_input": required_fields
    }

@router.post("/cross-post/complete")
async def complete_cross_post(
    kijiji_listing_id: int,
    fb_listing_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Record successful cross-post in database.
    """
    # Save to cross_posts table
    cross_post = CrossPost(
        user_id=current_user.id,
        kijiji_listing_id=kijiji_listing_id,
        facebook_listing_id=fb_listing_id
    )
    db.add(cross_post)
    db.commit()

    return {"success": True, "cross_post_id": cross_post.id}
```

---

## Testing Strategy

### Unit Tests

Test each platform module independently:

```javascript
// tests/facebook/fbExtractor.test.js
describe('Facebook Extractor', () => {
  test('extracts title correctly', async () => {
    // Mock DOM
    document.body.innerHTML = '<h1>Test Listing</h1>';

    const data = await extractListingData();
    expect(data.title).toBe('Test Listing');
  });
});
```

### Integration Tests

Test cross-platform functionality:

```javascript
describe('Cross-posting', () => {
  test('maps Kijiji data to Facebook format', () => {
    const kijijiData = {
      title: 'Test Item',
      price: '$100',
      category: 'furniture'
    };

    const fbData = mapKijijiToFacebook(kijijiData);

    expect(fbData.title).toBe('Test Item');
    expect(fbData.price).toBe('100');
    expect(fbData.category).toBe('Furniture');
  });
});
```

### Manual Testing Checklist

- [ ] Kijiji extraction still works (no regression)
- [ ] Facebook extraction works
- [ ] Kijiji repost still works
- [ ] Facebook repost works
- [ ] Kijiji → Facebook cross-post works
- [ ] Facebook → Kijiji cross-post works (if implemented)
- [ ] Backend saves both platform listings correctly
- [ ] User can view cross-post history

---

## Rollout Plan

### Week 1: Isolated Module
- Integrate FB module as separate code
- No changes to existing Kijiji functionality
- Test FB extraction and repost

### Week 2: Backend Integration
- Add FB database tables
- Create API endpoints
- Test end-to-end with backend

### Week 3: Cross-Post UI
- Add user input form for FB-specific fields
- Implement Kijiji → FB cross-posting
- Test with real listings

### Week 4: Refactoring
- Extract shared utilities
- Optimize code
- Improve error handling

### Week 5: Polish & Testing
- Comprehensive testing
- Bug fixes
- Documentation

### Week 6: Launch
- Deploy to production
- Monitor for issues
- Gather user feedback

---

## Maintenance Considerations

### Facebook Selector Updates

Facebook changes DOM frequently. Plan for:

1. **Monitoring**: Check for selector failures in logs
2. **Fallback Selectors**: Always have 2-3 backup selectors
3. **Update Process**: Quick deployment for selector fixes
4. **User Notifications**: Alert users if extraction fails

### Version Compatibility

```javascript
// config/versions.js
export const SUPPORTED_VERSIONS = {
  kijiji: {
    lastUpdated: '2024-01-15',
    selectorsVersion: '2.1'
  },
  facebook: {
    lastUpdated: '2024-01-20',
    selectorsVersion: '1.0',
    notes: 'May need frequent updates'
  }
};
```

---

## Support & Documentation

### User-Facing Documentation

Create guides for:
- How to cross-post from Kijiji to Facebook
- How to repost Facebook listings
- Troubleshooting common issues
- Facebook-specific requirements

### Developer Documentation

Maintain:
- Platform adapter interface docs
- Selector update procedures
- Testing procedures
- Deployment checklist

---

## Success Metrics

Track:
- Extraction success rate (per platform)
- Form fill success rate (per platform)
- Cross-post completion rate
- User adoption (% using FB feature)
- Error rates
- User feedback/support tickets

---

## Conclusion

This integration can be done incrementally with minimal risk to existing functionality. Start with Phase 1 (isolated module), validate it works, then proceed to refactoring shared code.

The key is keeping FB code isolated initially, which allows you to:
- Test thoroughly without breaking Kijiji
- Learn FB's quirks independently
- Iterate quickly on FB-specific issues
- Roll back easily if needed

Once FB module is stable, refactor to extract shared utilities and create cleaner abstractions.
