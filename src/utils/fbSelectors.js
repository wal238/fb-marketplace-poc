/**
 * Facebook Marketplace Selectors
 *
 * UPDATED with real Facebook selectors from actual Marketplace structure.
 * Based on reverse-engineered extension and real DOM inspection.
 *
 * IMPORTANT: FB's selectors change frequently. This uses aria-labels
 * which are more stable than class names.
 */

export const FB_SELECTORS = {
  // Page Detection
  MARKETPLACE_ITEM_PAGE: '[data-pagelet*="MarketplaceItem"]',
  MARKETPLACE_CREATE_PAGE: '[data-pagelet*="MarketplaceComposer"]',

  // Listing Data Extraction (from viewing an existing listing)
  LISTING: {
    TITLE: 'h1[class*="x1heor9g"], span[class*="x1lliihq"][class*="x6ikm8r"]',
    PRICE: 'span[class*="x193iq5w"]',
    DESCRIPTION: 'div[class*="xz9dl7a"] span',
    LOCATION: 'span[contains(text(), "Location")]',
    CONDITION: 'span[contains(text(), "Condition")]',
    CATEGORY: 'span[contains(text(), "Category")]',
    IMAGES: 'img[data-visualcompletion="media-vc-image"]',
    IMAGE_CONTAINER: 'div[data-pagelet*="MarketplaceItem"] img',
  },

  // Create/Edit Form Fields (REAL SELECTORS)
  FORM: {
    // Text Fields
    TITLE_INPUT: 'input[aria-label="Title"]',
    PRICE_INPUT: 'input[type="text"][value^="$"]', // Price input with $ prefix
    DESCRIPTION_INPUT: 'textarea[aria-label="Description"]',
    LOCATION_INPUT: 'input[aria-label="Zip code"]', // Location/zip code field

    // Condition Dropdown
    CONDITION_DROPDOWN: 'div[aria-label*="Condition"]', // Opens dropdown
    CONDITION_OPTIONS: {
      NEW: 'span[dir="auto"]', // Will filter by innerText === "New"
      LIKE_NEW: 'span[dir="auto"]', // innerText === "Used - Like New"
      GOOD: 'span[dir="auto"]', // innerText === "Used - Good"
      FAIR: 'span[dir="auto"]', // innerText === "Used - Fair"
    },

    // Category Selection
    CATEGORY_BUTTON: 'div[aria-label*="Category"]',

    // Image Upload
    IMAGE_INPUT: 'input[type="file"][accept="image/*"]',
    IMAGE_UPLOAD_BUTTON: 'div[aria-label*="Add photos"]',
    IMAGE_PREVIEW: 'img[data-visualcompletion="media-vc-image"]',

    // Submit
    NEXT_BUTTON: 'div[aria-label="Next"], button[aria-label="Next"]',
    PUBLISH_BUTTON: 'div[aria-label="Publish"], button[aria-label="Publish"]',
  },

  // Category Headers (REAL CATEGORY MAPPINGS)
  CATEGORY_HEADERS: {
    TOOLS: 'div[aria-label="Header Classifieds"]',
    FURNITURE: 'div[aria-label="Header Home"]',
    HOUSEHOLD: 'div[aria-label="Header Miscellaneous"]',
    GARDEN: 'div[aria-label="Header Home & Garden"]',
    APPLIANCES: 'div[aria-label="Header Electronics"]',
    VIDEO_GAMES: 'div[aria-label="Header Electronics & computers"]',
    BOOKS: 'div[aria-label="Header Books, movies & music"]',
    MOVIES_MUSIC: 'div[aria-label="Header Books, movies & music"]',
    CLOTHING: 'div[aria-label="Header Clothing & Accessories"]',
    BAGS_LUGGAGE: 'div[aria-label="Header Clothing & Accessories"]',
    WOMENS_CLOTHING: 'div[aria-label="Header Women\'s fashion"]',
    MENS_CLOTHING: 'div[aria-label="Header Men\'s fashion"]',
    JEWELRY: 'div[aria-label="Header Jewelry & accessories"]',
    HEALTH_BEAUTY: 'div[aria-label="Header Health & beauty"]',
    PET_SUPPLIES: 'div[aria-label="Header Pet Supplies"]',
    BABY_KIDS: 'div[aria-label="Header Baby & kids"]',
    TOYS_GAMES: 'div[aria-label="Header Toys & Games"]',
    ELECTRONICS: 'div[aria-label="Header Electronics & computers"]',
    MOBILE_PHONES: 'div[aria-label="Header Mobile phones"]',
    BICYCLES: 'div[aria-label="Header Bicycles"]',
    ARTS_CRAFTS: 'div[aria-label="Header Arts & Crafts"]',
    SPORTS_OUTDOORS: 'div[aria-label="Header Sports & Outdoors"]',
    AUTO_PARTS: 'div[aria-label="Header Auto parts"]',
    MUSICAL_INSTRUMENTS: 'div[aria-label="Header Musical Instruments"]',
    ANTIQUES_COLLECTIBLES: 'div[aria-label="Header Antiques & Collectibles"]',
    GARAGE_SALE: 'div[aria-label="Header Garage Sale"]',
    MISCELLANEOUS: 'div[aria-label="Header Miscellaneous"]',
    VEHICLES: 'div[aria-label="Header Vehicles"]',
  },

  // Category Selection Modal
  CATEGORY_MODAL: {
    MODAL: 'div[role="dialog"]',
    SEARCH_INPUT: 'input[placeholder*="Search"]',
    CATEGORY_ITEM: 'div[role="button"][tabindex="0"]',
    SUBCATEGORY_LIST: 'div[role="list"]',
  },

  // Location Autocomplete
  LOCATION: {
    SUGGESTIONS: 'div[role="listbox"]',
    SUGGESTION_ITEM: 'div[role="option"]',
  },

  // Delivery/Shipping Options
  DELIVERY: {
    MEETUP_CHECKBOX: 'input[type="checkbox"][aria-label*="Local pickup"]',
    SHIPPING_CHECKBOX: 'input[type="checkbox"][aria-label*="Shipping"]',
  }
};

/**
 * Helper function to wait for element to appear
 */
export async function waitForElement(selector, timeout = 10000) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const element = document.querySelector(selector);
    if (element) {
      return element;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  throw new Error(`Element not found: ${selector}`);
}

/**
 * Helper function to wait for multiple elements
 */
export async function waitForElements(selector, timeout = 10000) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const elements = document.querySelectorAll(selector);
    if (elements.length > 0) {
      return Array.from(elements);
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  throw new Error(`Elements not found: ${selector}`);
}

/**
 * Get text content with fallback selectors
 */
export function getTextContent(selectors) {
  if (typeof selectors === 'string') {
    selectors = [selectors];
  }

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element.textContent.trim();
    }
  }

  return null;
}

/**
 * Check if we're on a Facebook Marketplace page
 */
export function isFacebookMarketplacePage() {
  const url = window.location.href;
  return url.includes('facebook.com/marketplace');
}

/**
 * Check if we're on a specific listing page
 */
export function isListingPage() {
  const url = window.location.href;
  return url.match(/facebook\.com\/marketplace\/item\/\d+/);
}

/**
 * Check if we're on the create listing page
 */
export function isCreateListingPage() {
  const url = window.location.href;
  return url.includes('/marketplace/create') || url.includes('/marketplace/compose');
}

/**
 * Select condition by text matching (real Facebook method)
 * @param {string} condition - "New", "Used - Like New", "Used - Good", or "Used - Fair"
 */
export async function selectCondition(condition) {
  console.log('[FB Selectors] Selecting condition:', condition);

  // Step 1: Find the condition label/combobox
  const allLabels = document.querySelectorAll('label[role="combobox"]');
  let conditionLabel = null;

  for (const label of allLabels) {
    const text = label.textContent || '';
    if (text.includes('Condition')) {
      conditionLabel = label;
      console.log('[FB Selectors] Found condition combobox');
      break;
    }
  }

  if (!conditionLabel) {
    throw new Error('Condition selector not found');
  }

  // Step 2: Click to open dropdown
  conditionLabel.click();
  await new Promise(resolve => setTimeout(resolve, 800));
  console.log('[FB Selectors] Clicked condition dropdown');

  // Step 3: Wait for dropdown to appear
  await new Promise(resolve => setTimeout(resolve, 500));

  // Step 4: Find the condition option
  const allOptions = document.querySelectorAll('div[role="option"]');
  console.log('[FB Selectors] Found', allOptions.length, 'options in dropdown');

  for (const option of allOptions) {
    const text = option.textContent || '';
    // Match exact condition text
    if (text.trim() === condition) {
      console.log('[FB Selectors] Found condition option:', text);
      option.click();
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('[FB Selectors] ✓ Condition selected:', condition);
      return true;
    }
  }

  throw new Error(`Condition not found: ${condition}`);
}

/**
 * Select category by header aria-label
 * @param {string} categoryKey - Key from FB_SELECTORS.CATEGORY_HEADERS
 */
export async function selectCategoryByHeader(categoryKey) {
  console.log('[FB Selectors] Selecting category:', categoryKey);

  const selector = FB_SELECTORS.CATEGORY_HEADERS[categoryKey];
  if (!selector) {
    throw new Error(`Unknown category key: ${categoryKey}`);
  }

  const header = await waitForElement(selector);
  header.click();

  console.log('[FB Selectors] Category selected:', categoryKey);
  return true;
}

/**
 * Map category name to selector key
 * @param {string} categoryName - Human-readable category name
 * @returns {string} Category key for FB_SELECTORS.CATEGORY_HEADERS
 */
export function getCategoryKey(categoryName) {
  const mapping = {
    'tools': 'TOOLS',
    'furniture': 'FURNITURE',
    'household': 'HOUSEHOLD',
    'garden': 'GARDEN',
    'appliances': 'APPLIANCES',
    'video games': 'VIDEO_GAMES',
    'books': 'BOOKS',
    'movies': 'MOVIES_MUSIC',
    'music': 'MOVIES_MUSIC',
    'clothing': 'CLOTHING',
    'bags': 'BAGS_LUGGAGE',
    'luggage': 'BAGS_LUGGAGE',
    'womens clothing': 'WOMENS_CLOTHING',
    'mens clothing': 'MENS_CLOTHING',
    'jewelry': 'JEWELRY',
    'health': 'HEALTH_BEAUTY',
    'beauty': 'HEALTH_BEAUTY',
    'pet supplies': 'PET_SUPPLIES',
    'baby': 'BABY_KIDS',
    'kids': 'BABY_KIDS',
    'toys': 'TOYS_GAMES',
    'games': 'TOYS_GAMES',
    'electronics': 'ELECTRONICS',
    'mobile phones': 'MOBILE_PHONES',
    'bicycles': 'BICYCLES',
    'arts': 'ARTS_CRAFTS',
    'crafts': 'ARTS_CRAFTS',
    'sports': 'SPORTS_OUTDOORS',
    'outdoors': 'SPORTS_OUTDOORS',
    'auto parts': 'AUTO_PARTS',
    'musical instruments': 'MUSICAL_INSTRUMENTS',
    'antiques': 'ANTIQUES_COLLECTIBLES',
    'collectibles': 'ANTIQUES_COLLECTIBLES',
    'garage sale': 'GARAGE_SALE',
    'miscellaneous': 'MISCELLANEOUS',
    'vehicles': 'VEHICLES',
  };

  const normalized = categoryName.toLowerCase().trim();
  return mapping[normalized] || 'MISCELLANEOUS';
}
