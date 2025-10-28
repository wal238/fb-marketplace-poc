/**
 * Facebook Marketplace Selectors
 *
 * Facebook uses dynamic class names and data attributes for React components.
 * These selectors are based on common patterns, but may need adjustment.
 *
 * IMPORTANT: FB's selectors change frequently. This uses data-* attributes
 * and aria-labels which are more stable than class names.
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

  // Create/Edit Form Fields
  FORM: {
    TITLE_INPUT: 'input[aria-label*="Title"], input[placeholder*="title"]',
    PRICE_INPUT: 'input[aria-label*="Price"], input[placeholder*="price"]',
    DESCRIPTION_INPUT: 'textarea[aria-label*="Description"], div[contenteditable="true"][aria-label*="Description"]',
    CATEGORY_BUTTON: 'div[aria-label*="Category"]',
    LOCATION_INPUT: 'input[aria-label*="Location"], input[placeholder*="location"]',
    CONDITION_DROPDOWN: 'div[aria-label*="Condition"]',

    // Image Upload
    IMAGE_INPUT: 'input[type="file"][accept*="image"]',
    IMAGE_UPLOAD_BUTTON: 'div[aria-label*="Add photos"]',
    IMAGE_PREVIEW: 'img[data-visualcompletion="media-vc-image"]',

    // Submit
    NEXT_BUTTON: 'div[aria-label="Next"], button[aria-label="Next"]',
    PUBLISH_BUTTON: 'div[aria-label="Publish"], button[aria-label="Publish"]',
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
